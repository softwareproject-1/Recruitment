import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Onboarding, OnboardingDocument } from '../models/onboarding.schema';
import { OnboardingTaskStatus } from '../enums/onboarding-task-status.enum';

@Injectable()
export class OnboardingService {
  constructor(
    @InjectModel(Onboarding.name) private onboardingModel: Model<OnboardingDocument>,
  ) {}

  async createOnboardingChecklist(
    employeeId: string,
    contractId: string,
  ): Promise<OnboardingDocument> {
    // Check if onboarding already exists for this contract
    const existingOnboarding = await this.onboardingModel
      .findOne({ contractId: new Types.ObjectId(contractId) })
      .exec();

    if (existingOnboarding) {
      return existingOnboarding;
    }

    // Create default onboarding tasks
    const defaultTasks = [
      {
        name: 'Sign Employment Contract',
        department: 'HR',
        status: OnboardingTaskStatus.PENDING,
        deadline: this._addDays(new Date(), 3),
        notes: 'Employee must sign the employment contract',
      },
      {
        name: 'Complete Tax Forms',
        department: 'HR',
        status: OnboardingTaskStatus.PENDING,
        deadline: this._addDays(new Date(), 5),
        notes: 'Submit W-4, state tax withholding forms',
      },
      {
        name: 'Submit Identification Documents',
        department: 'HR',
        status: OnboardingTaskStatus.PENDING,
        deadline: this._addDays(new Date(), 7),
        notes: 'Passport, national ID, proof of address',
      },
      {
        name: 'Background Check Clearance',
        department: 'HR',
        status: OnboardingTaskStatus.PENDING,
        deadline: this._addDays(new Date(), 14),
        notes: 'Waiting for background check results',
      },
      {
        name: 'Benefits Enrollment',
        department: 'HR',
        status: OnboardingTaskStatus.PENDING,
        deadline: this._addDays(new Date(), 10),
        notes: 'Health insurance, retirement plan selection',
      },
      {
        name: 'IT Equipment Setup',
        department: 'IT',
        status: OnboardingTaskStatus.PENDING,
        deadline: this._addDays(new Date(), 7),
        notes: 'Laptop, email account, access credentials',
      },
      {
        name: 'Orientation Session',
        department: 'HR',
        status: OnboardingTaskStatus.PENDING,
        deadline: this._addDays(new Date(), 14),
        notes: 'Company policies, culture, team introductions',
      },
    ];

    const onboarding = new this.onboardingModel({
      employeeId: new Types.ObjectId(employeeId),
      contractId: new Types.ObjectId(contractId),
      tasks: defaultTasks,
      completed: false,
    });

    return onboarding.save();
  }

  async getOnboardingByEmployee(employeeId: string): Promise<OnboardingDocument | null> {
    return this.onboardingModel
      .findOne({ employeeId: new Types.ObjectId(employeeId) })
      .populate('contractId')
      .exec();
  }

  async getOnboardingByContract(contractId: string): Promise<OnboardingDocument | null> {
    return this.onboardingModel
      .findOne({ contractId: new Types.ObjectId(contractId) })
      .populate('employeeId')
      .exec();
  }

  async getOnboardingById(id: string): Promise<OnboardingDocument> {
    const onboarding = await this.onboardingModel
      .findById(id)
      .populate('employeeId')
      .populate('contractId')
      .exec();

    if (!onboarding) {
      throw new NotFoundException(`Onboarding with ID ${id} not found`);
    }

    return onboarding;
  }

  async getAllOnboarding(): Promise<OnboardingDocument[]> {
    return this.onboardingModel
      .find()
      .populate('employeeId')
      .populate('contractId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async updateTaskStatus(
    onboardingId: string,
    taskIndex: number,
    status: OnboardingTaskStatus,
  ): Promise<OnboardingDocument> {
    const onboarding = await this.onboardingModel.findById(onboardingId).exec();

    if (!onboarding) {
      throw new NotFoundException(`Onboarding with ID ${onboardingId} not found`);
    }

    if (taskIndex < 0 || taskIndex >= onboarding.tasks.length) {
      throw new NotFoundException(`Task at index ${taskIndex} not found`);
    }

    onboarding.tasks[taskIndex].status = status;

    if (status === OnboardingTaskStatus.COMPLETED) {
      onboarding.tasks[taskIndex].completedAt = new Date();
    }

    // Check if all tasks are completed
    const allCompleted = onboarding.tasks.every((task) => task.status === OnboardingTaskStatus.COMPLETED);
    if (allCompleted) {
      onboarding.completed = true;
      onboarding.completedAt = new Date();
    }

    return onboarding.save();
  }

  async getOnboardingProgress(onboardingId: string): Promise<{
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    percentComplete: number;
  }> {
    const onboarding = await this.getOnboardingById(onboardingId);

    const totalTasks = onboarding.tasks.length;
    const completedTasks = onboarding.tasks.filter((t) => t.status === OnboardingTaskStatus.COMPLETED).length;
    const pendingTasks = onboarding.tasks.filter((t) => t.status === OnboardingTaskStatus.PENDING).length;
    const inProgressTasks = onboarding.tasks.filter((t) => t.status === OnboardingTaskStatus.IN_PROGRESS).length;

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      percentComplete: Math.round((completedTasks / totalTasks) * 100),
    };
  }

  private _addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }
}
