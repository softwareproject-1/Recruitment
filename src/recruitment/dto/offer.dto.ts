/**
 * DTOs for REC-014: Offer Management
 * 
 * User Story: As an HR Manager, I want to manage job offers and approvals,
 *             so that candidates can be hired smoothly.
 * 
 * Business Requirements:
 * - BR 26(b): The system must support securing related parties' approval 
 *             before sending out the offer.
 * - BR 26(c): Once candidate acceptance is received, the next module 
 *             (Onboarding) should be triggered.
 * 
 * These DTOs handle:
 * 1. Creating new job offers
 * 2. Managing approval workflows
 * 3. Recording candidate responses
 * 4. Checking offer status
 */

import { OfferFinalStatus } from '../enums/offer-final-status.enum';
import { OfferResponseStatus } from '../enums/offer-response-status.enum';
import { ApprovalStatus } from '../enums/approval-status.enum';

// ============================================================================
// CREATE OFFER DTOs
// ============================================================================

/**
 * DTO for creating a new job offer
 * Contains all the offer details and initial approvers
 */
export class CreateOfferDto {
  /**
   * The application ID this offer is for
   * @example "507f1f77bcf86cd799439011"
   */
  applicationId: string;

  /**
   * The candidate ID receiving the offer
   * @example "507f1f77bcf86cd799439012"
   */
  candidateId: string;

  /**
   * The HR employee creating this offer
   * @example "507f1f77bcf86cd799439013"
   */
  hrEmployeeId?: string;

  /**
   * The job role/title being offered
   * @example "Senior Software Engineer"
   */
  role: string;

  /**
   * Gross annual salary
   * @example 85000
   */
  grossSalary: number;

  /**
   * One-time signing bonus (optional)
   * @example 5000
   */
  signingBonus?: number;

  /**
   * List of benefits included
   * @example ["Health Insurance", "401k Match", "Gym Membership"]
   */
  benefits?: string[];

  /**
   * Special conditions or terms
   * @example "Subject to background check clearance"
   */
  conditions?: string;

  /**
   * Insurance coverage details
   * @example "Full medical, dental, and vision coverage"
   */
  insurances?: string;

  /**
   * Full offer letter content
   * @example "Dear John, We are pleased to offer you..."
   */
  content?: string;

  /**
   * Deadline for candidate to respond
   * @example "2024-02-15"
   */
  deadline?: Date;

  /**
   * Initial list of approvers who must approve before offer is sent
   * BR 26(b): Securing related parties' approval
   * @example [{ employeeId: "...", role: "Hiring Manager" }]
   */
  approvers?: ApproverInputDto[];
}

/**
 * DTO for specifying an approver
 */
export class ApproverInputDto {
  /**
   * The employee ID of the approver
   * @example "507f1f77bcf86cd799439014"
   */
  employeeId: string;

  /**
   * The role of the approver in this approval chain
   * @example "Hiring Manager" | "Finance Manager" | "HR Director"
   */
  role: string;
}

// ============================================================================
// APPROVAL WORKFLOW DTOs
// ============================================================================

/**
 * DTO for submitting an approval decision
 * BR 26(b): Related parties approve/reject offers
 */
export class SubmitApprovalDto {
  /**
   * The employee ID of the approver making the decision
   * @example "507f1f77bcf86cd799439014"
   */
  approverId: string;

  /**
   * The approval decision: approved or rejected
   * @example "approved"
   */
  status: ApprovalStatus.APPROVED | ApprovalStatus.REJECTED;

  /**
   * Optional comment explaining the decision
   * @example "Salary within budget, approved for hiring"
   */
  comment?: string;
}

/**
 * DTO representing an approver's status in the approval chain
 */
export class ApproverStatusDto {
  /**
   * The employee ID of the approver
   */
  employeeId: string;

  /**
   * The role of the approver
   */
  role: string;

  /**
   * Current approval status
   */
  status: ApprovalStatus;

  /**
   * Date when action was taken (null if pending)
   */
  actionDate: Date | null;

  /**
   * Comment from the approver
   */
  comment: string | null;
}

// ============================================================================
// CANDIDATE RESPONSE DTOs
// ============================================================================

/**
 * DTO for recording candidate's response to the offer
 * BR 26(c): Recording candidate acceptance to trigger onboarding
 */
export class CandidateResponseDto {
  /**
   * The candidate's response to the offer
   * @example "accepted"
   */
  response: OfferResponseStatus.ACCEPTED | OfferResponseStatus.REJECTED;
}

// ============================================================================
// OFFER STATUS DTOs
// ============================================================================

/**
 * Complete offer status DTO
 * Provides full visibility into offer state and approval progress
 */
export class OfferStatusDto {
  /**
   * The offer ID
   */
  offerId: string;

  /**
   * The application this offer is for
   */
  applicationId: string;

  /**
   * The candidate receiving the offer
   */
  candidateId: string;

  /**
   * The job role offered
   */
  role: string;

  /**
   * Gross salary offered
   */
  grossSalary: number;

  /**
   * Signing bonus if any
   */
  signingBonus?: number;

  /**
   * Response deadline
   */
  deadline?: Date;

  /**
   * Current final status of the offer
   */
  finalStatus: OfferFinalStatus;

  /**
   * Candidate's response to the offer
   */
  applicantResponse: OfferResponseStatus;

  /**
   * List of approvers and their statuses
   */
  approvers: ApproverStatusDto[];

  /**
   * Whether all required approvals are complete
   * True only if ALL approvers have approved
   */
  allApproved: boolean;

  /**
   * Whether the offer has been rejected by any approver
   */
  hasRejection: boolean;

  /**
   * Count of pending approvals
   */
  pendingApprovals: number;

  /**
   * Whether the offer can be sent to the candidate
   * (all approved and not already sent/responded)
   */
  canSendToCandidate: boolean;

  /**
   * Whether onboarding has been triggered
   * (set to true when candidate accepts)
   */
  onboardingTriggered: boolean;

  /**
   * Signature timestamps if applicable
   */
  candidateSignedAt?: Date;
  hrSignedAt?: Date;
  managerSignedAt?: Date;
}

/**
 * Summary DTO for listing offers
 */
export class OfferSummaryDto {
  offerId: string;
  applicationId: string;
  candidateId: string;
  role: string;
  grossSalary: number;
  finalStatus: OfferFinalStatus;
  applicantResponse: OfferResponseStatus;
  allApproved: boolean;
  pendingApprovals: number;
  deadline?: Date;
  createdAt: Date;
}

/**
 * DTO for adding a new approver to an existing offer
 */
export class AddApproverDto {
  /**
   * The employee ID to add as approver
   */
  employeeId: string;

  /**
   * The approver's role in the approval chain
   */
  role: string;
}

/**
 * Response when onboarding is triggered
 * BR 26(c): Trigger onboarding module
 */
export class OnboardingTriggerResultDto {
  /**
   * Whether onboarding was successfully triggered
   */
  success: boolean;

  /**
   * The offer ID that triggered onboarding
   */
  offerId: string;

  /**
   * The candidate ID for whom onboarding is triggered
   */
  candidateId: string;

  /**
   * Message describing the result
   */
  message: string;

  /**
   * The onboarding record ID if created
   */
  onboardingId?: string;
}
