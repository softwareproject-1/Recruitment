/**
 * DTOs for REC-018: E-Signed Offer Letters
 * 
 * User Story: As a HR Employee/HR Manager, I want to generate, send and collect
 *             electronically signed offer letters, so candidates can accept
 *             offers quickly and legally.
 * 
 * Business Requirements:
 * - BR 26(a): Issue customizable/editable offer letter with compensation/benefits
 * - BR 26(d): Communication logs must be stored
 * - BR 37: E-signature support
 */

// ============================================================================
// OFFER LETTER GENERATION DTOs
// ============================================================================

/**
 * DTO for generating an offer letter
 */
export class GenerateOfferLetterDto {
  /**
   * The offer ID to generate letter for
   */
  offerId: string;

  /**
   * Optional custom template content (if not provided, uses default)
   */
  customContent?: string;

  /**
   * Whether to include detailed compensation breakdown
   */
  includeCompensationDetails?: boolean;

  /**
   * Whether to include benefits list
   */
  includeBenefits?: boolean;

  /**
   * Additional custom fields to include
   */
  customFields?: Record<string, string>;

  /**
   * HR employee generating the letter
   */
  generatedBy?: string;
}

/**
 * DTO representing a generated offer letter
 */
export class OfferLetterDto {
  /**
   * The offer ID
   */
  offerId: string;

  /**
   * Generated offer letter content (HTML/Text)
   */
  content: string;

  /**
   * Document ID if stored
   */
  documentId?: string;

  /**
   * File path/URL to the generated PDF
   */
  pdfPath?: string;

  /**
   * When the letter was generated
   */
  generatedAt: Date;

  /**
   * HR employee who generated it
   */
  generatedBy?: string;
}

// ============================================================================
// SEND OFFER DTOs
// ============================================================================

/**
 * DTO for sending offer letter for signature
 */
export class SendOfferForSignatureDto {
  /**
   * The offer ID
   */
  offerId: string;

  /**
   * Candidate's email to send the offer to
   */
  candidateEmail: string;

  /**
   * Optional personal message to include
   */
  personalMessage?: string;

  /**
   * Deadline for signing (defaults to offer deadline)
   */
  signatureDeadline?: Date;
}

/**
 * DTO representing the result of sending an offer
 */
export class SendOfferResultDto {
  /**
   * Whether the send was successful
   */
  success: boolean;

  /**
   * The offer ID
   */
  offerId: string;

  /**
   * Candidate email
   */
  sentTo: string;

  /**
   * When it was sent
   */
  sentAt: Date;

  /**
   * Communication log ID (stored as Document)
   */
  communicationLogId: string;

  /**
   * Message if any
   */
  message: string;
}

// ============================================================================
// SIGNATURE DTOs
// ============================================================================

/**
 * DTO for submitting a signature
 */
export class SubmitSignatureDto {
  /**
   * The signer's ID (candidate, HR, or manager)
   */
  signerId: string;

  /**
   * Role of the signer
   */
  signerRole: 'candidate' | 'hr' | 'manager';

  /**
   * Signature data (base64 encoded image or URL path)
   */
  signatureData: string;

  /**
   * IP address of the signer (for legal records)
   */
  ipAddress?: string;

  /**
   * User agent of the signer (for legal records)
   */
  userAgent?: string;
}

/**
 * DTO representing a signature record
 */
export class SignatureRecordDto {
  /**
   * Signer ID
   */
  signerId: string;

  /**
   * Signer role
   */
  signerRole: 'candidate' | 'hr' | 'manager';

  /**
   * When signed
   */
  signedAt: Date;

  /**
   * Signature document ID
   */
  signatureDocumentId: string;

  /**
   * IP address
   */
  ipAddress?: string;
}

// ============================================================================
// SIGNATURE STATUS DTOs
// ============================================================================

/**
 * DTO for communication log entry (BR 26(d))
 */
export class CommunicationLogEntryDto {
  /**
   * Timestamp
   */
  timestamp: Date;

  /**
   * Type of communication
   */
  type: 'OFFER_GENERATED' | 'OFFER_SENT' | 'SIGNATURE_RECEIVED' | 'OFFER_VIEWED' | 'REMINDER_SENT';

  /**
   * Description
   */
  description: string;

  /**
   * Actor ID (who performed the action)
   */
  actorId?: string;

  /**
   * Additional details
   */
  details?: Record<string, any>;
}

/**
 * DTO representing the complete signature status of an offer
 */
export class OfferSignatureStatusDto {
  /**
   * The offer ID
   */
  offerId: string;

  /**
   * Offer letter document ID
   */
  offerLetterDocumentId?: string;

  /**
   * Whether offer letter is generated
   */
  isLetterGenerated: boolean;

  /**
   * Whether offer was sent to candidate
   */
  isSentToCandidate: boolean;

  /**
   * Sent at timestamp
   */
  sentAt?: Date;

  /**
   * Candidate signature status
   */
  candidateSignature?: SignatureRecordDto;

  /**
   * HR signature status
   */
  hrSignature?: SignatureRecordDto;

  /**
   * Manager signature status
   */
  managerSignature?: SignatureRecordDto;

  /**
   * Whether all required signatures are complete
   */
  isFullySigned: boolean;

  /**
   * Signed offer document ID (final signed version)
   */
  signedOfferDocumentId?: string;

  /**
   * Communication log entries
   */
  communicationLog: CommunicationLogEntryDto[];
}
