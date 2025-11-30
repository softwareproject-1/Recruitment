import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TerminationRequest, TerminationRequestDocument } from '../models/termination-request.schema';
import { ClearanceChecklist, ClearanceChecklistDocument } from '../models/clearance-checklist.schema';
import { Onboarding, OnboardingDocument } from '../models/onboarding.schema';
import { TerminationStatus } from '../enums/termination-status.enum';
import { TerminationInitiation } from '../enums/termination-initiation.enum';
import { ApprovalStatus } from '../enums/approval-status.enum';
import { OnboardingTaskStatus } from '../enums/onboarding-task-status.enum';
import {
  InitiateTerminationReviewDto,
  UpdateTerminationStatusDto,
  CreateResignationRequestDto,
  ReviewResignationDto,
  CreateOffboardingChecklistDto,
  AddEquipmentToChecklistDto,
  DepartmentSignOffDto,
  UpdateEquipmentReturnDto,
  UpdateAccessCardReturnDto,
  ScheduleAccessRevocationDto,
} from '../dto/offboarding.dto';

/**
 * OffboardingService handles:
 * - OFF-001: Termination reviews based on performance data
 * - OFF-006: Offboarding checklist (IT assets, ID cards, equipment)
 * - OFF-007: System/account access revocation (via onboarding tasks reversal)
 * - OFF-010: Multi-department exit clearance sign-offs
 * - OFF-013: Benefits termination & final pay calculation
 * - OFF-018/019: Employee resignation requests (via TerminationRequest with EMPLOYEE initiator)
 */
@Injectable()
export class OffboardingService {
  constructor(
    @InjectModel(TerminationRequest.name)
    private readonly terminationRequestModel: Model<TerminationRequestDocument>,
    @InjectModel(ClearanceChecklist.name)
    private readonly clearanceChecklistModel: Model<ClearanceChecklistDocument>,
    @InjectModel(Onboarding.name)
    private readonly onboardingModel: Model<OnboardingDocument>,
  ) {}

  // ============================================================
  // OFF-001: Termination Reviews
  // ============================================================

  /**
   * Initiate HR/Manager termination review
   */
  async initiateTerminationReview(dto: InitiateTerminationReviewDto): Promise<TerminationRequest> {
    const terminationRequest = new this.terminationRequestModel({
      employeeId: new Types.ObjectId(dto.employeeId),
      contractId: new Types.ObjectId(dto.contractId),
      initiator: dto.initiator,
      reason: dto.reason,
      hrComments: dto.comments,
      status: TerminationStatus.PENDING,
    });

    return terminationRequest.save();
  }

  /**
   * Update termination status
   */
  async updateTerminationStatus(terminationId: string, dto: UpdateTerminationStatusDto): Promise<TerminationRequest> {
    const termination = await this.terminationRequestModel.findById(terminationId);
    if (!termination) {
      throw new NotFoundException('Termination request not found');
    }

    termination.status = dto.status;
    if (dto.comments) {
      termination.hrComments = dto.comments;
    }
    if (dto.terminationDate && dto.status === TerminationStatus.APPROVED) {
      termination.terminationDate = dto.terminationDate;
    }

    return termination.save();
  }

  /**
   * Get termination by ID
   */
  async getTerminationRequest(terminationId: string): Promise<TerminationRequest> {
    const termination = await this.terminationRequestModel.findById(terminationId);
    if (!termination) {
      throw new NotFoundException('Termination request not found');
    }
    return termination;
  }

  /**
   * Get terminations by employee
   */
  async getTerminationsByEmployee(employeeId: string): Promise<TerminationRequest[]> {
    return this.terminationRequestModel.find({
      employeeId: new Types.ObjectId(employeeId),
    });
  }

  /**
   * Get pending terminations for review
   */
  async getPendingTerminations(): Promise<TerminationRequest[]> {
    return this.terminationRequestModel.find({
      status: TerminationStatus.PENDING,
    });
  }

  // ============================================================
  // OFF-018/019: Employee Resignation (via TerminationRequest)
  // ============================================================

  /**
   * Create resignation request (employee-initiated termination)
   */
  async createResignationRequest(dto: CreateResignationRequestDto): Promise<TerminationRequest> {
    // Check for existing pending resignation
    const existing = await this.terminationRequestModel.findOne({
      employeeId: new Types.ObjectId(dto.employeeId),
      initiator: TerminationInitiation.EMPLOYEE,
      status: { $in: [TerminationStatus.PENDING, TerminationStatus.UNDER_REVIEW] },
    });

    if (existing) {
      throw new BadRequestException('You already have a pending resignation request');
    }

    const resignation = new this.terminationRequestModel({
      employeeId: new Types.ObjectId(dto.employeeId),
      contractId: new Types.ObjectId(dto.contractId),
      initiator: TerminationInitiation.EMPLOYEE,
      reason: dto.reason,
      employeeComments: dto.comments,
      terminationDate: dto.requestedLastDay,
      status: TerminationStatus.PENDING,
    });

    return resignation.save();
  }

  /**
   * Get resignation status (employee)
   */
  async getResignationStatus(resignationId: string, employeeId: string): Promise<TerminationRequest> {
    const resignation = await this.terminationRequestModel.findById(resignationId);
    if (!resignation) {
      throw new NotFoundException('Resignation request not found');
    }

    if (resignation.employeeId.toString() !== employeeId) {
      throw new ForbiddenException('You can only view your own resignation');
    }

    return resignation;
  }

  /**
   * Get all resignations for employee
   */
  async getMyResignations(employeeId: string): Promise<TerminationRequest[]> {
    return this.terminationRequestModel.find({
      employeeId: new Types.ObjectId(employeeId),
      initiator: TerminationInitiation.EMPLOYEE,
    });
  }

  /**
   * Review resignation (HR)
   */
  async reviewResignation(resignationId: string, dto: ReviewResignationDto): Promise<TerminationRequest> {
    const resignation = await this.terminationRequestModel.findById(resignationId);
    if (!resignation) {
      throw new NotFoundException('Resignation request not found');
    }

    resignation.status = dto.status;
    if (dto.hrComments) {
      resignation.hrComments = dto.hrComments;
    }
    if (dto.approvedLastDay) {
      resignation.terminationDate = dto.approvedLastDay;
    }

    return resignation.save();
  }

  // ============================================================
  // OFF-006: Offboarding Checklist
  // ============================================================

  /**
   * Create offboarding checklist for termination
   */
  async createOffboardingChecklist(dto: CreateOffboardingChecklistDto): Promise<ClearanceChecklist> {
    const termination = await this.terminationRequestModel.findById(dto.terminationId);
    if (!termination) {
      throw new NotFoundException('Termination request not found');
    }

    const defaultDepts = dto.departments || ['IT', 'Finance', 'Facilities', 'HR', 'Line Manager'];

    const items = defaultDepts.map((dept) => ({
      department: dept,
      status: ApprovalStatus.PENDING,
      comments: '',
      updatedAt: new Date(),
    }));

    const checklist = new this.clearanceChecklistModel({
      terminationId: new Types.ObjectId(dto.terminationId),
      items,
      equipmentList: [],
      cardReturned: false,
    });

    return checklist.save();
  }

  /**
   * Add equipment to checklist
   */
  async addEquipmentToChecklist(checklistId: string, dto: AddEquipmentToChecklistDto): Promise<ClearanceChecklist> {
    const checklist = await this.clearanceChecklistModel.findById(checklistId);
    if (!checklist) {
      throw new NotFoundException('Checklist not found');
    }

    const newEquipment = dto.equipment.map((item) => ({
      equipmentId: item.equipmentId ? new Types.ObjectId(item.equipmentId) : new Types.ObjectId(),
      name: item.name,
      returned: false,
      condition: '',
    }));

    checklist.equipmentList.push(...newEquipment);
    return checklist.save();
  }

  /**
   * Get checklist by termination
   */
  async getChecklistByTermination(terminationId: string): Promise<ClearanceChecklist> {
    const checklist = await this.clearanceChecklistModel.findOne({
      terminationId: new Types.ObjectId(terminationId),
    });
    if (!checklist) {
      throw new NotFoundException('Checklist not found');
    }
    return checklist;
  }

  // ============================================================
  // OFF-010: Multi-Department Clearance Sign-offs
  // ============================================================

  /**
   * Department sign-off
   */
  async departmentSignOff(checklistId: string, userId: string, dto: DepartmentSignOffDto): Promise<ClearanceChecklist> {
    const checklist = await this.clearanceChecklistModel.findById(checklistId);
    if (!checklist) {
      throw new NotFoundException('Checklist not found');
    }

    const itemIndex = checklist.items.findIndex((item) => item.department === dto.department);
    if (itemIndex === -1) {
      throw new BadRequestException(`Department ${dto.department} not in checklist`);
    }

    checklist.items[itemIndex].status = dto.status;
    checklist.items[itemIndex].comments = dto.comments || '';
    checklist.items[itemIndex].updatedBy = new Types.ObjectId(userId);
    checklist.items[itemIndex].updatedAt = new Date();

    return checklist.save();
  }

  /**
   * Update equipment return
   */
  async updateEquipmentReturn(checklistId: string, dto: UpdateEquipmentReturnDto): Promise<ClearanceChecklist> {
    const checklist = await this.clearanceChecklistModel.findById(checklistId);
    if (!checklist) {
      throw new NotFoundException('Checklist not found');
    }

    const idx = checklist.equipmentList.findIndex(
      (item) => item.equipmentId?.toString() === dto.equipmentId,
    );
    if (idx === -1) {
      throw new BadRequestException('Equipment not found');
    }

    checklist.equipmentList[idx].returned = dto.returned;
    if (dto.condition) {
      checklist.equipmentList[idx].condition = dto.condition;
    }

    return checklist.save();
  }

  /**
   * Update access card return
   */
  async updateAccessCardReturn(checklistId: string, dto: UpdateAccessCardReturnDto): Promise<ClearanceChecklist> {
    const checklist = await this.clearanceChecklistModel.findById(checklistId);
    if (!checklist) {
      throw new NotFoundException('Checklist not found');
    }
    checklist.cardReturned = dto.returned;
    return checklist.save();
  }

  /**
   * Check if clearance complete
   */
  async isClearanceComplete(checklistId: string): Promise<boolean> {
    const checklist = await this.clearanceChecklistModel.findById(checklistId);
    if (!checklist) {
      throw new NotFoundException('Checklist not found');
    }

    const allApproved = checklist.items.every((item) => item.status === ApprovalStatus.APPROVED);
    const allReturned = checklist.equipmentList.every((item) => item.returned === true);

    return allApproved && allReturned && checklist.cardReturned;
  }

  // ============================================================
  // OFF-007: System Access Revocation (via Onboarding reversal)
  // ============================================================

  /**
   * Schedule access revocation by marking onboarding tasks for revocation
   * This uses the existing onboarding record to track what needs to be revoked
   */
  async scheduleAccessRevocation(dto: ScheduleAccessRevocationDto): Promise<Onboarding | null> {
    const onboarding = await this.onboardingModel.findOne({
      employeeId: new Types.ObjectId(dto.employeeId),
    });

    if (!onboarding) {
      return null;
    }

    // Add revocation tasks based on provisioned items
    const itTasks = onboarding.tasks.filter(
      (task) => task.department === 'IT' && task.status === OnboardingTaskStatus.COMPLETED,
    );

    for (const task of itTasks) {
      onboarding.tasks.push({
        name: `Revoke: ${task.name}`,
        department: 'IT',
        status: OnboardingTaskStatus.PENDING,
        deadline: dto.revocationDate,
        notes: 'Scheduled for access revocation',
      });
    }

    return onboarding.save();
  }

  /**
   * Get accounts to revoke (IT tasks pending revocation)
   */
  async getScheduledRevocations(): Promise<Onboarding[]> {
    const now = new Date();
    return this.onboardingModel.find({
      'tasks.name': { $regex: /^Revoke:/ },
      'tasks.status': OnboardingTaskStatus.PENDING,
      'tasks.deadline': { $lte: now },
    });
  }

  // ============================================================
  // OFF-013: Final Settlement Calculation
  // Using termination request and external payroll module
  // ============================================================

  /**
   * Get termination details for final settlement
   */
  async getTerminationForSettlement(terminationId: string): Promise<{
    termination: TerminationRequest;
    clearanceComplete: boolean;
  }> {
    const termination = await this.terminationRequestModel.findById(terminationId);
    if (!termination) {
      throw new NotFoundException('Termination not found');
    }

    let clearanceComplete = false;
    try {
      const checklist = await this.clearanceChecklistModel.findOne({
        terminationId: new Types.ObjectId(terminationId),
      });
      if (checklist) {
        const allApproved = checklist.items.every((item) => item.status === ApprovalStatus.APPROVED);
        const allReturned = checklist.equipmentList.every((item) => item.returned === true);
        clearanceComplete = allApproved && allReturned && checklist.cardReturned;
      }
    } catch {
      // No checklist exists yet
    }

    return { termination, clearanceComplete };
  }

  /**
   * Get approved terminations pending final settlement
   */
  async getTerminationsPendingSettlement(): Promise<TerminationRequest[]> {
    return this.terminationRequestModel.find({
      status: TerminationStatus.APPROVED,
      terminationDate: { $exists: true },
    });
  }
}
