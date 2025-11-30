/**
 * OnboardingService
 * 
 * Handles all onboarding-related business logic including:
 * - REC-029: Pre-boarding task triggering after offer acceptance
 * - ONB-001: Onboarding checklist template management
 * - ONB-002: Contract access and employee profile creation
 * - ONB-004: New hire onboarding tracker
 * - ONB-005: Reminders and notifications
 * - ONB-007: Compliance document management
 * - Unnamed: Candidate uploads signed contract/forms
 */

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

// Models
import { Onboarding, OnboardingDocument } from '../models/onboarding.schema';
import { Contract, ContractDocument } from '../models/contract.schema';
import { Offer, OfferDocument } from '../models/offer.schema';
import { Document as RecruitmentDocument, DocumentDocument } from '../models/document.schema';
import { Application, ApplicationDocument } from '../models/application.schema';

// Enums
import { OnboardingTaskStatus } from '../enums/onboarding-task-status.enum';
import { OfferResponseStatus } from '../enums/offer-response-status.enum';
import { DocumentType } from '../enums/document-type.enum';

// Services
import { NotificationService } from './notification.service';
import { EmployeeProfileService } from '../../employee-profile/employee-profile.service';

// DTOs
import {
  TriggerPreboardingDto,
  PreboardingStatusDto,
  CreateChecklistTemplateDto,
  ChecklistTemplateDto,
  ChecklistTaskTemplateDto,
  SignedContractDetailsDto,
  CreateEmployeeFromContractDto,
  EmployeeProfileCreatedDto,
  OnboardingTrackerDto,
  OnboardingTaskDto,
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
} from '../dto/onboarding.dto';

@Injectable()
export class OnboardingService {
  // Prefixes for storing special data in Document.filePath (workaround for schema constraints)
  private readonly TEMPLATE_PREFIX = 'checklist-template://';
  private readonly COMMUNICATION_LOG_PREFIX = 'comm-log://';
  private readonly VERIFICATION_PREFIX = 'verification://';

  constructor(
    @InjectModel(Onboarding.name)
    private readonly onboardingModel: Model<OnboardingDocument>,
    
    @InjectModel(Contract.name)
    private readonly contractModel: Model<ContractDocument>,
    
    @InjectModel(Offer.name)
    private readonly offerModel: Model<OfferDocument>,
    
    @InjectModel(RecruitmentDocument.name)
    private readonly documentModel: Model<DocumentDocument>,
    
    @InjectModel(Application.name)
    private readonly applicationModel: Model<ApplicationDocument>,
    
    private readonly notificationService: NotificationService,
    private readonly employeeProfileService: EmployeeProfileService,
  ) {}

  // ============================================================================
  // REC-029: PRE-BOARDING TASK TRIGGERING
  // As a HR Employee, I want to trigger pre-boarding tasks after offer acceptance
  // and before the start date, so new hire readiness is improved.
  // BR 26(c): Once candidate acceptance is received, trigger onboarding
  // ============================================================================

  /**
   * Trigger pre-boarding process after offer acceptance
   * Creates Contract and Onboarding records
   */
  async triggerPreboarding(dto: TriggerPreboardingDto): Promise<PreboardingStatusDto> {
    // Get the offer
    const offer = await this.offerModel.findById(dto.offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${dto.offerId} not found`);
    }

    // Verify offer was accepted
    if (offer.applicantResponse !== OfferResponseStatus.ACCEPTED) {
      throw new BadRequestException('Cannot trigger pre-boarding for an offer that was not accepted');
    }

    // Check if contract already exists
    let contract = await this.contractModel.findOne({ offerId: offer._id }).exec();
    
    if (!contract) {
      // Create contract from offer
      contract = await this.contractModel.create({
        offerId: offer._id,
        acceptanceDate: new Date(),
        grossSalary: offer.grossSalary,
        signingBonus: offer.signingBonus,
        role: offer.role,
        benefits: offer.benefits,
      });
    }

    // Check if onboarding already exists
    let onboarding = await this.onboardingModel.findOne({ 
      employeeId: offer.candidateId 
    }).exec();

    if (!onboarding) {
      // Get or create default tasks
      const template = await this.getDefaultTemplate(dto.departmentId, dto.positionId);
      const startDate = dto.expectedStartDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      
      const tasks = template ? this.applyTemplateToTasks(template, startDate) : this.getDefaultPreboardingTasks(startDate);

      onboarding = await this.onboardingModel.create({
        employeeId: offer.candidateId,
        contractId: contract._id,
        tasks,
        completed: false,
      });

      // Send notification
      await this.notificationService.sendOnboardingStartedNotification(
        offer.candidateId.toString(),
        'New Hire', // Would get actual name from candidate in real implementation
        startDate,
      );
    }

    return this.mapToPreboardingStatus(offer, contract, onboarding, dto.expectedStartDate);
  }

  /**
   * Get pre-boarding status for an offer
   */
  async getPreboardingStatus(offerId: string): Promise<PreboardingStatusDto> {
    const offer = await this.offerModel.findById(offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer with ID ${offerId} not found`);
    }

    const contract = await this.contractModel.findOne({ offerId: offer._id }).exec();
    const onboarding = contract 
      ? await this.onboardingModel.findOne({ contractId: contract._id }).exec()
      : null;

    return this.mapToPreboardingStatus(offer, contract, onboarding);
  }

  // ============================================================================
  // ONB-001: CHECKLIST TEMPLATE MANAGEMENT
  // As an HR Manager, I want to create onboarding task checklists, so that
  // new hires complete all required steps.
  // ============================================================================

  /**
   * Create a new checklist template
   * Templates are stored as Documents with special prefix
   */
  async createChecklistTemplate(dto: CreateChecklistTemplateDto): Promise<ChecklistTemplateDto> {
    const templateData = {
      name: dto.name,
      departmentId: dto.departmentId,
      positionId: dto.positionId,
      isDefault: dto.isDefault || false,
      tasks: dto.tasks,
      createdAt: new Date().toISOString(),
    };

    // Store template as Document with special prefix
    const doc = await this.documentModel.create({
      ownerId: new Types.ObjectId(), // System owner
      type: DocumentType.CERTIFICATE, // Using existing type as carrier
      filePath: this.TEMPLATE_PREFIX + JSON.stringify(templateData),
      uploadedAt: new Date(),
    });

    return {
      templateId: (doc._id as Types.ObjectId).toString(),
      name: dto.name,
      departmentId: dto.departmentId,
      positionId: dto.positionId,
      isDefault: dto.isDefault || false,
      tasks: dto.tasks,
      createdAt: doc.uploadedAt,
    };
  }

  /**
   * Get all checklist templates
   */
  async getChecklistTemplates(): Promise<ChecklistTemplateDto[]> {
    const docs = await this.documentModel.find({
      filePath: { $regex: `^${this.TEMPLATE_PREFIX}` },
    }).exec();

    return docs.map((doc) => {
      const data = JSON.parse(doc.filePath.replace(this.TEMPLATE_PREFIX, ''));
      return {
        templateId: (doc._id as Types.ObjectId).toString(),
        name: data.name,
        departmentId: data.departmentId,
        positionId: data.positionId,
        isDefault: data.isDefault,
        tasks: data.tasks,
        createdAt: new Date(data.createdAt),
      };
    });
  }

  /**
   * Get a specific template by ID
   */
  async getChecklistTemplateById(templateId: string): Promise<ChecklistTemplateDto | null> {
    const doc = await this.documentModel.findById(templateId).exec();
    if (!doc || !doc.filePath.startsWith(this.TEMPLATE_PREFIX)) {
      return null;
    }

    const data = JSON.parse(doc.filePath.replace(this.TEMPLATE_PREFIX, ''));
    return {
      templateId: (doc._id as Types.ObjectId).toString(),
      name: data.name,
      departmentId: data.departmentId,
      positionId: data.positionId,
      isDefault: data.isDefault,
      tasks: data.tasks,
      createdAt: new Date(data.createdAt),
    };
  }

  /**
   * Apply template to an existing onboarding
   */
  async applyTemplateToOnboarding(
    onboardingId: string, 
    templateId: string,
    startDate: Date,
  ): Promise<OnboardingTrackerDto> {
    const template = await this.getChecklistTemplateById(templateId);
    if (!template) {
      throw new NotFoundException(`Template with ID ${templateId} not found`);
    }

    const onboarding = await this.onboardingModel.findById(onboardingId).exec();
    if (!onboarding) {
      throw new NotFoundException(`Onboarding with ID ${onboardingId} not found`);
    }

    // Apply template tasks
    const newTasks = this.applyTemplateToTasks(template, startDate);
    onboarding.tasks = [...onboarding.tasks, ...newTasks];
    await onboarding.save();

    return this.mapToOnboardingTracker(onboarding);
  }

  // ============================================================================
  // ONB-002: CONTRACT ACCESS & EMPLOYEE PROFILE CREATION
  // As an HR Manager, I want to access signed contract details to create
  // an employee profile.
  // ============================================================================

  /**
   * Get signed contract details
   */
  async getSignedContractDetails(contractId: string): Promise<SignedContractDetailsDto> {
    const contract = await this.contractModel.findById(contractId).exec();
    if (!contract) {
      throw new NotFoundException(`Contract with ID ${contractId} not found`);
    }

    const offer = await this.offerModel.findById(contract.offerId).exec();
    if (!offer) {
      throw new NotFoundException(`Offer for contract ${contractId} not found`);
    }

    const isFullySigned = !!(contract.employeeSignedAt && contract.employerSignedAt);

    return {
      contractId: (contract._id as Types.ObjectId).toString(),
      offerId: contract.offerId.toString(),
      candidateId: offer.candidateId.toString(),
      role: contract.role,
      grossSalary: contract.grossSalary,
      signingBonus: contract.signingBonus,
      benefits: contract.benefits as string[],
      acceptanceDate: contract.acceptanceDate,
      employeeSignedAt: contract.employeeSignedAt,
      employerSignedAt: contract.employerSignedAt,
      documentId: contract.documentId?.toString(),
      isFullySigned,
    };
  }

  /**
   * Create employee profile from signed contract
   * Note: This is a stub that logs the action. Actual employee creation 
   * would be done by EmployeeProfileService when it has the create method.
   */
  async createEmployeeProfileFromContract(
    dto: CreateEmployeeFromContractDto,
  ): Promise<EmployeeProfileCreatedDto> {
    const contractDetails = await this.getSignedContractDetails(dto.contractId);

    // Verify contract is signed
    if (!contractDetails.isFullySigned) {
      throw new BadRequestException('Cannot create employee profile: Contract is not fully signed');
    }

    // In a real implementation, we would call:
    // const profile = await this.employeeProfileService.createFromContract(dto);
    // For now, we log and return a stub response
    
    console.log('========================================');
    console.log('📋 EMPLOYEE PROFILE CREATION (Stub)');
    console.log('========================================');
    console.log(`Contract ID: ${dto.contractId}`);
    console.log(`Candidate ID: ${contractDetails.candidateId}`);
    console.log(`Employee Number: ${dto.employeeNumber}`);
    console.log(`Work Email: ${dto.workEmail}`);
    console.log(`Start Date: ${dto.startDate}`);
    console.log(`Role: ${contractDetails.role}`);
    console.log(`Salary: ${contractDetails.grossSalary}`);
    console.log('========================================');

    // Return stub result - in production, this would return actual profile ID
    return {
      success: true,
      employeeProfileId: `EP-${Date.now()}`, // Stub ID
      employeeNumber: dto.employeeNumber,
      candidateId: contractDetails.candidateId,
      contractId: dto.contractId,
      message: 'Employee profile creation initiated. Awaiting EmployeeProfileService implementation.',
    };
  }

  // ============================================================================
  // ONB-004: NEW HIRE TRACKER VIEW
  // As a New Hire, I want to view my onboarding steps in a tracker, so that
  // I know what to complete next.
  // ============================================================================

  /**
   * Get onboarding tracker for an employee/candidate
   */
  async getOnboardingTracker(employeeId: string): Promise<OnboardingTrackerDto | null> {
    const onboarding = await this.onboardingModel.findOne({
      employeeId: new Types.ObjectId(employeeId),
    }).exec();

    if (!onboarding) {
      return null;
    }

    return this.mapToOnboardingTracker(onboarding);
  }

  /**
   * Get onboarding tracker by onboarding ID
   */
  async getOnboardingTrackerById(onboardingId: string): Promise<OnboardingTrackerDto> {
    const onboarding = await this.onboardingModel.findById(onboardingId).exec();
    if (!onboarding) {
      throw new NotFoundException(`Onboarding with ID ${onboardingId} not found`);
    }

    return this.mapToOnboardingTracker(onboarding);
  }

  /**
   * Update a task's status
   */
  async updateTaskStatus(
    onboardingId: string,
    dto: UpdateTaskStatusDto,
  ): Promise<OnboardingTrackerDto> {
    const onboarding = await this.onboardingModel.findById(onboardingId).exec();
    if (!onboarding) {
      throw new NotFoundException(`Onboarding with ID ${onboardingId} not found`);
    }

    if (dto.taskIndex < 0 || dto.taskIndex >= onboarding.tasks.length) {
      throw new BadRequestException(`Invalid task index: ${dto.taskIndex}`);
    }

    onboarding.tasks[dto.taskIndex].status = dto.status;
    
    if (dto.notes) {
      onboarding.tasks[dto.taskIndex].notes = dto.notes;
    }
    
    if (dto.documentId) {
      onboarding.tasks[dto.taskIndex].documentId = new Types.ObjectId(dto.documentId);
    }

    if (dto.status === OnboardingTaskStatus.COMPLETED) {
      onboarding.tasks[dto.taskIndex].completedAt = new Date();
    }

    // Check if all tasks are complete
    const allComplete = onboarding.tasks.every(
      (t) => t.status === OnboardingTaskStatus.COMPLETED,
    );

    if (allComplete) {
      onboarding.completed = true;
      onboarding.completedAt = new Date();
    }

    await onboarding.save();
    return this.mapToOnboardingTracker(onboarding);
  }

  /**
   * Mark a task as complete
   */
  async completeTask(
    onboardingId: string,
    dto: CompleteTaskDto,
  ): Promise<OnboardingTrackerDto> {
    return this.updateTaskStatus(onboardingId, {
      taskIndex: dto.taskIndex,
      status: OnboardingTaskStatus.COMPLETED,
      notes: dto.notes,
      documentId: dto.documentId,
    });
  }

  /**
   * Get all onboardings (for HR dashboard)
   */
  async getAllOnboardings(): Promise<OnboardingTrackerDto[]> {
    const onboardings = await this.onboardingModel.find().exec();
    return onboardings.map((o) => this.mapToOnboardingTracker(o));
  }

  // ============================================================================
  // ONB-005: REMINDERS AND NOTIFICATIONS
  // As a New Hire, I want to receive reminders and notifications, so that
  // I don't miss important onboarding tasks.
  // BR 12: Send reminders and task assignments, track delivery and status
  // ============================================================================

  /**
   * Send reminder for a specific task
   */
  async sendTaskReminder(
    onboardingId: string,
    taskIndex: number,
  ): Promise<{ success: boolean; message: string }> {
    const onboarding = await this.onboardingModel.findById(onboardingId).exec();
    if (!onboarding) {
      throw new NotFoundException(`Onboarding with ID ${onboardingId} not found`);
    }

    if (taskIndex < 0 || taskIndex >= onboarding.tasks.length) {
      throw new BadRequestException(`Invalid task index: ${taskIndex}`);
    }

    const task = onboarding.tasks[taskIndex];
    
    if (task.status === OnboardingTaskStatus.COMPLETED) {
      return { success: false, message: 'Task is already completed' };
    }

    const isOverdue = task.deadline && new Date(task.deadline) < new Date();

    await this.notificationService.sendTaskReminder(
      onboarding.employeeId.toString(),
      task.name,
      task.deadline || new Date(),
      isOverdue,
    );

    // Log reminder in communication log
    await this.logCommunication(onboardingId, 'REMINDER_SENT', `Reminder sent for task: ${task.name}`);

    return { success: true, message: `Reminder sent for task: ${task.name}` };
  }

  /**
   * Get overdue tasks for an onboarding
   */
  async getOverdueTasks(onboardingId: string): Promise<OnboardingTaskDto[]> {
    const tracker = await this.getOnboardingTrackerById(onboardingId);
    return tracker.overdueTasks;
  }

  /**
   * Send reminders for all overdue tasks across all onboardings
   */
  async sendBulkOverdueReminders(): Promise<{
    totalSent: number;
    onboardingsProcessed: number;
  }> {
    const onboardings = await this.onboardingModel.find({ completed: false }).exec();
    
    let totalSent = 0;
    
    for (const onboarding of onboardings) {
      for (let i = 0; i < onboarding.tasks.length; i++) {
        const task = onboarding.tasks[i];
        if (
          task.status !== OnboardingTaskStatus.COMPLETED &&
          task.deadline &&
          new Date(task.deadline) < new Date()
        ) {
          await this.notificationService.sendTaskReminder(
            onboarding.employeeId.toString(),
            task.name,
            task.deadline,
            true,
          );
          totalSent++;
        }
      }
    }

    return {
      totalSent,
      onboardingsProcessed: onboardings.length,
    };
  }

  // ============================================================================
  // ONB-007: COMPLIANCE DOCUMENT MANAGEMENT
  // As a New Hire, I want to upload documents (e.g., ID, contracts, certifications),
  // so that compliance is ensured.
  // BR 7: Documents must be collected and verified before first working day
  // ============================================================================

  /**
   * Upload a compliance document
   */
  async uploadComplianceDocument(dto: UploadDocumentDto): Promise<DocumentRecordDto> {
    // Determine document type based on input
    let docType: DocumentType;
    switch (dto.documentType.toLowerCase()) {
      case 'id':
        docType = DocumentType.ID;
        break;
      case 'certificate':
        docType = DocumentType.CERTIFICATE;
        break;
      case 'contract':
        docType = DocumentType.CONTRACT;
        break;
      case 'cv':
        docType = DocumentType.CV;
        break;
      default:
        docType = DocumentType.CERTIFICATE; // Default fallback
    }

    // Create metadata for verification tracking
    const metadata = {
      originalFilename: dto.originalFilename,
      description: dto.description,
      relatedEntityId: dto.relatedEntityId,
      relatedEntityType: dto.relatedEntityType,
      verificationStatus: 'PENDING',
      uploadedAt: new Date().toISOString(),
    };

    const doc = await this.documentModel.create({
      ownerId: new Types.ObjectId(dto.ownerId),
      type: docType,
      filePath: `${this.VERIFICATION_PREFIX}${JSON.stringify(metadata)}::${dto.filePath}`,
      uploadedAt: new Date(),
    });

    return {
      documentId: (doc._id as Types.ObjectId).toString(),
      ownerId: dto.ownerId,
      type: docType,
      filePath: dto.filePath,
      uploadedAt: doc.uploadedAt,
      verificationStatus: 'PENDING',
    };
  }

  /**
   * Verify a document
   */
  async verifyDocument(dto: VerifyDocumentDto): Promise<DocumentRecordDto> {
    const doc = await this.documentModel.findById(dto.documentId).exec();
    if (!doc) {
      throw new NotFoundException(`Document with ID ${dto.documentId} not found`);
    }

    // Parse existing metadata and update
    let filePath = doc.filePath;
    let actualPath = filePath;
    let metadata: any = {};

    if (filePath.startsWith(this.VERIFICATION_PREFIX)) {
      const parts = filePath.replace(this.VERIFICATION_PREFIX, '').split('::');
      metadata = JSON.parse(parts[0]);
      actualPath = parts[1];
    }

    metadata.verificationStatus = dto.decision;
    metadata.verifiedBy = dto.verifierId;
    metadata.verifiedAt = new Date().toISOString();
    if (dto.rejectionReason) {
      metadata.rejectionReason = dto.rejectionReason;
    }

    doc.filePath = `${this.VERIFICATION_PREFIX}${JSON.stringify(metadata)}::${actualPath}`;
    await doc.save();

    return {
      documentId: (doc._id as Types.ObjectId).toString(),
      ownerId: doc.ownerId.toString(),
      type: doc.type,
      filePath: actualPath,
      uploadedAt: doc.uploadedAt,
      verificationStatus: dto.decision,
      verifiedBy: dto.verifierId,
      verifiedAt: new Date(),
    };
  }

  /**
   * Get compliance status for a person
   */
  async getComplianceStatus(personId: string, onboardingId?: string): Promise<ComplianceStatusDto> {
    // Define required documents
    const requiredDocs = [
      { type: 'id', name: 'Government ID', required: true },
      { type: 'contract', name: 'Signed Contract', required: true },
      { type: 'certificate', name: 'Educational Certificates', required: false },
    ];

    // Get uploaded documents for this person
    const docs = await this.documentModel.find({
      ownerId: new Types.ObjectId(personId),
    }).exec();

    const docStatusList = requiredDocs.map((req) => {
      const uploadedDoc = docs.find((d) => d.type === req.type);
      let verified = false;
      
      if (uploadedDoc && uploadedDoc.filePath.startsWith(this.VERIFICATION_PREFIX)) {
        try {
          const metaPart = uploadedDoc.filePath.replace(this.VERIFICATION_PREFIX, '').split('::')[0];
          const meta = JSON.parse(metaPart);
          verified = meta.verificationStatus === 'VERIFIED';
        } catch {
          verified = false;
        }
      }

      return {
        type: req.type,
        name: req.name,
        required: req.required,
        uploaded: !!uploadedDoc,
        verified,
        documentId: uploadedDoc ? (uploadedDoc._id as Types.ObjectId).toString() : undefined,
      };
    });

    const requiredDocs_ = docStatusList.filter((d) => d.required);
    const missingCount = requiredDocs_.filter((d) => !d.uploaded).length;
    const pendingVerificationCount = docStatusList.filter(
      (d) => d.uploaded && !d.verified,
    ).length;
    const isCompliant = requiredDocs_.every((d) => d.uploaded && d.verified);

    return {
      personId,
      onboardingId,
      requiredDocuments: docStatusList,
      isCompliant,
      missingCount,
      pendingVerificationCount,
    };
  }

  /**
   * Get documents for a person
   */
  async getDocumentsForPerson(personId: string): Promise<DocumentRecordDto[]> {
    const docs = await this.documentModel.find({
      ownerId: new Types.ObjectId(personId),
    }).exec();

    return docs.map((doc) => this.mapToDocumentRecord(doc));
  }

  // ============================================================================
  // UNNAMED STORY: CANDIDATE UPLOADS SIGNED CONTRACT/FORMS
  // As a Candidate, I want to upload signed contract and candidate required
  // forms and templates to initiate the onboarding process.
  // ============================================================================

  /**
   * Upload signed contract
   */
  async uploadSignedContract(dto: UploadSignedContractDto): Promise<SignedContractUploadResultDto> {
    const contract = await this.contractModel.findById(dto.contractId).exec();
    if (!contract) {
      throw new NotFoundException(`Contract with ID ${dto.contractId} not found`);
    }

    // Create document record for signed contract
    const doc = await this.documentModel.create({
      ownerId: new Types.ObjectId(dto.candidateId),
      type: DocumentType.CONTRACT,
      filePath: dto.filePath,
      uploadedAt: new Date(),
    });

    // Update contract with document reference and signature
    contract.documentId = doc._id as Types.ObjectId;
    contract.employeeSignedAt = new Date();
    if (dto.employeeSignatureUrl) {
      contract.employeeSignatureUrl = dto.employeeSignatureUrl;
    }

    await contract.save();

    const isFullySigned = !!(contract.employeeSignedAt && contract.employerSignedAt);

    return {
      success: true,
      contractId: dto.contractId,
      documentId: (doc._id as Types.ObjectId).toString(),
      message: isFullySigned 
        ? 'Contract is now fully signed' 
        : 'Signed contract uploaded. Awaiting employer signature.',
      isFullySigned,
    };
  }

  /**
   * Upload onboarding form
   */
  async uploadOnboardingForm(dto: UploadOnboardingFormDto): Promise<FormUploadResultDto> {
    const onboarding = await this.onboardingModel.findById(dto.onboardingId).exec();
    if (!onboarding) {
      throw new NotFoundException(`Onboarding with ID ${dto.onboardingId} not found`);
    }

    // Create document for the form
    const doc = await this.documentModel.create({
      ownerId: onboarding.employeeId,
      type: DocumentType.CERTIFICATE, // Using certificate as generic form type
      filePath: `form://${dto.formType}::${dto.filePath}`,
      uploadedAt: new Date(),
    });

    let taskUpdated = false;

    // If taskIndex provided, link document to task
    if (dto.taskIndex !== undefined && dto.taskIndex < onboarding.tasks.length) {
      onboarding.tasks[dto.taskIndex].documentId = doc._id as Types.ObjectId;
      onboarding.tasks[dto.taskIndex].status = OnboardingTaskStatus.COMPLETED;
      onboarding.tasks[dto.taskIndex].completedAt = new Date();
      await onboarding.save();
      taskUpdated = true;
    }

    return {
      success: true,
      documentId: (doc._id as Types.ObjectId).toString(),
      onboardingId: dto.onboardingId,
      taskUpdated,
      message: taskUpdated 
        ? `Form uploaded and task marked complete` 
        : `Form uploaded successfully`,
    };
  }

  // ============================================================================
  // PRIVATE HELPER METHODS
  // ============================================================================

  /**
   * Get default template for department/position
   */
  private async getDefaultTemplate(
    departmentId?: string,
    positionId?: string,
  ): Promise<ChecklistTemplateDto | null> {
    const templates = await this.getChecklistTemplates();
    
    // Try to find position-specific template
    if (positionId) {
      const positionTemplate = templates.find((t) => t.positionId === positionId);
      if (positionTemplate) return positionTemplate;
    }

    // Try to find department-specific template
    if (departmentId) {
      const deptTemplate = templates.find((t) => t.departmentId === departmentId);
      if (deptTemplate) return deptTemplate;
    }

    // Return default template
    return templates.find((t) => t.isDefault) || null;
  }

  /**
   * Apply template tasks to create actual tasks with dates
   */
  private applyTemplateToTasks(template: ChecklistTemplateDto, startDate: Date): any[] {
    return template.tasks.map((t) => ({
      name: t.name,
      department: t.department,
      status: OnboardingTaskStatus.PENDING,
      deadline: new Date(startDate.getTime() + t.daysFromStart * 24 * 60 * 60 * 1000),
      notes: t.category ? `category:${t.category}` : undefined,
    }));
  }

  /**
   * Get default pre-boarding tasks when no template exists
   */
  private getDefaultPreboardingTasks(startDate: Date): any[] {
    return [
      {
        name: 'Sign employment contract',
        department: 'HR',
        status: OnboardingTaskStatus.PENDING,
        deadline: new Date(startDate.getTime() - 7 * 24 * 60 * 60 * 1000),
        notes: 'category:Documents',
      },
      {
        name: 'Submit ID and personal documents',
        department: 'HR',
        status: OnboardingTaskStatus.PENDING,
        deadline: new Date(startDate.getTime() - 5 * 24 * 60 * 60 * 1000),
        notes: 'category:Documents',
      },
      {
        name: 'Complete personal information form',
        department: 'HR',
        status: OnboardingTaskStatus.PENDING,
        deadline: new Date(startDate.getTime() - 3 * 24 * 60 * 60 * 1000),
        notes: 'category:Forms',
      },
      {
        name: 'IT equipment setup request',
        department: 'IT',
        status: OnboardingTaskStatus.PENDING,
        deadline: new Date(startDate.getTime()),
        notes: 'category:IT Setup',
      },
      {
        name: 'Complete compliance training',
        department: 'Compliance',
        status: OnboardingTaskStatus.PENDING,
        deadline: new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000),
        notes: 'category:Training',
      },
    ];
  }

  /**
   * Map onboarding to preboarding status DTO
   */
  private mapToPreboardingStatus(
    offer: OfferDocument,
    contract: ContractDocument | null,
    onboarding: OnboardingDocument | null,
    expectedStartDate?: Date,
  ): PreboardingStatusDto {
    let phase: PreboardingStatusDto['phase'] = 'NOT_STARTED';
    
    if (onboarding?.completed) {
      phase = 'COMPLETED';
    } else if (onboarding) {
      phase = 'ONBOARDING_STARTED';
    } else if (contract?.employeeSignedAt && contract?.employerSignedAt) {
      phase = 'CONTRACT_SIGNED';
    } else if (contract) {
      phase = 'CONTRACT_PENDING';
    }

    const tasks = onboarding 
      ? onboarding.tasks.map((t, i) => this.mapToTaskDto(t, i))
      : [];

    const startDate = expectedStartDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const daysUntilStart = Math.ceil(
      (startDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );

    return {
      offerId: (offer._id as Types.ObjectId).toString(),
      contractId: contract ? (contract._id as Types.ObjectId).toString() : undefined,
      onboardingId: onboarding ? (onboarding._id as Types.ObjectId).toString() : undefined,
      candidateId: offer.candidateId.toString(),
      phase,
      tasks,
      expectedStartDate: startDate,
      daysUntilStart,
    };
  }

  /**
   * Map onboarding document to tracker DTO
   */
  private mapToOnboardingTracker(onboarding: OnboardingDocument): OnboardingTrackerDto {
    const tasks = onboarding.tasks.map((t, i) => this.mapToTaskDto(t, i));
    
    const completed = tasks.filter((t) => t.status === OnboardingTaskStatus.COMPLETED).length;
    const inProgress = tasks.filter((t) => t.status === OnboardingTaskStatus.IN_PROGRESS).length;
    const pending = tasks.filter((t) => t.status === OnboardingTaskStatus.PENDING).length;
    const overdue = tasks.filter((t) => t.isOverdue).length;
    const percentComplete = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

    const overdueTasks = tasks.filter((t) => t.isOverdue);
    const pendingTasks = tasks.filter(
      (t) => t.status !== OnboardingTaskStatus.COMPLETED,
    );
    const nextTask = pendingTasks.sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    })[0];

    return {
      onboardingId: (onboarding._id as Types.ObjectId).toString(),
      employeeId: onboarding.employeeId.toString(),
      contractId: onboarding.contractId.toString(),
      completed: onboarding.completed,
      completedAt: onboarding.completedAt,
      createdAt: (onboarding as any).createdAt,
      tasks,
      progress: {
        total: tasks.length,
        completed,
        inProgress,
        pending,
        overdue,
        percentComplete,
      },
      nextTask,
      overdueTasks,
    };
  }

  /**
   * Map task to DTO
   */
  private mapToTaskDto(task: any, index: number): OnboardingTaskDto {
    const now = new Date();
    const deadline = task.deadline ? new Date(task.deadline) : null;
    const isOverdue = deadline 
      ? deadline < now && task.status !== OnboardingTaskStatus.COMPLETED 
      : false;
    const daysUntilDeadline = deadline 
      ? Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      : undefined;

    // Parse category from notes if available
    let category: string | undefined;
    if (task.notes && task.notes.startsWith('category:')) {
      category = task.notes.replace('category:', '');
    }

    return {
      taskIndex: index,
      name: task.name,
      department: task.department,
      category,
      status: task.status,
      deadline: task.deadline,
      completedAt: task.completedAt,
      documentId: task.documentId?.toString(),
      notes: task.notes,
      isOverdue,
      daysUntilDeadline,
    };
  }

  /**
   * Map document to record DTO
   */
  private mapToDocumentRecord(doc: DocumentDocument): DocumentRecordDto {
    let filePath = doc.filePath;
    let verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | undefined;
    let verifiedBy: string | undefined;
    let verifiedAt: Date | undefined;

    if (filePath.startsWith(this.VERIFICATION_PREFIX)) {
      try {
        const parts = filePath.replace(this.VERIFICATION_PREFIX, '').split('::');
        const meta = JSON.parse(parts[0]);
        filePath = parts[1];
        verificationStatus = meta.verificationStatus;
        verifiedBy = meta.verifiedBy;
        verifiedAt = meta.verifiedAt ? new Date(meta.verifiedAt) : undefined;
      } catch {
        // Ignore parse errors
      }
    }

    return {
      documentId: (doc._id as Types.ObjectId).toString(),
      ownerId: doc.ownerId.toString(),
      type: doc.type,
      filePath,
      uploadedAt: doc.uploadedAt,
      verificationStatus,
      verifiedBy,
      verifiedAt,
    };
  }

  /**
   * Log communication for audit trail
   */
  private async logCommunication(
    entityId: string,
    type: string,
    description: string,
  ): Promise<void> {
    const logEntry = {
      entityId,
      type,
      description,
      timestamp: new Date().toISOString(),
    };

    await this.documentModel.create({
      ownerId: new Types.ObjectId(),
      type: DocumentType.CERTIFICATE,
      filePath: `${this.COMMUNICATION_LOG_PREFIX}${JSON.stringify(logEntry)}`,
      uploadedAt: new Date(),
    });
  }
}
