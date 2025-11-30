import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

// Models
import { JobTemplate, JobTemplateDocument } from '../models/job-template.schema';
import { JobRequisition, JobRequisitionDocument } from '../models/job-requisition.schema';
import { Application, ApplicationDocument } from '../models/application.schema';
import { ApplicationStatusHistory, ApplicationStatusHistoryDocument } from '../models/application-history.schema';
import { Interview, InterviewDocument } from '../models/interview.schema';
import { AssessmentResult, AssessmentResultDocument } from '../models/assessment-result.schema';
import { Referral, ReferralDocument } from '../models/referral.schema';

// Enums
import { ApplicationStage } from '../enums/application-stage.enum';
import { ApplicationStatus } from '../enums/application-status.enum';
import { InterviewStatus } from '../enums/interview-status.enum';

// DTOs
import {
  CreateJobTemplateDto,
  UpdateJobTemplateDto,
  CreateJobRequisitionDto,
  UpdateJobRequisitionDto,
  CreateApplicationDto,
  UpdateApplicationStatusDto,
  ScheduleInterviewDto,
  UpdateInterviewDto,
  SubmitFeedbackDto,
  CreateReferralDto,
} from '../dto';

// Cross-team services (to be implemented by respective teams)
import { OrganizationStructureService } from '../../organization-structure/organization-structure.service';
import { TimeManagementService } from '../../time-management/time-management.service';

@Injectable()
export class RecruitmentService {
  // Progress percentage mapping for REC-004 (Hiring Process Stages)
  private readonly stageProgressMap: Record<ApplicationStage, number> = {
    [ApplicationStage.SCREENING]: 25,
    [ApplicationStage.DEPARTMENT_INTERVIEW]: 50,
    [ApplicationStage.HR_INTERVIEW]: 75,
    [ApplicationStage.OFFER]: 100,
  };

  // Stage name mapping for flexible lookup
  private readonly stageNameMapping: Record<string, ApplicationStage> = {
    'screening': ApplicationStage.SCREENING,
    'interview': ApplicationStage.DEPARTMENT_INTERVIEW,
    'department_interview': ApplicationStage.DEPARTMENT_INTERVIEW,
    'department-interview': ApplicationStage.DEPARTMENT_INTERVIEW,
    'hr_interview': ApplicationStage.HR_INTERVIEW,
    'hr-interview': ApplicationStage.HR_INTERVIEW,
    'offer': ApplicationStage.OFFER,
  };

  constructor(
    @InjectModel(JobTemplate.name) private jobTemplateModel: Model<JobTemplateDocument>,
    @InjectModel(JobRequisition.name) private jobRequisitionModel: Model<JobRequisitionDocument>,
    @InjectModel(Application.name) private applicationModel: Model<ApplicationDocument>,
    @InjectModel(ApplicationStatusHistory.name) private applicationHistoryModel: Model<ApplicationStatusHistoryDocument>,
    @InjectModel(Interview.name) private interviewModel: Model<InterviewDocument>,
    @InjectModel(AssessmentResult.name) private assessmentResultModel: Model<AssessmentResultDocument>,
    @InjectModel(Referral.name) private referralModel: Model<ReferralDocument>,
    private readonly organizationStructureService: OrganizationStructureService,
    private readonly timeManagementService: TimeManagementService,
  ) {}

  // ==================== REC-003: Job Description Templates ====================

  async createJobTemplate(dto: CreateJobTemplateDto): Promise<JobTemplateDocument> {
    const template = new this.jobTemplateModel(dto);
    return template.save();
  }

  async getAllJobTemplates(): Promise<JobTemplateDocument[]> {
    return this.jobTemplateModel.find().exec();
  }

  async getJobTemplateById(id: string): Promise<JobTemplateDocument> {
    const template = await this.jobTemplateModel.findById(id).exec();
    if (!template) {
      throw new NotFoundException(`Job template with ID ${id} not found`);
    }
    return template;
  }

  async updateJobTemplate(id: string, dto: UpdateJobTemplateDto): Promise<JobTemplateDocument> {
    const template = await this.jobTemplateModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();
    if (!template) {
      throw new NotFoundException(`Job template with ID ${id} not found`);
    }
    return template;
  }

  async deleteJobTemplate(id: string): Promise<void> {
    const result = await this.jobTemplateModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Job template with ID ${id} not found`);
    }
  }

  // ==================== REC-004: Hiring Process Stages ====================

  getStageProgress(stage: ApplicationStage): number {
    return this.stageProgressMap[stage] || 0;
  }

  getStageProgressByName(stageName: string): { stage: string; progress: number; mappedTo: ApplicationStage } {
    const normalizedName = stageName.toLowerCase().trim();
    const mappedStage = this.stageNameMapping[normalizedName];
    
    if (!mappedStage) {
      const validStages = Object.keys(this.stageNameMapping).join(', ');
      throw new NotFoundException(
        `Stage '${stageName}' not found. Valid stages: ${validStages}`
      );
    }
    
    return {
      stage: stageName,
      progress: this.stageProgressMap[mappedStage],
      mappedTo: mappedStage,
    };
  }

  getAllStagesWithProgress(): Array<{ stage: ApplicationStage; progress: number; order: number }> {
    const orderedStages = [
      ApplicationStage.SCREENING,
      ApplicationStage.DEPARTMENT_INTERVIEW,
      ApplicationStage.HR_INTERVIEW,
      ApplicationStage.OFFER,
    ];

    return orderedStages.map((stage, index) => ({
      stage,
      progress: this.stageProgressMap[stage],
      order: index + 1,
    }));
  }

  // ==================== REC-023: Job Requisition & Publishing ====================

  async createJobRequisition(dto: CreateJobRequisitionDto): Promise<JobRequisitionDocument> {
    const requisition = new this.jobRequisitionModel({
      ...dto,
      templateId: dto.templateId ? new Types.ObjectId(dto.templateId) : undefined,
      hiringManagerId: new Types.ObjectId(dto.hiringManagerId),
      publishStatus: 'draft',
    });
    return requisition.save();
  }

  async getAllJobRequisitions(status?: string): Promise<JobRequisitionDocument[]> {
    const filter = status ? { publishStatus: status } : {};
    return this.jobRequisitionModel.find(filter).populate('templateId').exec();
  }

  async getJobRequisitionById(id: string): Promise<JobRequisitionDocument> {
    const requisition = await this.jobRequisitionModel
      .findById(id)
      .populate('templateId')
      .exec();
    if (!requisition) {
      throw new NotFoundException(`Job requisition with ID ${id} not found`);
    }
    return requisition;
  }

  async previewJobPosting(id: string): Promise<{ requisition: JobRequisitionDocument; template: JobTemplateDocument | null }> {
    const requisition = await this.getJobRequisitionById(id);
    let template: JobTemplateDocument | null = null;
    
    if (requisition.templateId) {
      template = await this.jobTemplateModel.findById(requisition.templateId).exec();
    }
    
    return { requisition, template };
  }

  async publishJob(id: string): Promise<JobRequisitionDocument> {
    const requisition = await this.jobRequisitionModel.findById(id).exec();
    if (!requisition) {
      throw new NotFoundException(`Job requisition with ID ${id} not found`);
    }
    
    if (requisition.publishStatus === 'published') {
      throw new BadRequestException('Job is already published');
    }
    
    requisition.publishStatus = 'published';
    requisition.postingDate = new Date();
    return requisition.save();
  }

  async closeJob(id: string): Promise<JobRequisitionDocument> {
    const requisition = await this.jobRequisitionModel.findById(id).exec();
    if (!requisition) {
      throw new NotFoundException(`Job requisition with ID ${id} not found`);
    }
    
    requisition.publishStatus = 'closed';
    return requisition.save();
  }

  async getPublishedJobs(): Promise<JobRequisitionDocument[]> {
    return this.jobRequisitionModel
      .find({ publishStatus: 'published' })
      .populate('templateId')
      .exec();
  }

  // ==================== REC-007: Candidate Application ====================

  async createApplication(dto: CreateApplicationDto): Promise<ApplicationDocument> {
    const requisition = await this.jobRequisitionModel.findById(dto.requisitionId).exec();
    if (!requisition) {
      throw new NotFoundException(`Job requisition with ID ${dto.requisitionId} not found`);
    }
    if (requisition.publishStatus !== 'published') {
      throw new BadRequestException('Cannot apply to a job that is not published');
    }

    const existingApplication = await this.applicationModel.findOne({
      candidateId: new Types.ObjectId(dto.candidateId),
      requisitionId: new Types.ObjectId(dto.requisitionId),
    }).exec();
    
    if (existingApplication) {
      throw new BadRequestException('Candidate has already applied for this position');
    }

    const application = new this.applicationModel({
      candidateId: new Types.ObjectId(dto.candidateId),
      requisitionId: new Types.ObjectId(dto.requisitionId),
      assignedHr: dto.assignedHr ? new Types.ObjectId(dto.assignedHr) : undefined,
      currentStage: ApplicationStage.SCREENING,
      status: ApplicationStatus.SUBMITTED,
    });

    return application.save();
  }

  async getApplicationById(id: string): Promise<ApplicationDocument> {
    const application = await this.applicationModel
      .findById(id)
      .populate('candidateId')
      .populate('requisitionId')
      .exec();
    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }
    return application;
  }

  async getAllApplications(): Promise<ApplicationDocument[]> {
    return this.applicationModel
      .find()
      .populate('candidateId')
      .populate('requisitionId')
      .exec();
  }

  async getApplicationsByRequisition(requisitionId: string): Promise<ApplicationDocument[]> {
    return this.applicationModel
      .find({ requisitionId: new Types.ObjectId(requisitionId) })
      .populate('candidateId')
      .exec();
  }

  async getApplicationsByCandidate(candidateId: string): Promise<ApplicationDocument[]> {
    return this.applicationModel
      .find({ candidateId: new Types.ObjectId(candidateId) })
      .populate('requisitionId')
      .exec();
  }

  // ==================== REC-008 & REC-017: Application Status Tracking ====================

  async updateApplicationStatus(
    id: string,
    dto: UpdateApplicationStatusDto,
  ): Promise<ApplicationDocument> {
    const application = await this.applicationModel.findById(id).exec();
    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }

    const historyRecord = new this.applicationHistoryModel({
      applicationId: application._id,
      oldStage: application.currentStage,
      newStage: dto.currentStage || application.currentStage,
      oldStatus: application.status,
      newStatus: dto.status || application.status,
      changedBy: new Types.ObjectId(dto.changedBy),
    });
    await historyRecord.save();

    if (dto.currentStage) {
      application.currentStage = dto.currentStage;
    }
    if (dto.status) {
      application.status = dto.status;
    }

    const updatedApplication = await application.save();

    await this._notifyCandidate(
      application.candidateId.toString(),
      'APPLICATION_STATUS_UPDATE',
      `Your application status has been updated to ${dto.status || application.status}`,
    );

    return updatedApplication;
  }

  async getApplicationHistory(applicationId: string): Promise<ApplicationStatusHistoryDocument[]> {
    return this.applicationHistoryModel
      .find({ applicationId: new Types.ObjectId(applicationId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async getApplicationProgress(applicationId: string): Promise<{ 
    stage: ApplicationStage; 
    progress: number;
    status: ApplicationStatus;
    stagesCompleted: ApplicationStage[];
    stagesRemaining: ApplicationStage[];
  }> {
    const application = await this.getApplicationById(applicationId);
    const allStages = this.getAllStagesWithProgress();
    const currentStageIndex = allStages.findIndex(s => s.stage === application.currentStage);
    
    return {
      stage: application.currentStage,
      progress: this.getStageProgress(application.currentStage),
      status: application.status,
      stagesCompleted: allStages.slice(0, currentStageIndex).map(s => s.stage),
      stagesRemaining: allStages.slice(currentStageIndex + 1).map(s => s.stage),
    };
  }

  // ==================== REC-022: Automated Rejection ====================

  async rejectApplication(
    id: string,
    changedBy: string,
    reason?: string,
  ): Promise<ApplicationDocument> {
    const application = await this.applicationModel.findById(id).exec();
    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }

    const historyRecord = new this.applicationHistoryModel({
      applicationId: application._id,
      oldStage: application.currentStage,
      newStage: application.currentStage,
      oldStatus: application.status,
      newStatus: ApplicationStatus.REJECTED,
      changedBy: new Types.ObjectId(changedBy),
    });
    await historyRecord.save();

    application.status = ApplicationStatus.REJECTED;
    const updatedApplication = await application.save();

    await this._notifyCandidate(
      application.candidateId.toString(),
      'APPLICATION_REJECTED',
      reason || 'Thank you for your interest. Unfortunately, we have decided to proceed with other candidates.',
    );

    return updatedApplication;
  }

  // ==================== REC-010, REC-021: Interview Scheduling & Panel ====================

  async scheduleInterview(dto: ScheduleInterviewDto): Promise<InterviewDocument> {
    const application = await this.applicationModel.findById(dto.applicationId).exec();
    if (!application) {
      throw new NotFoundException(`Application with ID ${dto.applicationId} not found`);
    }

    if (dto.panel && dto.panel.length > 0) {
      const availability = await this._checkInterviewerAvailability(
        dto.panel,
        new Date(dto.scheduledDate),
      );
      if (!availability.allAvailable) {
        console.warn('Some interviewers may not be available:', availability.unavailable);
      }
    }

    const interview = new this.interviewModel({
      applicationId: new Types.ObjectId(dto.applicationId),
      stage: dto.stage,
      scheduledDate: new Date(dto.scheduledDate),
      method: dto.method,
      panel: dto.panel?.map((id) => new Types.ObjectId(id)) || [],
      videoLink: dto.videoLink,
      calendarEventId: dto.calendarEventId,
      status: InterviewStatus.SCHEDULED,
    });

    const savedInterview = await interview.save();

    await this._notifyCandidate(
      application.candidateId.toString(),
      'INTERVIEW_SCHEDULED',
      `Your interview has been scheduled for ${dto.scheduledDate}`,
    );

    return savedInterview;
  }

  async getAllInterviews(): Promise<InterviewDocument[]> {
    return this.interviewModel
      .find()
      .populate('applicationId')
      .populate('panel')
      .sort({ scheduledDate: -1 })
      .exec();
  }

  async getInterviewById(id: string): Promise<InterviewDocument> {
    const interview = await this.interviewModel
      .findById(id)
      .populate('applicationId')
      .populate('panel')
      .exec();
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${id} not found`);
    }
    return interview;
  }

  async getInterviewsByApplication(applicationId: string): Promise<InterviewDocument[]> {
    return this.interviewModel
      .find({ applicationId: new Types.ObjectId(applicationId) })
      .populate('panel')
      .sort({ scheduledDate: 1 })
      .exec();
  }

  async updateInterview(id: string, dto: UpdateInterviewDto): Promise<InterviewDocument> {
    const updateData: any = { ...dto };
    if (dto.scheduledDate) {
      updateData.scheduledDate = new Date(dto.scheduledDate);
    }
    if (dto.panel) {
      updateData.panel = dto.panel.map((pid) => new Types.ObjectId(pid));
    }

    const interview = await this.interviewModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();
    
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${id} not found`);
    }
    return interview;
  }

  async assignInterviewPanel(interviewId: string, panelIds: string[]): Promise<InterviewDocument> {
    const interview = await this.interviewModel.findById(interviewId).exec();
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${interviewId} not found`);
    }

    interview.panel = panelIds.map((id) => new Types.ObjectId(id));
    return interview.save();
  }

  async cancelInterview(id: string): Promise<InterviewDocument> {
    const interview = await this.interviewModel.findById(id).exec();
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${id} not found`);
    }

    interview.status = InterviewStatus.CANCELLED;
    const cancelledInterview = await interview.save();

    const application = await this.applicationModel.findById(interview.applicationId).exec();
    if (application) {
      await this._notifyCandidate(
        application.candidateId.toString(),
        'INTERVIEW_CANCELLED',
        'Your scheduled interview has been cancelled. We will contact you with further updates.',
      );
    }

    return cancelledInterview;
  }

  async completeInterview(interviewId: string): Promise<InterviewDocument> {
    const interview = await this.interviewModel.findById(interviewId).exec();
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${interviewId} not found`);
    }

    interview.status = InterviewStatus.COMPLETED;
    return interview.save();
  }

  // ==================== REC-011, REC-020: Interview Feedback & Scoring ====================

  async submitInterviewFeedback(
    interviewId: string,
    dto: SubmitFeedbackDto,
  ): Promise<AssessmentResultDocument> {
    const interview = await this.interviewModel.findById(interviewId).exec();
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${interviewId} not found`);
    }

    const isOnPanel = interview.panel.some(
      (panelMember) => panelMember.toString() === dto.interviewerId,
    );
    if (!isOnPanel) {
      throw new BadRequestException('Interviewer is not part of this interview panel');
    }

    const existingFeedback = await this.assessmentResultModel.findOne({
      interviewId: new Types.ObjectId(interviewId),
      interviewerId: new Types.ObjectId(dto.interviewerId),
    }).exec();

    if (existingFeedback) {
      existingFeedback.score = dto.score;
      existingFeedback.comments = dto.comments;
      return existingFeedback.save();
    }

    const feedback = new this.assessmentResultModel({
      interviewId: new Types.ObjectId(interviewId),
      interviewerId: new Types.ObjectId(dto.interviewerId),
      score: dto.score,
      comments: dto.comments,
    });

    return feedback.save();
  }

  async getInterviewFeedback(interviewId: string): Promise<AssessmentResultDocument[]> {
    return this.assessmentResultModel
      .find({ interviewId: new Types.ObjectId(interviewId) })
      .populate('interviewerId')
      .exec();
  }

  async getAverageInterviewScore(interviewId: string): Promise<number> {
    const feedback = await this.getInterviewFeedback(interviewId);
    if (feedback.length === 0) return 0;
    
    const totalScore = feedback.reduce((sum, f) => sum + f.score, 0);
    return Math.round((totalScore / feedback.length) * 100) / 100;
  }

  // ==================== REC-030: Referral Tagging ====================

  async createReferral(dto: CreateReferralDto): Promise<ReferralDocument> {
    const existingReferral = await this.referralModel.findOne({
      candidateId: new Types.ObjectId(dto.candidateId),
    }).exec();

    if (existingReferral) {
      throw new BadRequestException('Candidate has already been referred');
    }

    const referral = new this.referralModel({
      referringEmployeeId: new Types.ObjectId(dto.referringEmployeeId),
      candidateId: new Types.ObjectId(dto.candidateId),
      role: dto.role,
      level: dto.level,
    });

    return referral.save();
  }

  async getReferralByCandidate(candidateId: string): Promise<ReferralDocument | null> {
    return this.referralModel
      .findOne({ candidateId: new Types.ObjectId(candidateId) })
      .populate('referringEmployeeId')
      .exec();
  }

  async isApplicationReferral(applicationId: string): Promise<{ isReferral: boolean; referral: ReferralDocument | null }> {
    const application = await this.getApplicationById(applicationId);
    const referral = await this.getReferralByCandidate(application.candidateId.toString());
    return {
      isReferral: !!referral,
      referral,
    };
  }

  async getReferralApplications(requisitionId?: string): Promise<ApplicationDocument[]> {
    const referrals = await this.referralModel.find().exec();
    const referralCandidateIds = referrals.map((r) => r.candidateId);

    const filter: Record<string, unknown> = {
      candidateId: { $in: referralCandidateIds },
    };

    if (requisitionId) {
      filter.requisitionId = new Types.ObjectId(requisitionId);
    }

    return this.applicationModel
      .find(filter)
      .populate('candidateId')
      .populate('requisitionId')
      .exec();
  }

  // ==================== REC-009: Recruitment Analytics ====================

  async getRecruitmentProgress(requisitionId: string): Promise<{
    requisitionId: string;
    total: number;
    byStage: Record<ApplicationStage, number>;
    byStatus: Record<ApplicationStatus, number>;
  }> {
    const applications = await this.applicationModel
      .find({ requisitionId: new Types.ObjectId(requisitionId) })
      .exec();

    const byStage: Record<ApplicationStage, number> = {
      [ApplicationStage.SCREENING]: 0,
      [ApplicationStage.DEPARTMENT_INTERVIEW]: 0,
      [ApplicationStage.HR_INTERVIEW]: 0,
      [ApplicationStage.OFFER]: 0,
    };

    const byStatus: Record<ApplicationStatus, number> = {
      [ApplicationStatus.SUBMITTED]: 0,
      [ApplicationStatus.IN_PROCESS]: 0,
      [ApplicationStatus.OFFER]: 0,
      [ApplicationStatus.HIRED]: 0,
      [ApplicationStatus.REJECTED]: 0,
    };

    applications.forEach((app) => {
      byStage[app.currentStage]++;
      byStatus[app.status]++;
    });

    return {
      requisitionId,
      total: applications.length,
      byStage,
      byStatus,
    };
  }

  async getAllRequisitionsProgress(): Promise<Array<{
    requisitionId: string;
    title: string;
    publishStatus: string;
    progress: Awaited<ReturnType<typeof this.getRecruitmentProgress>>;
  }>> {
    const requisitions = await this.jobRequisitionModel.find().populate('templateId').exec();
    
    const progressList = await Promise.all(
      requisitions.map(async (req) => ({
        requisitionId: req._id.toString(),
        title: (req.templateId as unknown as JobTemplate)?.title || req.requisitionId,
        publishStatus: req.publishStatus,
        progress: await this.getRecruitmentProgress(req._id.toString()),
      })),
    );

    return progressList;
  }

  // ==================== Private Helper Methods ====================

  private async _notifyCandidate(
    candidateId: string,
    type: string,
    message: string,
  ): Promise<void> {
    console.log(`[NOTIFICATION] To: ${candidateId}, Type: ${type}, Message: ${message}`);
    // TODO: Call TimeManagementService.createNotificationLog when implemented
  }

  private async _checkInterviewerAvailability(
    employeeIds: string[],
    date: Date,
  ): Promise<{ allAvailable: boolean; unavailable: string[] }> {
    console.log(`[AVAILABILITY CHECK] Employees: ${employeeIds.join(', ')}, Date: ${date.toISOString()}`);
    // TODO: Call TimeManagementService.getEmployeeAvailability when implemented
    return {
      allAvailable: true,
      unavailable: [],
    };
  }
}