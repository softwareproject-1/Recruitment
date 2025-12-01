/**
 * RecruitmentService
 * 
 * Core recruitment service providing base infrastructure and shared utilities.
 * 
 * Note: This service provides infrastructure for the recruitment module.
 * Active onboarding user stories are handled by OnboardingService.
 */

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

// Models
import { JobRequisition, JobRequisitionDocument } from '../models/job-requisition.schema';
import { Application, ApplicationDocument } from '../models/application.schema';
import { ApplicationStatusHistory, ApplicationStatusHistoryDocument } from '../models/application-history.schema';
import { Referral, ReferralDocument } from '../models/referral.schema';
import { JobTemplate, JobTemplateDocument } from '../models/job-template.schema';
import { Document as RecruitmentDocument, DocumentDocument } from '../models/document.schema';
import { Offer, OfferDocument } from '../models/offer.schema';
import { Onboarding, OnboardingDocument } from '../models/onboarding.schema';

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
  ) {}

  // ============================================================================
  // INFRASTRUCTURE METHODS
  // These methods provide shared functionality for the recruitment module
  // ============================================================================

  /**
   * Get a job requisition by ID
   */
  async getJobRequisition(requisitionId: string) {
    return this.jobRequisitionModel.findById(requisitionId).exec();
  }

  /**
   * Get an application by ID
   */
  async getApplication(applicationId: string) {
    return this.applicationModel.findById(applicationId).exec();
  }

  /**
   * Get an offer by ID
   */
  async getOffer(offerId: string) {
    return this.offerModel.findById(offerId).exec();
  }

  /**
   * Get onboarding by ID
   */
  async getOnboarding(onboardingId: string) {
    return this.onboardingModel.findById(onboardingId).exec();
  }

  /**
   * Get all job requisitions
   */
  async getAllJobRequisitions() {
    return this.jobRequisitionModel.find().exec();
  }

  /**
   * Get all applications
   */
  async getAllApplications() {
    return this.applicationModel.find().exec();
  }
}
