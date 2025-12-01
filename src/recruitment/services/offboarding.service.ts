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
import { NotificationLog, NotificationLogDocument } from '../../time-management/models/notification-log.schema';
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
  TriggerFinalSettlementDto,
} from '../dto/offboarding.dto';

/**
 * OffboardingService handles:
 * - OFF-001: Termination reviews based on performance data
 * - OFF-006: Offboarding checklist (IT assets, ID cards, equipment)
 * - OFF-007: System/account access revocation (via onboarding tasks reversal)
 * - OFF-010: Multi-department exit clearance sign-offs
 * - OFF-013: Benefits termination & final pay calculation (with notifications)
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
    @InjectModel(NotificationLog.name)
    private readonly notificationLogModel: Model<NotificationLogDocument>,
  ) {}

  // ============================================================
  // Notification Helper
  // ============================================================

  /**
   * Create a notification log entry
   */
  private async createNotification(to: string, type: string, message: string): Promise<void> {
    await this.notificationLogModel.create({
      to: new Types.ObjectId(to),
      type,
      message,
    });
  }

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

    const saved = await terminationRequest.save();

    // Notify employee about termination review initiation
    await this.createNotification(
      dto.employeeId,
      'TERMINATION_INITIATED',
      `A termination review has been initiated for your employment.`,
    );

    // Notify specified user if provided
    if (dto.notifyUserId) {
      await this.createNotification(
        dto.notifyUserId,
        'TERMINATION_INITIATED',
        `A termination review has been initiated for employee.`,
      );
    }

    return saved;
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

    const saved = await resignation.save();

    // Notify HR Manager about new resignation
    if (dto.hrManagerId) {
      await this.createNotification(
        dto.hrManagerId,
        'RESIGNATION_SUBMITTED',
        `An employee has submitted a resignation request.`,
      );
    }

    return saved;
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

    const saved = await resignation.save();

    // Notify employee about resignation status change
    await this.createNotification(
      resignation.employeeId.toString(),
      'RESIGNATION_STATUS_CHANGED',
      `Your resignation request has been ${dto.status.toLowerCase()}.`,
    );

    return saved;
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
      hrManagerId: dto.hrManagerId ? new Types.ObjectId(dto.hrManagerId) : undefined,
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

    const saved = await checklist.save();

    // Check if all departments signed off and notify HR
    const allApproved = saved.items.every((item) => item.status === ApprovalStatus.APPROVED);
    const allReturned = saved.equipmentList.every((item) => item.returned === true);
    const clearanceComplete = allApproved && allReturned && saved.cardReturned;

    if (clearanceComplete && (checklist as any).hrManagerId) {
      await this.createNotification(
        (checklist as any).hrManagerId.toString(),
        'CLEARANCE_COMPLETE',
        `All departments have signed off. Clearance is complete and ready for final settlement.`,
      );
    }

    return saved;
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

  // ============================================================
  // OFF-013 Enhanced: Final Settlement with Notifications
  // ============================================================

  /**
   * Get complete settlement data including clearance status
   */
  async getCompleteSettlementData(terminationId: string): Promise<{
    termination: TerminationRequest;
    clearanceComplete: boolean;
    settlementData: {
      employeeId: string;
      terminationDate: Date | undefined;
      reason: string;
      initiator: TerminationInitiation;
    };
  }> {
    const { termination, clearanceComplete } = await this.getTerminationForSettlement(terminationId);

    if (!clearanceComplete) {
      throw new BadRequestException('Clearance must be complete before final settlement');
    }

    return {
      termination,
      clearanceComplete,
      settlementData: {
        employeeId: termination.employeeId.toString(),
        terminationDate: termination.terminationDate,
        reason: termination.reason,
        initiator: termination.initiator,
      },
    };
  }

  /**
   * Trigger final settlement - sends notifications to Payroll and Benefits teams
   */
  async triggerFinalSettlement(terminationId: string, dto: TriggerFinalSettlementDto): Promise<{
    success: boolean;
    message: string;
  }> {
    const { termination, clearanceComplete } = await this.getTerminationForSettlement(terminationId);

    if (!clearanceComplete) {
      throw new BadRequestException('Cannot trigger settlement - clearance incomplete');
    }

    // Notify the employee that settlement process has started
    await this.createNotification(
      termination.employeeId.toString(),
      'FINAL_SETTLEMENT_STARTED',
      `Your final settlement process has been initiated. You will be notified when your final pay is ready.`,
    );

    return {
      success: true,
      message: 'Final settlement triggered. Notifications sent.',
    };
  }
}
