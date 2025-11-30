import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

// Models
import { JobRequisition, JobRequisitionDocument } from '../models/job-requisition.schema';
import { Application, ApplicationDocument } from '../models/application.schema';
import { ApplicationStatusHistory, ApplicationStatusHistoryDocument } from '../models/application-history.schema';
import { Referral, ReferralDocument } from '../models/referral.schema';
import { JobTemplate, JobTemplateDocument } from '../models/job-template.schema';
import { Document as RecruitmentDocument, DocumentDocument } from '../models/document.schema';
import { Offer, OfferDocument } from '../models/offer.schema';
import { Onboarding, OnboardingDocument } from '../models/onboarding.schema';

// Enums
import { ApplicationStage } from '../enums/application-stage.enum';
import { ApplicationStatus } from '../enums/application-status.enum';
import { DocumentType } from '../enums/document-type.enum';
import { OfferFinalStatus } from '../enums/offer-final-status.enum';
import { OfferResponseStatus } from '../enums/offer-response-status.enum';
import { ApprovalStatus } from '../enums/approval-status.enum';

// DTOs
import {
  RecruitmentDashboardDto,
  PositionAnalyticsDto,
  PipelineStageCountDto,
  TimeToHireDto,
  SourceEffectivenessDto,
} from '../dto/analytics.dto';
import {
  SubmitConsentDto,
  ConsentStatusDto,
  ConsentMetadata,
} from '../dto/consent.dto';
import {
  CreateOfferDto,
  SubmitApprovalDto,
  CandidateResponseDto,
  OfferStatusDto,
  OfferSummaryDto,
  ApproverStatusDto,
  AddApproverDto,
  OnboardingTriggerResultDto,
} from '../dto/offer.dto';
import {
  GenerateOfferLetterDto,
  OfferLetterDto,
  SendOfferForSignatureDto,
  SendOfferResultDto,
  SubmitSignatureDto,
  SignatureRecordDto,
  OfferSignatureStatusDto,
  CommunicationLogEntryDto,
} from '../dto/esign.dto';

// Services
import { NotificationService } from './notification.service';

/**
 * RecruitmentService
 * 
 * Handles all recruitment-related business logic including:
 * - REC-009: Recruitment Analytics (monitoring progress across positions)
 * - REC-028: Consent Management
 * - REC-014: Offer Management
 * - REC-018: E-Signed Offer Letters
 * - REC-029: Pre-boarding Trigger
 */
@Injectable()
export class RecruitmentService {
  constructor(
    @InjectModel(JobRequisition.name)
    private readonly jobRequisitionModel: Model<JobRequisitionDocument>,
    
    @InjectModel(Application.name)
    private readonly applicationModel: Model<ApplicationDocument>,
    
    @InjectModel(ApplicationStatusHistory.name)
    private readonly applicationHistoryModel: Model<ApplicationStatusHistoryDocument>,
    
    @InjectModel(Referral.name)
    private readonly referralModel: Model<ReferralDocument>,
    
    @InjectModel(JobTemplate.name)
    private readonly jobTemplateModel: Model<JobTemplateDocument>,
    
    @InjectModel(RecruitmentDocument.name)
    private readonly documentModel: Model<DocumentDocument>,
    
    @InjectModel(Offer.name)
    private readonly offerModel: Model<OfferDocument>,
    
    @InjectModel(Onboarding.name)
    private readonly onboardingModel: Model<OnboardingDocument>,
    
    private readonly notificationService: NotificationService,
  ) {}

  // Prefix for e-sign related documents (workaround for schema constraints)
  private readonly ESIGN_PREFIX = 'esign://';
  private readonly OFFER_LETTER_PREFIX = 'offer-letter://';
  private readonly SIGNATURE_PREFIX = 'signature://';

  // ============================================================================
  // REC-009: RECRUITMENT ANALYTICS
  // As an HR Manager, I want to monitor recruitment progress across all open 
  // positions, so that I stay informed.
  // BR 33: Multiple reports could be generated like time-to-hire and source effectiveness.
  // ============================================================================

  /**
   * Get the complete recruitment analytics dashboard
   * Provides an overview of all recruitment activities and metrics
   */
  async getRecruitmentDashboard(): Promise<RecruitmentDashboardDto> {
    // Get all published/open positions
    const openPositions = await this.jobRequisitionModel
      .find({ publishStatus: { $in: ['published', 'draft'] } })
      .populate('templateId')
      .exec();

    // Get all applications
    const allApplications = await this.applicationModel.find().exec();

    // Calculate summary counts
    const totalOpenPositions = openPositions.length;
    const totalApplications = allApplications.length;
    const totalInProcess = allApplications.filter(
      (app) => app.status === ApplicationStatus.IN_PROCESS,
    ).length;
    const totalHired = allApplications.filter(
      (app) => app.status === ApplicationStatus.HIRED,
    ).length;
    const totalRejected = allApplications.filter(
      (app) => app.status === ApplicationStatus.REJECTED,
    ).length;

    // Calculate overall pipeline summary
    const pipelineSummary = await this.calculatePipelineSummary();

    // Get per-position analytics
    const positionAnalytics = await this.getPositionAnalytics();

    // Get time-to-hire metrics
    const timeToHireMetrics = await this.getTimeToHireMetrics();

    // Get source effectiveness
    const sourceEffectiveness = await this.getSourceEffectiveness();

    // Calculate overall average time to hire
    const overallAverageTimeToHire = this.calculateOverallAverageTimeToHire(timeToHireMetrics);

    // Calculate overall fill rate
    const totalOpenings = openPositions.reduce((sum, pos) => sum + pos.openings, 0);
    const overallFillRate = totalOpenings > 0 
      ? Math.round((totalHired / totalOpenings) * 100) 
      : 0;

    return {
      totalOpenPositions,
      totalApplications,
      totalInProcess,
      totalHired,
      totalRejected,
      pipelineSummary,
      positionAnalytics,
      timeToHireMetrics,
      sourceEffectiveness,
      overallAverageTimeToHire,
      overallFillRate,
    };
  }

  /**
   * Calculate the pipeline summary showing applications at each stage
   */
  private async calculatePipelineSummary(): Promise<PipelineStageCountDto[]> {
    const stageCounts = await this.applicationModel.aggregate([
      {
        $group: {
          _id: '$currentStage',
          count: { $sum: 1 },
        },
      },
    ]);

    // Ensure all stages are represented (even with 0 count)
    const allStages = Object.values(ApplicationStage);
    return allStages.map((stage) => {
      const found = stageCounts.find((sc) => sc._id === stage);
      return {
        stage,
        count: found ? found.count : 0,
      };
    });
  }

  /**
   * Get analytics for each open position
   */
  async getPositionAnalytics(): Promise<PositionAnalyticsDto[]> {
    const positions = await this.jobRequisitionModel
      .find()
      .populate('templateId')
      .exec();

    const analytics: PositionAnalyticsDto[] = [];

    for (const position of positions) {
      // Get applications for this position
      const applications = await this.applicationModel
        .find({ requisitionId: position._id })
        .exec();

      // Get job template info
      const template = position.templateId as any;

      // Count applications by status
      const totalApplications = applications.length;
      const inProcess = applications.filter(
        (app) => app.status === ApplicationStatus.IN_PROCESS,
      ).length;
      const hired = applications.filter(
        (app) => app.status === ApplicationStatus.HIRED,
      ).length;
      const rejected = applications.filter(
        (app) => app.status === ApplicationStatus.REJECTED,
      ).length;

      // Calculate pipeline breakdown for this position
      const pipeline: PipelineStageCountDto[] = Object.values(ApplicationStage).map(
        (stage) => ({
          stage,
          count: applications.filter((app) => app.currentStage === stage).length,
        }),
      );

      // Calculate progress percentage
      const progressPercentage = position.openings > 0
        ? Math.round((hired / position.openings) * 100)
        : 0;

      analytics.push({
        requisitionId: position.requisitionId,
        jobTitle: template?.title || 'Unknown',
        department: template?.department || 'Unknown',
        location: position.location || 'Not specified',
        openings: position.openings,
        publishStatus: position.publishStatus,
        postingDate: position.postingDate || null,
        totalApplications,
        inProcess,
        hired,
        rejected,
        pipeline,
        progressPercentage,
      });
    }

    return analytics;
  }

  /**
   * Calculate time-to-hire metrics for each position
   * Time-to-hire = Days from application submission (createdAt) to status becoming HIRED
   */
  async getTimeToHireMetrics(): Promise<TimeToHireDto[]> {
    const positions = await this.jobRequisitionModel
      .find()
      .populate('templateId')
      .exec();

    const metrics: TimeToHireDto[] = [];

    for (const position of positions) {
      // Get hired applications for this position
      const hiredApplications = await this.applicationModel
        .find({
          requisitionId: position._id,
          status: ApplicationStatus.HIRED,
        })
        .exec();

      if (hiredApplications.length === 0) {
        continue; // Skip positions with no hires
      }

      // Calculate days to hire for each application
      const daysToHireList: number[] = [];

      for (const app of hiredApplications) {
        // Find when the application was changed to HIRED status
        const hiredHistory = await this.applicationHistoryModel
          .findOne({
            applicationId: app._id,
            newStatus: ApplicationStatus.HIRED,
          })
          .sort({ createdAt: -1 })
          .exec();

        if (hiredHistory) {
          const applicationDate = (app as any).createdAt;
          const hiredDate = (hiredHistory as any).createdAt;
          const diffTime = Math.abs(hiredDate.getTime() - applicationDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          daysToHireList.push(diffDays);
        }
      }

      if (daysToHireList.length > 0) {
        const template = position.templateId as any;
        const avgDays = Math.round(
          daysToHireList.reduce((a, b) => a + b, 0) / daysToHireList.length,
        );

        metrics.push({
          requisitionId: position.requisitionId,
          jobTitle: template?.title || 'Unknown',
          averageDaysToHire: avgDays,
          minDaysToHire: Math.min(...daysToHireList),
          maxDaysToHire: Math.max(...daysToHireList),
          totalHired: hiredApplications.length,
        });
      }
    }

    return metrics;
  }

  /**
   * Calculate source effectiveness (referrals vs direct applications)
   * BR 33: Source effectiveness report
   */
  async getSourceEffectiveness(): Promise<SourceEffectivenessDto[]> {
    // Get all referrals
    const allReferrals = await this.referralModel.find().exec();
    const referralCandidateIds = allReferrals.map((r) => r.candidateId.toString());

    // Get all applications
    const allApplications = await this.applicationModel.find().exec();

    // Separate referral vs direct applications
    const referralApplications = allApplications.filter((app) =>
      referralCandidateIds.includes(app.candidateId.toString()),
    );
    const directApplications = allApplications.filter(
      (app) => !referralCandidateIds.includes(app.candidateId.toString()),
    );

    // Calculate metrics for referrals
    const referralHired = referralApplications.filter(
      (app) => app.status === ApplicationStatus.HIRED,
    ).length;
    const referralConversion = referralApplications.length > 0
      ? Math.round((referralHired / referralApplications.length) * 100)
      : 0;

    // Calculate metrics for direct applications
    const directHired = directApplications.filter(
      (app) => app.status === ApplicationStatus.HIRED,
    ).length;
    const directConversion = directApplications.length > 0
      ? Math.round((directHired / directApplications.length) * 100)
      : 0;

    return [
      {
        source: 'referral',
        totalCandidates: referralApplications.length,
        totalHired: referralHired,
        conversionRate: referralConversion,
      },
      {
        source: 'direct',
        totalCandidates: directApplications.length,
        totalHired: directHired,
        conversionRate: directConversion,
      },
    ];
  }

  /**
   * Calculate overall average time to hire across all positions
   */
  private calculateOverallAverageTimeToHire(metrics: TimeToHireDto[]): number {
    if (metrics.length === 0) return 0;

    const totalDays = metrics.reduce(
      (sum, m) => sum + m.averageDaysToHire * m.totalHired,
      0,
    );
    const totalHired = metrics.reduce((sum, m) => sum + m.totalHired, 0);

    return totalHired > 0 ? Math.round(totalDays / totalHired) : 0;
  }

  /**
   * Get analytics for a specific position by requisition ID
   */
  async getPositionAnalyticsById(requisitionId: string): Promise<PositionAnalyticsDto | null> {
    const allAnalytics = await this.getPositionAnalytics();
    return allAnalytics.find((a) => a.requisitionId === requisitionId) || null;
  }

  // ============================================================================
  // REC-028: CONSENT MANAGEMENT
  // As a Candidate, I want to give consent for personal-data processing and 
  // background checks, so the system remains compliant with privacy laws.
  // 
  // BR 28: Storing the talent pool needs to be authorized by applicants in 
  //        the early stages of the recruitment process.
  // NFR-33: All data handling must comply with GDPR and labor laws.
  // ============================================================================

  /**
   * Special prefix used to identify consent documents
   * Since we can't add CONSENT to DocumentType enum, we use CV type 
   * with a special filePath prefix to identify consent records
   */
  private readonly CONSENT_PREFIX = 'consent://';

  /**
   * Submit consent for an application
   * Records the candidate's agreement to data processing and background checks
   * 
   * @param applicationId - The application ID to record consent for
   * @param consentDto - The consent data from the candidate
   * @returns ConsentStatusDto - The recorded consent status
   */
  async submitConsent(
    applicationId: string,
    consentDto: SubmitConsentDto,
  ): Promise<ConsentStatusDto> {
    // Validate application exists
    const application = await this.applicationModel.findById(applicationId).exec();
    if (!application) {
      throw new NotFoundException(`Application with ID ${applicationId} not found`);
    }

    // Check if consent was already given
    const existingConsent = await this.findConsentDocument(applicationId);
    if (existingConsent) {
      throw new BadRequestException('Consent has already been recorded for this application');
    }

    // Validate that both consents are given (required for GDPR compliance)
    if (!consentDto.dataProcessingConsent || !consentDto.backgroundCheckConsent) {
      throw new BadRequestException(
        'Both data processing consent and background check consent are required',
      );
    }

    // Create consent metadata
    const consentMetadata: ConsentMetadata = {
      candidateId: application.candidateId.toString(),
      applicationId: applicationId,
      dataProcessingConsent: consentDto.dataProcessingConsent,
      backgroundCheckConsent: consentDto.backgroundCheckConsent,
      ipAddress: consentDto.ipAddress || 'unknown',
    };

    // Store consent as a Document record
    // We use CV type with special prefix since we can't modify the enum
    const consentDocument = await this.documentModel.create({
      ownerId: application.candidateId,
      type: DocumentType.CV, // Using CV as carrier type
      filePath: this.CONSENT_PREFIX + JSON.stringify(consentMetadata),
      uploadedAt: new Date(),
    });

    return {
      candidateId: application.candidateId.toString(),
      applicationId: applicationId,
      dataProcessingConsent: consentDto.dataProcessingConsent,
      backgroundCheckConsent: consentDto.backgroundCheckConsent,
      consentTimestamp: consentDocument.uploadedAt,
      ipAddress: consentMetadata.ipAddress,
      isComplete: true,
    };
  }

  /**
   * Get consent status for an application
   * 
   * @param applicationId - The application ID to check consent for
   * @returns ConsentStatusDto | null - The consent status or null if not found
   */
  async getConsentStatus(applicationId: string): Promise<ConsentStatusDto | null> {
    // Validate application exists
    const application = await this.applicationModel.findById(applicationId).exec();
    if (!application) {
      throw new NotFoundException(`Application with ID ${applicationId} not found`);
    }

    // Find existing consent document
    const consentDoc = await this.findConsentDocument(applicationId);
    if (!consentDoc) {
      return null;
    }

    // Parse consent metadata from filePath
    const metadataJson = consentDoc.filePath.replace(this.CONSENT_PREFIX, '');
    const metadata: ConsentMetadata = JSON.parse(metadataJson);

    return {
      candidateId: metadata.candidateId,
      applicationId: metadata.applicationId,
      dataProcessingConsent: metadata.dataProcessingConsent,
      backgroundCheckConsent: metadata.backgroundCheckConsent,
      consentTimestamp: consentDoc.uploadedAt,
      ipAddress: metadata.ipAddress,
      isComplete: metadata.dataProcessingConsent && metadata.backgroundCheckConsent,
    };
  }

  /**
   * Check if an application has complete consent
   * Useful for validating before proceeding with candidate processing
   * 
   * @param applicationId - The application ID to check
   * @returns boolean - True if all required consents are given
   */
  async hasCompleteConsent(applicationId: string): Promise<boolean> {
    const consent = await this.getConsentStatus(applicationId);
    return consent?.isComplete ?? false;
  }

  /**
   * Find consent document for an application
   * Helper method to locate consent records stored as Documents
   * 
   * @param applicationId - The application ID to search for
   * @returns Document | null - The consent document or null
   */
  private async findConsentDocument(applicationId: string): Promise<DocumentDocument | null> {
    // Find documents that start with our consent prefix and contain this applicationId
    const consentDocs = await this.documentModel
      .find({
        filePath: { $regex: `^${this.CONSENT_PREFIX}.*${applicationId}.*` },
      })
      .exec();

    return consentDocs.length > 0 ? consentDocs[0] : null;
  }

  // ============================================================================
  // REC-014: OFFER MANAGEMENT
  // As an HR Manager, I want to manage job offers and approvals, so that 
  // candidates can be hired smoothly.
  //
  // BR 26(b): The system must support securing related parties' approval 
  //           before sending out the offer.
  // BR 26(c): Once candidate acceptance is received, the next module 
  //           (Onboarding) should be triggered.
  // ============================================================================

  /**
   * Create a new job offer for a candidate
   * 
   * @param createOfferDto - The offer details
   * @returns OfferStatusDto - The created offer status
   */
  async createOffer(createOfferDto: CreateOfferDto): Promise<OfferStatusDto> {
    // Validate application exists
    const application = await this.applicationModel.findById(createOfferDto.applicationId).exec();
    if (!application) {
      throw new NotFoundException(`Application with ID ${createOfferDto.applicationId} not found`);
    }

    // Check if an offer already exists for this application
    const existingOffer = await this.offerModel.findOne({
      applicationId: new Types.ObjectId(createOfferDto.applicationId),
    }).exec();

    if (existingOffer) {
      throw new BadRequestException('An offer already exists for this application');
    }

    // Prepare approvers array with pending status
    const approvers = (createOfferDto.approvers || []).map((approver) => ({
      employeeId: new Types.ObjectId(approver.employeeId),
      role: approver.role,
      status: ApprovalStatus.PENDING,
      actionDate: null,
      comment: null,
    }));

    // Create the offer
    const offer = await this.offerModel.create({
      applicationId: new Types.ObjectId(createOfferDto.applicationId),
      candidateId: new Types.ObjectId(createOfferDto.candidateId),
      hrEmployeeId: createOfferDto.hrEmployeeId 
        ? new Types.ObjectId(createOfferDto.hrEmployeeId) 
        : undefined,
      role: createOfferDto.role,
      grossSalary: createOfferDto.grossSalary,
      signingBonus: createOfferDto.signingBonus,
      benefits: createOfferDto.benefits,
      conditions: createOfferDto.conditions,
      insurances: createOfferDto.insurances,
      content: createOfferDto.content,
      deadline: createOfferDto.deadline,
      approvers,
      applicantResponse: OfferResponseStatus.PENDING,
      finalStatus: OfferFinalStatus.PENDING,
    });

    return this.mapOfferToStatusDto(offer);
  }

  /**
   * Get all offers (with optional filtering)
   * 
   * @returns OfferSummaryDto[] - Array of offer summaries
   */
  async getAllOffers(): Promise<OfferSummaryDto[]> {
    const offers = await this.offerModel.find().sort({ createdAt: -1 }).exec();
    return offers.map((offer) => this.mapOfferToSummaryDto(offer));
  }

  /**
   * Get a specific offer by ID
   * 
   * @param offerId - The offer ID
   * @returns OfferStatusDto - The offer status
   */
  async getOfferById(offerId: string): Promise<OfferStatusDto> {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${offerId} not found`);
    }
    return this.mapOfferToStatusDto(offer);
  }

  /**
   * Get offer by application ID
   * 
   * @param applicationId - The application ID
   * @returns OfferStatusDto | null - The offer status or null
   */
  async getOfferByApplicationId(applicationId: string): Promise<OfferStatusDto | null> {
    const offer = await this.offerModel.findOne({
      applicationId: new Types.ObjectId(applicationId),
    }).exec();
    
    return offer ? this.mapOfferToStatusDto(offer) : null;
  }

  /**
   * Add an approver to an existing offer
   * BR 26(b): Securing related parties' approval
   * 
   * @param offerId - The offer ID
   * @param addApproverDto - The approver to add
   * @returns OfferStatusDto - Updated offer status
   */
  async addApprover(offerId: string, addApproverDto: AddApproverDto): Promise<OfferStatusDto> {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${offerId} not found`);
    }

    // Check if offer is still pending (can't add approvers to finalized offers)
    if (offer.finalStatus !== OfferFinalStatus.PENDING) {
      throw new BadRequestException('Cannot add approvers to a finalized offer');
    }

    // Check if approver already exists
    const existingApprover = offer.approvers.find(
      (a) => a.employeeId.toString() === addApproverDto.employeeId,
    );
    if (existingApprover) {
      throw new BadRequestException('This approver is already added to the offer');
    }

    // Add the new approver
    offer.approvers.push({
      employeeId: new Types.ObjectId(addApproverDto.employeeId),
      role: addApproverDto.role,
      status: ApprovalStatus.PENDING,
      actionDate: null,
      comment: null,
    });

    await offer.save();
    return this.mapOfferToStatusDto(offer);
  }

  /**
   * Submit an approval decision for an offer
   * BR 26(b): Related parties approve/reject offers
   * 
   * @param offerId - The offer ID
   * @param approvalDto - The approval decision
   * @returns OfferStatusDto - Updated offer status
   */
  async submitApproval(offerId: string, approvalDto: SubmitApprovalDto): Promise<OfferStatusDto> {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${offerId} not found`);
    }

    // Check if offer is still pending
    if (offer.finalStatus !== OfferFinalStatus.PENDING) {
      throw new BadRequestException('Cannot submit approval for a finalized offer');
    }

    // Find the approver
    const approverIndex = offer.approvers.findIndex(
      (a) => a.employeeId.toString() === approvalDto.approverId,
    );

    if (approverIndex === -1) {
      throw new NotFoundException('Approver not found in the approval chain');
    }

    // Check if already approved/rejected
    if (offer.approvers[approverIndex].status !== ApprovalStatus.PENDING) {
      throw new BadRequestException('This approver has already submitted their decision');
    }

    // Update the approver's status
    offer.approvers[approverIndex].status = approvalDto.status;
    offer.approvers[approverIndex].actionDate = new Date();
    offer.approvers[approverIndex].comment = approvalDto.comment || null;

    // Check if any approver rejected - if so, the offer is rejected
    const hasRejection = offer.approvers.some(
      (a) => a.status === ApprovalStatus.REJECTED,
    );

    if (hasRejection) {
      offer.finalStatus = OfferFinalStatus.REJECTED;
    } else {
      // Check if all approvers have approved
      const allApproved = offer.approvers.every(
        (a) => a.status === ApprovalStatus.APPROVED,
      );
      
      if (allApproved && offer.approvers.length > 0) {
        offer.finalStatus = OfferFinalStatus.APPROVED;
      }
    }

    await offer.save();
    return this.mapOfferToStatusDto(offer);
  }

  /**
   * Record candidate's response to the offer
   * BR 26(c): Record acceptance to trigger onboarding
   * 
   * @param offerId - The offer ID
   * @param responseDto - The candidate's response
   * @returns OfferStatusDto - Updated offer status
   */
  async recordCandidateResponse(
    offerId: string,
    responseDto: CandidateResponseDto,
  ): Promise<OfferStatusDto> {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${offerId} not found`);
    }

    // Check if offer is approved (ready to be sent to candidate)
    if (offer.finalStatus !== OfferFinalStatus.APPROVED) {
      throw new BadRequestException(
        'Cannot record candidate response for an offer that is not approved',
      );
    }

    // Check if candidate has already responded
    if (offer.applicantResponse !== OfferResponseStatus.PENDING) {
      throw new BadRequestException('Candidate has already responded to this offer');
    }

    // Update the candidate's response
    offer.applicantResponse = responseDto.response;

    // If accepted, we'll trigger onboarding (this is done via triggerOnboarding method)
    // Update application status if accepted
    if (responseDto.response === OfferResponseStatus.ACCEPTED) {
      await this.applicationModel.findByIdAndUpdate(
        offer.applicationId,
        { status: ApplicationStatus.HIRED },
      ).exec();

      // Record the status change in history
      await this.applicationHistoryModel.create({
        applicationId: offer.applicationId,
        previousStatus: ApplicationStatus.IN_PROCESS,
        newStatus: ApplicationStatus.HIRED,
        changedBy: offer.hrEmployeeId,
        comments: 'Offer accepted by candidate',
      });
    }

    await offer.save();
    return this.mapOfferToStatusDto(offer);
  }

  /**
   * Trigger onboarding for an accepted offer
   * BR 26(c): Once candidate acceptance is received, trigger onboarding
   * 
   * @param offerId - The offer ID
   * @returns OnboardingTriggerResultDto - Result of the onboarding trigger
   */
  async triggerOnboarding(offerId: string): Promise<OnboardingTriggerResultDto> {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${offerId} not found`);
    }

    // Validate that the offer was accepted
    if (offer.applicantResponse !== OfferResponseStatus.ACCEPTED) {
      return {
        success: false,
        offerId: offerId,
        candidateId: offer.candidateId.toString(),
        message: 'Cannot trigger onboarding: Offer has not been accepted by the candidate',
      };
    }

    // Check if onboarding already exists for this candidate
    const existingOnboarding = await this.onboardingModel.findOne({
      employeeId: offer.candidateId,
    }).exec();

    if (existingOnboarding) {
      return {
        success: true,
        offerId: offerId,
        candidateId: offer.candidateId.toString(),
        message: 'Onboarding already exists for this candidate',
        onboardingId: (existingOnboarding._id as Types.ObjectId).toString(),
      };
    }

    // Create onboarding record with default tasks
    // Note: In a real system, tasks would come from a template or configuration
    const onboarding = await this.onboardingModel.create({
      employeeId: offer.candidateId,
      contractId: new Types.ObjectId(), // Placeholder - would be set when contract is created
      tasks: [
        {
          name: 'Complete personal information form',
          department: 'HR',
          status: 'pending',
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
        {
          name: 'Submit required documents',
          department: 'HR',
          status: 'pending',
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
        {
          name: 'IT equipment setup',
          department: 'IT',
          status: 'pending',
          deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
        },
        {
          name: 'Complete compliance training',
          department: 'Compliance',
          status: 'pending',
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
      ],
      completed: false,
    });

    return {
      success: true,
      offerId: offerId,
      candidateId: offer.candidateId.toString(),
      message: 'Onboarding triggered successfully',
      onboardingId: (onboarding._id as Types.ObjectId).toString(),
    };
  }

  /**
   * Check if an offer is ready to be sent to the candidate
   * (All approvals complete and no rejections)
   * 
   * @param offerId - The offer ID
   * @returns boolean - True if ready to send
   */
  async isOfferReadyToSend(offerId: string): Promise<boolean> {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${offerId} not found`);
    }

    return (
      offer.finalStatus === OfferFinalStatus.APPROVED &&
      offer.applicantResponse === OfferResponseStatus.PENDING
    );
  }

  /**
   * Get pending offers that need approval from a specific employee
   * 
   * @param employeeId - The employee ID to check
   * @returns OfferSummaryDto[] - Offers pending approval from this employee
   */
  async getPendingApprovalsForEmployee(employeeId: string): Promise<OfferSummaryDto[]> {
    const offers = await this.offerModel.find({
      finalStatus: OfferFinalStatus.PENDING,
      approvers: {
        $elemMatch: {
          employeeId: new Types.ObjectId(employeeId),
          status: ApprovalStatus.PENDING,
        },
      },
    }).exec();

    return offers.map((offer) => this.mapOfferToSummaryDto(offer));
  }

  // ============================================================================
  // PRIVATE HELPER METHODS FOR REC-014
  // ============================================================================

  /**
   * Map an Offer document to OfferStatusDto
   */
  private mapOfferToStatusDto(offer: OfferDocument): OfferStatusDto {
    const approvers: ApproverStatusDto[] = offer.approvers.map((a) => ({
      employeeId: a.employeeId.toString(),
      role: a.role,
      status: a.status,
      actionDate: a.actionDate || null,
      comment: a.comment || null,
    }));

    const allApproved = approvers.length > 0 && 
      approvers.every((a) => a.status === ApprovalStatus.APPROVED);
    const hasRejection = approvers.some((a) => a.status === ApprovalStatus.REJECTED);
    const pendingApprovals = approvers.filter(
      (a) => a.status === ApprovalStatus.PENDING,
    ).length;

    const canSendToCandidate = 
      offer.finalStatus === OfferFinalStatus.APPROVED &&
      offer.applicantResponse === OfferResponseStatus.PENDING;

    const onboardingTriggered = 
      offer.applicantResponse === OfferResponseStatus.ACCEPTED;

    return {
      offerId: (offer._id as Types.ObjectId).toString(),
      applicationId: offer.applicationId.toString(),
      candidateId: offer.candidateId.toString(),
      role: offer.role,
      grossSalary: offer.grossSalary,
      signingBonus: offer.signingBonus,
      deadline: offer.deadline,
      finalStatus: offer.finalStatus,
      applicantResponse: offer.applicantResponse,
      approvers,
      allApproved,
      hasRejection,
      pendingApprovals,
      canSendToCandidate,
      onboardingTriggered,
      candidateSignedAt: offer.candidateSignedAt,
      hrSignedAt: offer.hrSignedAt,
      managerSignedAt: offer.managerSignedAt,
    };
  }

  /**
   * Map an Offer document to OfferSummaryDto
   */
  private mapOfferToSummaryDto(offer: OfferDocument): OfferSummaryDto {
    const approvers = offer.approvers || [];
    const allApproved = approvers.length > 0 &&
      approvers.every((a) => a.status === ApprovalStatus.APPROVED);
    const pendingApprovals = approvers.filter(
      (a) => a.status === ApprovalStatus.PENDING,
    ).length;

    return {
      offerId: (offer._id as Types.ObjectId).toString(),
      applicationId: offer.applicationId.toString(),
      candidateId: offer.candidateId.toString(),
      role: offer.role,
      grossSalary: offer.grossSalary,
      finalStatus: offer.finalStatus,
      applicantResponse: offer.applicantResponse,
      allApproved,
      pendingApprovals,
      deadline: offer.deadline,
      createdAt: (offer as any).createdAt,
    };
  }

  // ============================================================================
  // REC-018: E-SIGNED OFFER LETTERS
  // As a HR Employee/HR Manager, I want to generate, send and collect
  // electronically signed offer letters, so candidates can accept offers
  // quickly and legally.
  //
  // BR 26(a): Issue customizable/editable offer letter with compensation/benefits
  // BR 26(d): Communication logs must be stored
  // BR 37: E-signature support
  // ============================================================================

  /**
   * Generate an offer letter for an offer
   * BR 26(a): Customizable offer letter with compensation/benefits
   */
  async generateOfferLetter(dto: GenerateOfferLetterDto): Promise<OfferLetterDto> {
    const offer = await this.offerModel.findById(dto.offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${dto.offerId} not found`);
    }

    // Generate offer letter content
    const content = dto.customContent || this.buildOfferLetterContent(offer, dto);

    // Store offer letter as Document
    const letterData = {
      offerId: dto.offerId,
      content,
      generatedAt: new Date().toISOString(),
      generatedBy: dto.generatedBy,
      includeCompensation: dto.includeCompensationDetails,
      includeBenefits: dto.includeBenefits,
      customFields: dto.customFields,
    };

    const doc = await this.documentModel.create({
      ownerId: offer.candidateId,
      type: DocumentType.CONTRACT,
      filePath: `${this.OFFER_LETTER_PREFIX}${JSON.stringify(letterData)}`,
      uploadedAt: new Date(),
    });

    // Log communication
    await this.logCommunication(dto.offerId, 'OFFER_GENERATED', 'Offer letter generated', dto.generatedBy);

    return {
      offerId: dto.offerId,
      content,
      documentId: (doc._id as Types.ObjectId).toString(),
      pdfPath: `offer-letters/${dto.offerId}.pdf`, // Stub path
      generatedAt: new Date(),
      generatedBy: dto.generatedBy,
    };
  }

  /**
   * Send offer letter to candidate for signature
   */
  async sendOfferForSignature(dto: SendOfferForSignatureDto): Promise<SendOfferResultDto> {
    const offer = await this.offerModel.findById(dto.offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${dto.offerId} not found`);
    }

    // Verify offer is approved
    if (offer.finalStatus !== OfferFinalStatus.APPROVED) {
      throw new BadRequestException('Cannot send offer: Offer is not approved');
    }

    // Check if offer letter was generated
    const offerLetterDoc = await this.findOfferLetterDocument(dto.offerId);
    if (!offerLetterDoc) {
      throw new BadRequestException('Please generate the offer letter first');
    }

    // Send notification to candidate
    await this.notificationService.sendOfferLetterNotification(
      offer.candidateId.toString(),
      'Candidate', // Would get actual name from candidate in real impl
      offer.role,
      dto.candidateEmail,
      dto.personalMessage,
    );

    // Log communication
    const logId = await this.logCommunication(
      dto.offerId, 
      'OFFER_SENT', 
      `Offer sent to ${dto.candidateEmail}`,
    );

    return {
      success: true,
      offerId: dto.offerId,
      sentTo: dto.candidateEmail,
      sentAt: new Date(),
      communicationLogId: logId,
      message: 'Offer letter sent successfully to candidate',
    };
  }

  /**
   * Submit a signature for an offer
   * BR 37: E-signature support
   */
  async submitSignature(offerId: string, dto: SubmitSignatureDto): Promise<SignatureRecordDto> {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${offerId} not found`);
    }

    // Store signature as Document
    const signatureData = {
      offerId,
      signerId: dto.signerId,
      signerRole: dto.signerRole,
      signatureData: dto.signatureData,
      ipAddress: dto.ipAddress,
      userAgent: dto.userAgent,
      signedAt: new Date().toISOString(),
    };

    const doc = await this.documentModel.create({
      ownerId: new Types.ObjectId(dto.signerId),
      type: DocumentType.CERTIFICATE, // Using as carrier type
      filePath: `${this.SIGNATURE_PREFIX}${JSON.stringify(signatureData)}`,
      uploadedAt: new Date(),
    });

    // Update offer with signature timestamp
    switch (dto.signerRole) {
      case 'candidate':
        offer.candidateSignedAt = new Date();
        break;
      case 'hr':
        offer.hrSignedAt = new Date();
        break;
      case 'manager':
        offer.managerSignedAt = new Date();
        break;
    }
    await offer.save();

    // Log communication
    await this.logCommunication(
      offerId,
      'SIGNATURE_RECEIVED',
      `Signature received from ${dto.signerRole} (${dto.signerId})`,
      dto.signerId,
    );

    return {
      signerId: dto.signerId,
      signerRole: dto.signerRole,
      signedAt: new Date(),
      signatureDocumentId: (doc._id as Types.ObjectId).toString(),
      ipAddress: dto.ipAddress,
    };
  }

  /**
   * Get complete signature status for an offer
   */
  async getOfferSignatureStatus(offerId: string): Promise<OfferSignatureStatusDto> {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${offerId} not found`);
    }

    // Check for offer letter
    const offerLetterDoc = await this.findOfferLetterDocument(offerId);
    
    // Check for signatures
    const signatures = await this.documentModel.find({
      filePath: { $regex: `^${this.SIGNATURE_PREFIX}.*${offerId}.*` },
    }).exec();

    const candidateSig = signatures.find((s) => {
      const data = JSON.parse(s.filePath.replace(this.SIGNATURE_PREFIX, ''));
      return data.signerRole === 'candidate';
    });

    const hrSig = signatures.find((s) => {
      const data = JSON.parse(s.filePath.replace(this.SIGNATURE_PREFIX, ''));
      return data.signerRole === 'hr';
    });

    const managerSig = signatures.find((s) => {
      const data = JSON.parse(s.filePath.replace(this.SIGNATURE_PREFIX, ''));
      return data.signerRole === 'manager';
    });

    // Get communication log
    const commLog = await this.getCommunicationLog(offerId);

    // Check if sent to candidate
    const isSent = commLog.some((c) => c.type === 'OFFER_SENT');
    const sentEntry = commLog.find((c) => c.type === 'OFFER_SENT');

    const isFullySigned = !!(offer.candidateSignedAt && offer.hrSignedAt);

    return {
      offerId,
      offerLetterDocumentId: offerLetterDoc 
        ? (offerLetterDoc._id as Types.ObjectId).toString() 
        : undefined,
      isLetterGenerated: !!offerLetterDoc,
      isSentToCandidate: isSent,
      sentAt: sentEntry?.timestamp,
      candidateSignature: candidateSig 
        ? this.mapToSignatureRecord(candidateSig) 
        : undefined,
      hrSignature: hrSig 
        ? this.mapToSignatureRecord(hrSig) 
        : undefined,
      managerSignature: managerSig 
        ? this.mapToSignatureRecord(managerSig) 
        : undefined,
      isFullySigned,
      communicationLog: commLog,
    };
  }

  /**
   * Get signed offer letter document
   */
  async getSignedOfferLetter(offerId: string): Promise<OfferLetterDto | null> {
    const offerLetterDoc = await this.findOfferLetterDocument(offerId);
    if (!offerLetterDoc) {
      return null;
    }

    const data = JSON.parse(offerLetterDoc.filePath.replace(this.OFFER_LETTER_PREFIX, ''));

    return {
      offerId,
      content: data.content,
      documentId: (offerLetterDoc._id as Types.ObjectId).toString(),
      pdfPath: `offer-letters/${offerId}.pdf`,
      generatedAt: new Date(data.generatedAt),
      generatedBy: data.generatedBy,
    };
  }

  // ============================================================================
  // PRIVATE HELPER METHODS FOR REC-018
  // ============================================================================

  /**
   * Build offer letter content from offer data
   */
  private buildOfferLetterContent(
    offer: OfferDocument,
    options: GenerateOfferLetterDto,
  ): string {
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    let content = `
OFFER OF EMPLOYMENT

Date: ${today}

Dear Candidate,

We are pleased to extend to you an offer of employment for the position of ${offer.role}.

`;

    if (options.includeCompensationDetails !== false) {
      content += `
COMPENSATION:
- Annual Gross Salary: $${offer.grossSalary.toLocaleString()}
`;
      if (offer.signingBonus) {
        content += `- Signing Bonus: $${offer.signingBonus.toLocaleString()}\n`;
      }
    }

    if (options.includeBenefits !== false && offer.benefits && offer.benefits.length > 0) {
      content += `
BENEFITS:
${offer.benefits.map((b) => `- ${b}`).join('\n')}
`;
    }

    if (offer.insurances) {
      content += `
INSURANCE:
${offer.insurances}
`;
    }

    if (offer.conditions) {
      content += `
CONDITIONS:
${offer.conditions}
`;
    }

    if (options.customFields) {
      content += '\nADDITIONAL TERMS:\n';
      for (const [key, value] of Object.entries(options.customFields)) {
        content += `- ${key}: ${value}\n`;
      }
    }

    content += `
Please indicate your acceptance of this offer by signing below.

${offer.deadline ? `This offer is valid until ${new Date(offer.deadline).toLocaleDateString()}.` : ''}

We look forward to welcoming you to our team!

Sincerely,
Human Resources Department


_____________________________
Candidate Signature & Date


_____________________________
HR Representative Signature & Date
`;

    return content;
  }

  /**
   * Find offer letter document for an offer
   */
  private async findOfferLetterDocument(offerId: string): Promise<DocumentDocument | null> {
    const docs = await this.documentModel.find({
      filePath: { $regex: `^${this.OFFER_LETTER_PREFIX}.*${offerId}.*` },
    }).exec();

    return docs.length > 0 ? docs[0] : null;
  }

  /**
   * Map document to signature record
   */
  private mapToSignatureRecord(doc: DocumentDocument): SignatureRecordDto {
    const data = JSON.parse(doc.filePath.replace(this.SIGNATURE_PREFIX, ''));
    return {
      signerId: data.signerId,
      signerRole: data.signerRole,
      signedAt: new Date(data.signedAt),
      signatureDocumentId: (doc._id as Types.ObjectId).toString(),
      ipAddress: data.ipAddress,
    };
  }

  /**
   * Log communication for audit trail (BR 26(d))
   */
  private async logCommunication(
    offerId: string,
    type: CommunicationLogEntryDto['type'],
    description: string,
    actorId?: string,
  ): Promise<string> {
    const logEntry = {
      offerId,
      type,
      description,
      timestamp: new Date().toISOString(),
      actorId,
    };

    const doc = await this.documentModel.create({
      ownerId: new Types.ObjectId(),
      type: DocumentType.CERTIFICATE,
      filePath: `${this.ESIGN_PREFIX}comm-log::${JSON.stringify(logEntry)}`,
      uploadedAt: new Date(),
    });

    return (doc._id as Types.ObjectId).toString();
  }

  /**
   * Get communication log for an offer
   */
  private async getCommunicationLog(offerId: string): Promise<CommunicationLogEntryDto[]> {
    const docs = await this.documentModel.find({
      filePath: { $regex: `^${this.ESIGN_PREFIX}comm-log::.*${offerId}.*` },
    }).sort({ uploadedAt: 1 }).exec();

    return docs.map((doc) => {
      const jsonPart = doc.filePath.replace(`${this.ESIGN_PREFIX}comm-log::`, '');
      const data = JSON.parse(jsonPart);
      return {
        timestamp: new Date(data.timestamp),
        type: data.type,
        description: data.description,
        actorId: data.actorId,
      };
    });
  }
}
