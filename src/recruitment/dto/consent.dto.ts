/**
 * REC-028: Consent Management DTOs
 * 
 * As a Candidate, I want to give consent for personal-data processing and 
 * background checks, so the system remains compliant with privacy laws.
 * 
 * Business Requirements:
 * - BR 28: Storing the talent pool needs to be authorized by applicants in 
 *          the early stages of the recruitment process.
 * - NFR-33: All data handling must comply with GDPR and labor laws.
 */

/**
 * DTO for submitting consent (like PayPal checkbox)
 * Candidate must explicitly agree to data processing and background checks
 */
export class SubmitConsentDto {
  /**
   * Consent for personal data processing
   * "I confirm that I have read, consent and agree to the Privacy Policy"
   */
  dataProcessingConsent: boolean;

  /**
   * Consent for background checks
   * "I authorize background verification checks"
   */
  backgroundCheckConsent: boolean;

  /**
   * Optional: IP address of the candidate (for legal compliance)
   * Captured automatically by the system
   */
  ipAddress?: string;
}

/**
 * DTO for consent status response
 * Shows what consents have been given and when
 */
export class ConsentStatusDto {
  /**
   * The candidate ID who gave consent
   */
  candidateId: string;

  /**
   * The application ID this consent is associated with
   */
  applicationId: string;

  /**
   * Whether data processing consent was given
   */
  dataProcessingConsent: boolean;

  /**
   * Whether background check consent was given
   */
  backgroundCheckConsent: boolean;

  /**
   * Timestamp when consent was given
   */
  consentTimestamp: Date;

  /**
   * IP address from which consent was given (for GDPR compliance)
   */
  ipAddress: string;

  /**
   * Whether all required consents are complete
   */
  isComplete: boolean;
}

/**
 * Internal structure for storing consent data in Document.filePath
 * Since we can't modify schemas, we store consent metadata as JSON
 */
export interface ConsentMetadata {
  candidateId: string;
  applicationId: string;
  dataProcessingConsent: boolean;
  backgroundCheckConsent: boolean;
  ipAddress: string;
  userAgent?: string;
}
