/**
 * DTOs for Onboarding User Stories
 * 
 * REC-029: Trigger pre-boarding tasks after offer acceptance
 * ONB-001: Create onboarding task checklists
 * ONB-002: Access signed contract to create employee profile
 * ONB-004: New hire onboarding tracker view
 * ONB-005: Reminders and notifications
 * ONB-007: Upload compliance documents
 * Unnamed: Candidate uploads signed contract/forms
 */

import { OnboardingTaskStatus } from '../enums/onboarding-task-status.enum';

// ============================================================================
// REC-029: PRE-BOARDING DTOs
// ============================================================================

/**
 * DTO for triggering pre-boarding tasks
 */
export class TriggerPreboardingDto {
  /**
   * The offer ID that was accepted
   */
  offerId: string;

  /**
   * Expected start date for the new hire
   */
  expectedStartDate?: Date;

  /**
   * Department ID for department-specific tasks
   */
  departmentId?: string;

  /**
   * Position ID for position-specific tasks
   */
  positionId?: string;
}

/**
 * DTO representing pre-boarding status
 */
export class PreboardingStatusDto {
  /**
   * The offer ID
   */
  offerId: string;

  /**
   * Contract ID if created
   */
  contractId?: string;

  /**
   * Onboarding ID if created
   */
  onboardingId?: string;

  /**
   * Candidate ID
   */
  candidateId: string;

  /**
   * Pre-boarding phase
   */
  phase: 'NOT_STARTED' | 'CONTRACT_PENDING' | 'CONTRACT_SIGNED' | 'ONBOARDING_STARTED' | 'COMPLETED';

  /**
   * Pre-boarding tasks status
   */
  tasks: OnboardingTaskDto[];

  /**
   * Expected start date
   */
  expectedStartDate?: Date;

  /**
   * Days until start date
   */
  daysUntilStart?: number;
}

// ============================================================================
// ONB-001: CHECKLIST TEMPLATE DTOs
// ============================================================================

/**
 * Task definition for a checklist template
 */
export class ChecklistTaskTemplateDto {
  /**
   * Task name
   */
  name: string;

  /**
   * Department responsible
   */
  department: string;

  /**
   * Task category (for grouping)
   */
  category?: string;

  /**
   * Days from start date for deadline
   */
  daysFromStart: number;

  /**
   * Priority (1 = highest)
   */
  priority?: number;

  /**
   * Whether this task requires document upload
   */
  requiresDocument?: boolean;

  /**
   * Description/instructions
   */
  description?: string;
}

/**
 * DTO for creating a checklist template
 * Note: Templates are stored as Documents with special prefix
 */
export class CreateChecklistTemplateDto {
  /**
   * Template name
   */
  name: string;

  /**
   * Department this template is for (optional, for department-specific)
   */
  departmentId?: string;

  /**
   * Position this template is for (optional, for position-specific)
   */
  positionId?: string;

  /**
   * Whether this is the default template
   */
  isDefault?: boolean;

  /**
   * Tasks in this template
   */
  tasks: ChecklistTaskTemplateDto[];
}

/**
 * DTO representing a checklist template
 */
export class ChecklistTemplateDto {
  /**
   * Template ID (stored in Document)
   */
  templateId: string;

  /**
   * Template name
   */
  name: string;

  /**
   * Department ID if department-specific
   */
  departmentId?: string;

  /**
   * Position ID if position-specific
   */
  positionId?: string;

  /**
   * Whether default
   */
  isDefault: boolean;

  /**
   * Tasks in template
   */
  tasks: ChecklistTaskTemplateDto[];

  /**
   * When created
   */
  createdAt: Date;
}

// ============================================================================
// ONB-002: CONTRACT ACCESS & EMPLOYEE PROFILE CREATION DTOs
// ============================================================================

/**
 * DTO representing signed contract details
 */
export class SignedContractDetailsDto {
  /**
   * Contract ID
   */
  contractId: string;

  /**
   * Offer ID
   */
  offerId: string;

  /**
   * Candidate ID
   */
  candidateId: string;

  /**
   * Role/position
   */
  role: string;

  /**
   * Gross salary
   */
  grossSalary: number;

  /**
   * Signing bonus if any
   */
  signingBonus?: number;

  /**
   * Benefits
   */
  benefits?: string[];

  /**
   * Acceptance date
   */
  acceptanceDate?: Date;

  /**
   * Employee signed at
   */
  employeeSignedAt?: Date;

  /**
   * Employer signed at
   */
  employerSignedAt?: Date;

  /**
   * Contract document ID
   */
  documentId?: string;

  /**
   * Whether fully signed
   */
  isFullySigned: boolean;
}

/**
 * DTO for creating employee profile from contract
 */
export class CreateEmployeeFromContractDto {
  /**
   * Contract ID to use
   */
  contractId: string;

  /**
   * Employee number to assign
   */
  employeeNumber: string;

  /**
   * Work email to assign
   */
  workEmail?: string;

  /**
   * Start date (date of hire)
   */
  startDate: Date;

  /**
   * Department ID
   */
  departmentId?: string;

  /**
   * Position ID
   */
  positionId?: string;

  /**
   * Supervisor position ID
   */
  supervisorPositionId?: string;

  /**
   * Contract type
   */
  contractType?: 'FULL_TIME_CONTRACT' | 'PART_TIME_CONTRACT';

  /**
   * Work type
   */
  workType?: 'FULL_TIME' | 'PART_TIME';
}

/**
 * DTO for created employee profile result
 */
export class EmployeeProfileCreatedDto {
  /**
   * Whether successful
   */
  success: boolean;

  /**
   * New employee profile ID
   */
  employeeProfileId?: string;

  /**
   * Employee number
   */
  employeeNumber?: string;

  /**
   * Candidate ID that was converted
   */
  candidateId: string;

  /**
   * Contract ID used
   */
  contractId: string;

  /**
   * Message
   */
  message: string;
}

// ============================================================================
// ONB-004: NEW HIRE TRACKER DTOs
// ============================================================================

/**
 * DTO for a single onboarding task
 */
export class OnboardingTaskDto {
  /**
   * Task index in the array
   */
  taskIndex: number;

  /**
   * Task name
   */
  name: string;

  /**
   * Department responsible
   */
  department: string;

  /**
   * Category (parsed from notes if available)
   */
  category?: string;

  /**
   * Current status
   */
  status: OnboardingTaskStatus;

  /**
   * Deadline
   */
  deadline?: Date;

  /**
   * Completed at
   */
  completedAt?: Date;

  /**
   * Associated document ID
   */
  documentId?: string;

  /**
   * Notes
   */
  notes?: string;

  /**
   * Whether task is overdue
   */
  isOverdue: boolean;

  /**
   * Days until deadline (negative if overdue)
   */
  daysUntilDeadline?: number;
}

/**
 * DTO for onboarding tracker view
 */
export class OnboardingTrackerDto {
  /**
   * Onboarding ID
   */
  onboardingId: string;

  /**
   * Employee/Candidate ID
   */
  employeeId: string;

  /**
   * Contract ID
   */
  contractId: string;

  /**
   * Overall completion status
   */
  completed: boolean;

  /**
   * Completed at
   */
  completedAt?: Date;

  /**
   * When onboarding was created
   */
  createdAt: Date;

  /**
   * All tasks
   */
  tasks: OnboardingTaskDto[];

  /**
   * Progress summary
   */
  progress: {
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
    overdue: number;
    percentComplete: number;
  };

  /**
   * Next task to complete
   */
  nextTask?: OnboardingTaskDto;

  /**
   * Overdue tasks
   */
  overdueTasks: OnboardingTaskDto[];
}

/**
 * DTO for updating a task's status
 */
export class UpdateTaskStatusDto {
  /**
   * Task index
   */
  taskIndex: number;

  /**
   * New status
   */
  status: OnboardingTaskStatus;

  /**
   * Notes to add
   */
  notes?: string;

  /**
   * Document ID if completing with document
   */
  documentId?: string;
}

/**
 * DTO for marking task complete
 */
export class CompleteTaskDto {
  /**
   * Task index
   */
  taskIndex: number;

  /**
   * Document ID if required
   */
  documentId?: string;

  /**
   * Completion notes
   */
  notes?: string;
}

// ============================================================================
// ONB-007 & UNNAMED: DOCUMENT UPLOAD DTOs
// ============================================================================

/**
 * DTO for uploading a document
 */
export class UploadDocumentDto {
  /**
   * Owner ID (candidate or employee)
   */
  ownerId: string;

  /**
   * Document type - using existing enum values with workaround prefixes
   * 'cv' | 'contract' | 'id' | 'certificate' | 'resignation'
   */
  documentType: string;

  /**
   * File path or URL where document is stored
   */
  filePath: string;

  /**
   * Original filename
   */
  originalFilename?: string;

  /**
   * Description
   */
  description?: string;

  /**
   * Related entity (onboarding ID, contract ID, etc.)
   */
  relatedEntityId?: string;

  /**
   * Related entity type
   */
  relatedEntityType?: 'onboarding' | 'contract' | 'offer' | 'application';
}

/**
 * DTO representing an uploaded document
 */
export class DocumentRecordDto {
  /**
   * Document ID
   */
  documentId: string;

  /**
   * Owner ID
   */
  ownerId: string;

  /**
   * Document type
   */
  type: string;

  /**
   * File path
   */
  filePath: string;

  /**
   * Upload date
   */
  uploadedAt: Date;

  /**
   * Verification status (parsed from path metadata)
   */
  verificationStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED';

  /**
   * Verified by
   */
  verifiedBy?: string;

  /**
   * Verified at
   */
  verifiedAt?: Date;
}

/**
 * DTO for verifying a document
 */
export class VerifyDocumentDto {
  /**
   * Document ID
   */
  documentId: string;

  /**
   * Verification decision
   */
  decision: 'VERIFIED' | 'REJECTED';

  /**
   * Verifier ID
   */
  verifierId: string;

  /**
   * Rejection reason if rejected
   */
  rejectionReason?: string;
}

/**
 * DTO for compliance document status
 */
export class ComplianceStatusDto {
  /**
   * Employee/Candidate ID
   */
  personId: string;

  /**
   * Onboarding ID if applicable
   */
  onboardingId?: string;

  /**
   * List of required documents
   */
  requiredDocuments: {
    type: string;
    name: string;
    required: boolean;
    uploaded: boolean;
    verified: boolean;
    documentId?: string;
  }[];

  /**
   * Overall compliance status
   */
  isCompliant: boolean;

  /**
   * Missing documents count
   */
  missingCount: number;

  /**
   * Pending verification count
   */
  pendingVerificationCount: number;
}

/**
 * DTO for uploading signed contract (Unnamed Story)
 */
export class UploadSignedContractDto {
  /**
   * Contract ID
   */
  contractId: string;

  /**
   * Candidate ID
   */
  candidateId: string;

  /**
   * File path to the signed contract
   */
  filePath: string;

  /**
   * Employee signature URL/path
   */
  employeeSignatureUrl?: string;
}

/**
 * DTO for uploading onboarding form (Unnamed Story)
 */
export class UploadOnboardingFormDto {
  /**
   * Onboarding ID
   */
  onboardingId: string;

  /**
   * Form type/name
   */
  formType: string;

  /**
   * File path
   */
  filePath: string;

  /**
   * Task index this form is for (if applicable)
   */
  taskIndex?: number;
}

/**
 * Result DTO for signed contract upload
 */
export class SignedContractUploadResultDto {
  /**
   * Whether successful
   */
  success: boolean;

  /**
   * Contract ID
   */
  contractId: string;

  /**
   * Document ID created
   */
  documentId?: string;

  /**
   * Message
   */
  message: string;

  /**
   * Whether contract is now fully signed
   */
  isFullySigned: boolean;
}

/**
 * Result DTO for form upload
 */
export class FormUploadResultDto {
  /**
   * Whether successful
   */
  success: boolean;

  /**
   * Document ID created
   */
  documentId: string;

  /**
   * Onboarding ID
   */
  onboardingId: string;

  /**
   * Task updated if applicable
   */
  taskUpdated: boolean;

  /**
   * Message
   */
  message: string;
}
