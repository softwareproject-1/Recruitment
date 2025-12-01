import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

// --- Controllers ---
import { RecruitmentController } from './controllers/recruitment.controller';
import { OffboardingController } from './controllers/offboarding.controller';

// --- Services ---
import { RecruitmentService } from './services/recruitment.service';
import { OffboardingService } from './services/offboarding.service';

// --- Recruitment Models ---
import { JobTemplate, JobTemplateSchema } from './models/job-template.schema';
import { JobRequisition, JobRequisitionSchema } from './models/job-requisition.schema';
import { Application, ApplicationSchema } from './models/application.schema';
import { ApplicationStatusHistory, ApplicationStatusHistorySchema } from './models/application-history.schema';
import { Interview, InterviewSchema } from './models/interview.schema';
import { AssessmentResult, AssessmentResultSchema } from './models/assessment-result.schema';
import { Referral, ReferralSchema } from './models/referral.schema';
import { Offer, OfferSchema } from './models/offer.schema';
import { Contract, ContractSchema } from './models/contract.schema';
import { Document, DocumentSchema } from './models/document.schema';
import { TerminationRequest, TerminationRequestSchema } from './models/termination-request.schema';
import { ClearanceChecklist, ClearanceChecklistSchema } from './models/clearance-checklist.schema';
import { Onboarding, OnboardingSchema } from './models/onboarding.schema';

// --- External Models (for notifications) ---
import { NotificationLog, NotificationLogSchema } from '../time-management/models/notification-log.schema';

// --- Subsystem Modules (Dependencies) ---
import { EmployeeProfileModule } from '../employee-profile/employee-profile.module';
import { OrganizationStructureModule } from '../organization-structure/organization-structure.module';
import { LeavesModule } from '../leaves/leaves.module';
import { PerformanceModule } from '../performance/performance.module';
import { TimeManagementModule } from '../time-management/time-management.module';
import { PayrollExecutionModule } from '../payroll-execution/payroll-execution.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      // Core Recruitment Schemas
      { name: JobTemplate.name, schema: JobTemplateSchema },
      { name: JobRequisition.name, schema: JobRequisitionSchema },
      { name: Application.name, schema: ApplicationSchema },
      { name: ApplicationStatusHistory.name, schema: ApplicationStatusHistorySchema },
      { name: Interview.name, schema: InterviewSchema },
      { name: AssessmentResult.name, schema: AssessmentResultSchema },
      { name: Referral.name, schema: ReferralSchema },
      { name: Offer.name, schema: OfferSchema },
      { name: Contract.name, schema: ContractSchema },
      { name: Document.name, schema: DocumentSchema },
      { name: TerminationRequest.name, schema: TerminationRequestSchema },
      { name: ClearanceChecklist.name, schema: ClearanceChecklistSchema },
      { name: Onboarding.name, schema: OnboardingSchema },
      // External schema for notifications
      { name: NotificationLog.name, schema: NotificationLogSchema },
    ]),

    // External Modules
    EmployeeProfileModule,
    OrganizationStructureModule,
    LeavesModule,
    PerformanceModule,
    TimeManagementModule,
    PayrollExecutionModule,
  ],
  controllers: [
    RecruitmentController,
    OffboardingController,
  ],
  providers: [
    RecruitmentService,
    OffboardingService,
  ],
  exports: [
    RecruitmentService,
    OffboardingService,
  ],
})
export class RecruitmentModule {}