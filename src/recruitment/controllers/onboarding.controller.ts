/**
 * OnboardingController
 * 
 * HTTP endpoints for onboarding operations including:
 * - REC-029: Pre-boarding task triggering
 * - ONB-001: Checklist template management
 * - ONB-002: Contract access and employee profile creation
 * - ONB-004: New hire onboarding tracker
 * - ONB-005: Reminders and notifications
 * - ONB-007: Compliance document management
 * - Unnamed: Candidate document uploads
 */

import { Controller, Get, Post, Put, Body, Param, Query } from '@nestjs/common';
import { OnboardingService } from '../services/onboarding.service';
import {
  TriggerPreboardingDto,
  PreboardingStatusDto,
  CreateChecklistTemplateDto,
  ChecklistTemplateDto,
  SignedContractDetailsDto,
  CreateEmployeeFromContractDto,
  EmployeeProfileCreatedDto,
  OnboardingTrackerDto,
  UpdateTaskStatusDto,
  CompleteTaskDto,
  UploadDocumentDto,
  DocumentRecordDto,
  VerifyDocumentDto,
  ComplianceStatusDto,
  UploadSignedContractDto,
  UploadOnboardingFormDto,
  SignedContractUploadResultDto,
  FormUploadResultDto,
  OnboardingTaskDto,
} from '../dto/onboarding.dto';

@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  // ============================================================================
  // REC-029: PRE-BOARDING ENDPOINTS
  // As a HR Employee, I want to trigger pre-boarding tasks after offer acceptance
  // ============================================================================

  /**
   * POST /onboarding/preboarding/trigger
   * 
   * Trigger pre-boarding process after offer acceptance.
   * Creates Contract and Onboarding records with default tasks.
   * 
   * BR 26(c): Trigger onboarding after candidate acceptance
   * 
   * @param dto - Pre-boarding trigger data
   * @returns PreboardingStatusDto - Status of the pre-boarding process
   */
  @Post('preboarding/trigger')
  async triggerPreboarding(
    @Body() dto: TriggerPreboardingDto,
  ): Promise<PreboardingStatusDto> {
    return this.onboardingService.triggerPreboarding(dto);
  }

  /**
   * GET /onboarding/preboarding/:offerId
   * 
   * Get pre-boarding status for an offer.
   * 
   * @param offerId - The offer ID
   * @returns PreboardingStatusDto - Pre-boarding status
   */
  @Get('preboarding/:offerId')
  async getPreboardingStatus(
    @Param('offerId') offerId: string,
  ): Promise<PreboardingStatusDto> {
    return this.onboardingService.getPreboardingStatus(offerId);
  }

  // ============================================================================
  // ONB-001: CHECKLIST TEMPLATE ENDPOINTS
  // As an HR Manager, I want to create onboarding task checklists
  // ============================================================================

  /**
   * POST /onboarding/templates
   * 
   * Create a new checklist template.
   * Templates define reusable sets of onboarding tasks.
   * 
   * @param dto - Template creation data
   * @returns ChecklistTemplateDto - Created template
   */
  @Post('templates')
  async createChecklistTemplate(
    @Body() dto: CreateChecklistTemplateDto,
  ): Promise<ChecklistTemplateDto> {
    return this.onboardingService.createChecklistTemplate(dto);
  }

  /**
   * GET /onboarding/templates
   * 
   * Get all checklist templates.
   * 
   * @returns ChecklistTemplateDto[] - All templates
   */
  @Get('templates')
  async getChecklistTemplates(): Promise<ChecklistTemplateDto[]> {
    return this.onboardingService.getChecklistTemplates();
  }

  /**
   * GET /onboarding/templates/:templateId
   * 
   * Get a specific template.
   * 
   * @param templateId - The template ID
   * @returns ChecklistTemplateDto | null - The template or null
   */
  @Get('templates/:templateId')
  async getChecklistTemplateById(
    @Param('templateId') templateId: string,
  ): Promise<ChecklistTemplateDto | null> {
    return this.onboardingService.getChecklistTemplateById(templateId);
  }

  /**
   * POST /onboarding/:onboardingId/apply-template
   * 
   * Apply a template to an existing onboarding.
   * Adds template tasks to the onboarding.
   * 
   * @param onboardingId - The onboarding ID
   * @param body - Template ID and start date
   * @returns OnboardingTrackerDto - Updated onboarding
   */
  @Post(':onboardingId/apply-template')
  async applyTemplateToOnboarding(
    @Param('onboardingId') onboardingId: string,
    @Body() body: { templateId: string; startDate: Date },
  ): Promise<OnboardingTrackerDto> {
    return this.onboardingService.applyTemplateToOnboarding(
      onboardingId,
      body.templateId,
      new Date(body.startDate),
    );
  }

  // ============================================================================
  // ONB-002: CONTRACT ACCESS & EMPLOYEE PROFILE CREATION ENDPOINTS
  // As an HR Manager, I want to access signed contract to create employee profile
  // ============================================================================

  /**
   * GET /onboarding/contracts/:contractId
   * 
   * Get signed contract details.
   * Used to access contract information for employee profile creation.
   * 
   * @param contractId - The contract ID
   * @returns SignedContractDetailsDto - Contract details
   */
  @Get('contracts/:contractId')
  async getSignedContractDetails(
    @Param('contractId') contractId: string,
  ): Promise<SignedContractDetailsDto> {
    return this.onboardingService.getSignedContractDetails(contractId);
  }

  /**
   * POST /onboarding/contracts/:contractId/create-employee
   * 
   * Create employee profile from signed contract.
   * Converts a candidate to an employee using contract details.
   * 
   * @param contractId - The contract ID
   * @param dto - Employee creation data
   * @returns EmployeeProfileCreatedDto - Result of creation
   */
  @Post('contracts/:contractId/create-employee')
  async createEmployeeProfileFromContract(
    @Param('contractId') contractId: string,
    @Body() dto: Omit<CreateEmployeeFromContractDto, 'contractId'>,
  ): Promise<EmployeeProfileCreatedDto> {
    return this.onboardingService.createEmployeeProfileFromContract({
      ...dto,
      contractId,
    });
  }

  // ============================================================================
  // ONB-004: NEW HIRE TRACKER ENDPOINTS
  // As a New Hire, I want to view my onboarding steps in a tracker
  // ============================================================================

  /**
   * GET /onboarding/tracker/employee/:employeeId
   * 
   * Get onboarding tracker for an employee/candidate.
   * Shows all tasks and their completion status.
   * 
   * BR 11(a, b): Onboarding workflow with department-specific tasks
   * 
   * @param employeeId - The employee/candidate ID
   * @returns OnboardingTrackerDto | null - Tracker or null if not found
   */
  @Get('tracker/employee/:employeeId')
  async getOnboardingTracker(
    @Param('employeeId') employeeId: string,
  ): Promise<OnboardingTrackerDto | null> {
    return this.onboardingService.getOnboardingTracker(employeeId);
  }

  /**
   * GET /onboarding/tracker/:onboardingId
   * 
   * Get onboarding tracker by onboarding ID.
   * 
   * @param onboardingId - The onboarding ID
   * @returns OnboardingTrackerDto - The tracker
   */
  @Get('tracker/:onboardingId')
  async getOnboardingTrackerById(
    @Param('onboardingId') onboardingId: string,
  ): Promise<OnboardingTrackerDto> {
    return this.onboardingService.getOnboardingTrackerById(onboardingId);
  }

  /**
   * GET /onboarding/all
   * 
   * Get all onboardings (for HR dashboard).
   * 
   * @returns OnboardingTrackerDto[] - All onboardings
   */
  @Get('all')
  async getAllOnboardings(): Promise<OnboardingTrackerDto[]> {
    return this.onboardingService.getAllOnboardings();
  }

  /**
   * PUT /onboarding/:onboardingId/tasks/:taskIndex/status
   * 
   * Update a task's status.
   * 
   * @param onboardingId - The onboarding ID
   * @param taskIndex - The task index
   * @param dto - Status update data
   * @returns OnboardingTrackerDto - Updated tracker
   */
  @Put(':onboardingId/tasks/:taskIndex/status')
  async updateTaskStatus(
    @Param('onboardingId') onboardingId: string,
    @Param('taskIndex') taskIndex: string,
    @Body() dto: Omit<UpdateTaskStatusDto, 'taskIndex'>,
  ): Promise<OnboardingTrackerDto> {
    return this.onboardingService.updateTaskStatus(onboardingId, {
      ...dto,
      taskIndex: parseInt(taskIndex, 10),
    });
  }

  /**
   * POST /onboarding/:onboardingId/tasks/:taskIndex/complete
   * 
   * Mark a task as complete.
   * 
   * @param onboardingId - The onboarding ID
   * @param taskIndex - The task index
   * @param dto - Completion data
   * @returns OnboardingTrackerDto - Updated tracker
   */
  @Post(':onboardingId/tasks/:taskIndex/complete')
  async completeTask(
    @Param('onboardingId') onboardingId: string,
    @Param('taskIndex') taskIndex: string,
    @Body() dto: Omit<CompleteTaskDto, 'taskIndex'>,
  ): Promise<OnboardingTrackerDto> {
    return this.onboardingService.completeTask(onboardingId, {
      ...dto,
      taskIndex: parseInt(taskIndex, 10),
    });
  }

  // ============================================================================
  // ONB-005: REMINDERS AND NOTIFICATIONS ENDPOINTS
  // As a New Hire, I want to receive reminders and notifications
  // BR 12: Send reminders and track delivery status
  // ============================================================================

  /**
   * POST /onboarding/:onboardingId/tasks/:taskIndex/remind
   * 
   * Send a reminder for a specific task.
   * 
   * @param onboardingId - The onboarding ID
   * @param taskIndex - The task index
   * @returns Result of reminder send
   */
  @Post(':onboardingId/tasks/:taskIndex/remind')
  async sendTaskReminder(
    @Param('onboardingId') onboardingId: string,
    @Param('taskIndex') taskIndex: string,
  ): Promise<{ success: boolean; message: string }> {
    return this.onboardingService.sendTaskReminder(
      onboardingId,
      parseInt(taskIndex, 10),
    );
  }

  /**
   * GET /onboarding/:onboardingId/overdue-tasks
   * 
   * Get all overdue tasks for an onboarding.
   * 
   * @param onboardingId - The onboarding ID
   * @returns OnboardingTaskDto[] - Overdue tasks
   */
  @Get(':onboardingId/overdue-tasks')
  async getOverdueTasks(
    @Param('onboardingId') onboardingId: string,
  ): Promise<OnboardingTaskDto[]> {
    return this.onboardingService.getOverdueTasks(onboardingId);
  }

  /**
   * POST /onboarding/reminders/send-bulk
   * 
   * Send reminders for all overdue tasks across all onboardings.
   * Typically called by a scheduled job.
   * 
   * @returns Bulk reminder results
   */
  @Post('reminders/send-bulk')
  async sendBulkOverdueReminders(): Promise<{
    totalSent: number;
    onboardingsProcessed: number;
  }> {
    return this.onboardingService.sendBulkOverdueReminders();
  }

  // ============================================================================
  // ONB-007: COMPLIANCE DOCUMENT ENDPOINTS
  // As a New Hire, I want to upload documents for compliance
  // BR 7: Documents must be collected and verified before first working day
  // ============================================================================

  /**
   * POST /onboarding/documents/upload
   * 
   * Upload a compliance document.
   * 
   * @param dto - Upload data
   * @returns DocumentRecordDto - Uploaded document record
   */
  @Post('documents/upload')
  async uploadComplianceDocument(
    @Body() dto: UploadDocumentDto,
  ): Promise<DocumentRecordDto> {
    return this.onboardingService.uploadComplianceDocument(dto);
  }

  /**
   * POST /onboarding/documents/:documentId/verify
   * 
   * Verify a document (HR action).
   * 
   * @param documentId - The document ID
   * @param dto - Verification data
   * @returns DocumentRecordDto - Updated document
   */
  @Post('documents/:documentId/verify')
  async verifyDocument(
    @Param('documentId') documentId: string,
    @Body() dto: Omit<VerifyDocumentDto, 'documentId'>,
  ): Promise<DocumentRecordDto> {
    return this.onboardingService.verifyDocument({
      ...dto,
      documentId,
    });
  }

  /**
   * GET /onboarding/compliance/:personId
   * 
   * Get compliance status for a person.
   * Shows which required documents are uploaded and verified.
   * 
   * @param personId - The person ID (candidate or employee)
   * @param onboardingId - Optional onboarding ID
   * @returns ComplianceStatusDto - Compliance status
   */
  @Get('compliance/:personId')
  async getComplianceStatus(
    @Param('personId') personId: string,
    @Query('onboardingId') onboardingId?: string,
  ): Promise<ComplianceStatusDto> {
    return this.onboardingService.getComplianceStatus(personId, onboardingId);
  }

  /**
   * GET /onboarding/documents/person/:personId
   * 
   * Get all documents for a person.
   * 
   * @param personId - The person ID
   * @returns DocumentRecordDto[] - All documents
   */
  @Get('documents/person/:personId')
  async getDocumentsForPerson(
    @Param('personId') personId: string,
  ): Promise<DocumentRecordDto[]> {
    return this.onboardingService.getDocumentsForPerson(personId);
  }

  // ============================================================================
  // UNNAMED STORY: CANDIDATE UPLOADS SIGNED CONTRACT/FORMS
  // As a Candidate, I want to upload signed contract and forms
  // ============================================================================

  /**
   * POST /onboarding/contracts/:contractId/upload-signed
   * 
   * Upload a signed contract.
   * Updates the contract with employee signature.
   * 
   * @param contractId - The contract ID
   * @param dto - Upload data
   * @returns SignedContractUploadResultDto - Upload result
   */
  @Post('contracts/:contractId/upload-signed')
  async uploadSignedContract(
    @Param('contractId') contractId: string,
    @Body() dto: Omit<UploadSignedContractDto, 'contractId'>,
  ): Promise<SignedContractUploadResultDto> {
    return this.onboardingService.uploadSignedContract({
      ...dto,
      contractId,
    });
  }

  /**
   * POST /onboarding/:onboardingId/forms/upload
   * 
   * Upload an onboarding form.
   * Can optionally link to a specific task.
   * 
   * @param onboardingId - The onboarding ID
   * @param dto - Form upload data
   * @returns FormUploadResultDto - Upload result
   */
  @Post(':onboardingId/forms/upload')
  async uploadOnboardingForm(
    @Param('onboardingId') onboardingId: string,
    @Body() dto: Omit<UploadOnboardingFormDto, 'onboardingId'>,
  ): Promise<FormUploadResultDto> {
    return this.onboardingService.uploadOnboardingForm({
      ...dto,
      onboardingId,
    });
  }
}
