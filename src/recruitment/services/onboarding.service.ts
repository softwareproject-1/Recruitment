import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Onboarding, OnboardingDocument } from '../models/onboarding.schema';
import { Contract, ContractDocument } from '../models/contract.schema';
import { OnboardingTaskStatus } from '../enums/onboarding-task-status.enum';
import {
  CreateOnboardingWithProvisioningDto,
  CreateOnboardingDto,
  AddProvisioningTaskDto,
  UpdateTaskStatusDto,
} from '../dto/onboarding.dto';

/**
 * OnboardingService handles:
 * - ONB-013: Automated account provisioning via onboarding tasks
 * - ONB-018: Automatic payroll initiation based on contract signing
 * - ONB-019: Automatic signing bonus processing from contract
 */
@Injectable()
export class OnboardingService {
  constructor(
    @InjectModel(Onboarding.name)
    private readonly onboardingModel: Model<OnboardingDocument>,
    @InjectModel(Contract.name)
    private readonly contractModel: Model<ContractDocument>,
  ) {}

  // ============================================================
  // ONB-013: Account Provisioning via Onboarding Tasks
  // ============================================================

  /**
   * Create onboarding with standard account provisioning tasks
   */
  async createOnboardingWithProvisioning(dto: CreateOnboardingWithProvisioningDto): Promise<Onboarding> {
    const standardTasks = [
      { name: 'SSO Account Setup', department: 'IT', status: OnboardingTaskStatus.PENDING, deadline: dto.startDate },
      { name: 'Corporate Email Setup', department: 'IT', status: OnboardingTaskStatus.PENDING, deadline: dto.startDate },
      { name: 'Collaboration Tools Access (Slack/Teams)', department: 'IT', status: OnboardingTaskStatus.PENDING, deadline: dto.startDate },
      { name: 'VPN Access Setup', department: 'IT', status: OnboardingTaskStatus.PENDING, deadline: dto.startDate },
      { name: 'Access Badge/Card Issuance', department: 'Admin', status: OnboardingTaskStatus.PENDING, deadline: dto.startDate },
      { name: 'Workstation Setup', department: 'IT', status: OnboardingTaskStatus.PENDING, deadline: dto.startDate },
      { name: 'HR Orientation', department: 'HR', status: OnboardingTaskStatus.PENDING, deadline: dto.startDate },
      { name: 'Department Orientation', department: 'Line Manager', status: OnboardingTaskStatus.PENDING, deadline: dto.startDate },
    ];

    const onboarding = new this.onboardingModel({
      employeeId: new Types.ObjectId(dto.employeeId),
      contractId: new Types.ObjectId(dto.contractId),
      tasks: standardTasks,
      completed: false,
    });

    return onboarding.save();
  }

  /**
   * Create onboarding with custom tasks
   */
  async createOnboarding(dto: CreateOnboardingDto): Promise<Onboarding> {
    const onboarding = new this.onboardingModel({
      employeeId: new Types.ObjectId(dto.employeeId),
      contractId: new Types.ObjectId(dto.contractId),
      tasks: dto.tasks,
      completed: false,
    });

    return onboarding.save();
  }

  /**
   * Add provisioning task to existing onboarding
   */
  async addProvisioningTask(onboardingId: string, dto: AddProvisioningTaskDto): Promise<Onboarding> {
    const onboarding = await this.onboardingModel.findById(onboardingId);
    if (!onboarding) {
      throw new NotFoundException('Onboarding record not found');
    }

    onboarding.tasks.push({
      name: dto.name,
      department: dto.department,
      status: OnboardingTaskStatus.PENDING,
      deadline: dto.deadline,
      notes: dto.notes,
    });

    return onboarding.save();
  }

  /**
   * Update task status (mark provisioned/completed)
   */
  async updateTaskStatus(onboardingId: string, taskIndex: number, dto: UpdateTaskStatusDto): Promise<Onboarding> {
    const onboarding = await this.onboardingModel.findById(onboardingId);
    if (!onboarding) {
      throw new NotFoundException('Onboarding record not found');
    }

    if (taskIndex < 0 || taskIndex >= onboarding.tasks.length) {
      throw new BadRequestException('Invalid task index');
    }

    onboarding.tasks[taskIndex].status = dto.status;
    if (dto.status === OnboardingTaskStatus.COMPLETED) {
      onboarding.tasks[taskIndex].completedAt = new Date();
    }
    if (dto.notes) {
      onboarding.tasks[taskIndex].notes = dto.notes;
    }

    // Check if all tasks completed
    const allCompleted = onboarding.tasks.every(
      (task) => task.status === OnboardingTaskStatus.COMPLETED,
    );
    if (allCompleted) {
      onboarding.completed = true;
      onboarding.completedAt = new Date();
    }

    return onboarding.save();
  }

  /**
   * Get pending IT provisioning tasks
   */
  async getPendingProvisioningTasks(): Promise<Onboarding[]> {
    return this.onboardingModel.find({
      'tasks.department': 'IT',
      'tasks.status': OnboardingTaskStatus.PENDING,
      completed: false,
    });
  }

  /**
   * Get onboarding by employee
   */
  async getOnboardingByEmployeeId(employeeId: string): Promise<Onboarding> {
    const onboarding = await this.onboardingModel.findOne({
      employeeId: new Types.ObjectId(employeeId),
    });
    if (!onboarding) {
      throw new NotFoundException('Onboarding record not found');
    }
    return onboarding;
  }

  /**
   * Get onboarding by contract
   */
  async getOnboardingByContractId(contractId: string): Promise<Onboarding> {
    const onboarding = await this.onboardingModel.findOne({
      contractId: new Types.ObjectId(contractId),
    });
    if (!onboarding) {
      throw new NotFoundException('Onboarding record not found for this contract');
    }
    return onboarding;
  }

  /**
   * Get onboarding by ID
   */
  async getOnboardingById(onboardingId: string): Promise<Onboarding> {
    const onboarding = await this.onboardingModel.findById(onboardingId);
    if (!onboarding) {
      throw new NotFoundException('Onboarding record not found');
    }
    return onboarding;
  }

  // ============================================================
  // ONB-018: Payroll Initiation from Contract
  // ============================================================

  /**
   * Get contract details for payroll initiation
   * Returns contract with salary info after both parties sign
   */
  async getContractForPayroll(contractId: string): Promise<Contract> {
    const contract = await this.contractModel.findById(contractId);
    if (!contract) {
      throw new NotFoundException('Contract not found');
    }

    if (!contract.employeeSignedAt || !contract.employerSignedAt) {
      throw new BadRequestException('Contract must be signed by both parties for payroll');
    }

    return contract;
  }

  /**
   * Check if contract is ready for payroll initiation
   */
  async isContractSignedForPayroll(contractId: string): Promise<boolean> {
    const contract = await this.contractModel.findById(contractId);
    if (!contract) {
      return false;
    }
    return !!(contract.employeeSignedAt && contract.employerSignedAt);
  }

  /**
   * Get unsigned contracts (pending payroll)
   */
  async getPendingContractsForPayroll(): Promise<Contract[]> {
    return this.contractModel.find({
      employeeSignedAt: { $exists: true, $ne: null },
      employerSignedAt: { $exists: true, $ne: null },
    });
  }

  // ============================================================
  // ONB-019: Signing Bonus from Contract
  // ============================================================

  /**
   * Get signing bonus details from contract
   */
  async getSigningBonusFromContract(contractId: string): Promise<{ amount: number; contract: Contract } | null> {
    const contract = await this.contractModel.findById(contractId);
    if (!contract || !contract.signingBonus) {
      return null;
    }

    return {
      amount: contract.signingBonus,
      contract,
    };
  }

  /**
   * Get contracts with signing bonus (for processing)
   */
  async getContractsWithSigningBonus(): Promise<Contract[]> {
    return this.contractModel.find({
      signingBonus: { $exists: true, $gt: 0 },
      employeeSignedAt: { $exists: true, $ne: null },
      employerSignedAt: { $exists: true, $ne: null },
    });
  }

  /**
   * Get contract by ID
   */
  async getContractById(contractId: string): Promise<Contract> {
    const contract = await this.contractModel.findById(contractId);
    if (!contract) {
      throw new NotFoundException('Contract not found');
    }
    return contract;
  }
}
