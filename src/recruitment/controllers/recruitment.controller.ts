import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { RecruitmentService } from '../services/recruitment.service';
import {
  RecruitmentDashboardDto,
  PositionAnalyticsDto,
  TimeToHireDto,
  SourceEffectivenessDto,
} from '../dto/analytics.dto';
import {
  SubmitConsentDto,
  ConsentStatusDto,
} from '../dto/consent.dto';
import {
  CreateOfferDto,
  SubmitApprovalDto,
  CandidateResponseDto,
  OfferStatusDto,
  OfferSummaryDto,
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
} from '../dto/esign.dto';

/**
 * RecruitmentController
 * 
 * Handles HTTP endpoints for recruitment operations including:
 * - REC-009: Recruitment Analytics endpoints
 * - REC-028: Consent Management endpoints
 * - REC-014: Offer Management endpoints
 * - REC-018: E-Signed Offer Letters endpoints
 * - REC-029: Pre-boarding Trigger endpoints
 */
@Controller('recruitment')
export class RecruitmentController {
  constructor(private readonly recruitmentService: RecruitmentService) {}

  // ============================================================================
  // REC-009: RECRUITMENT ANALYTICS ENDPOINTS
  // As an HR Manager, I want to monitor recruitment progress across all open 
  // positions, so that I stay informed.
  // ============================================================================

  /**
   * GET /recruitment/analytics/dashboard
   * 
   * Returns the complete recruitment analytics dashboard with:
   * - Summary counts (total positions, applications, hired, rejected)
   * - Pipeline breakdown by stage
   * - Per-position analytics
   * - Time-to-hire metrics
   * - Source effectiveness (referral vs direct)
   * 
   * @returns RecruitmentDashboardDto - Complete analytics data
   */
  @Get('analytics/dashboard')
  async getRecruitmentDashboard(): Promise<RecruitmentDashboardDto> {
    return this.recruitmentService.getRecruitmentDashboard();
  }

  /**
   * GET /recruitment/analytics/positions
   * 
   * Returns analytics for all job positions including:
   * - Application counts and status breakdown
   * - Pipeline stage distribution
   * - Progress percentage (hired vs openings)
   * 
   * @returns PositionAnalyticsDto[] - Array of position analytics
   */
  @Get('analytics/positions')
  async getPositionAnalytics(): Promise<PositionAnalyticsDto[]> {
    return this.recruitmentService.getPositionAnalytics();
  }

  /**
   * GET /recruitment/analytics/positions/:requisitionId
   * 
   * Returns analytics for a specific job position
   * 
   * @param requisitionId - The unique requisition ID of the position
   * @returns PositionAnalyticsDto | null - Position analytics or null if not found
   */
  @Get('analytics/positions/:requisitionId')
  async getPositionAnalyticsById(
    @Param('requisitionId') requisitionId: string,
  ): Promise<PositionAnalyticsDto | null> {
    return this.recruitmentService.getPositionAnalyticsById(requisitionId);
  }

  /**
   * GET /recruitment/analytics/time-to-hire
   * 
   * Returns time-to-hire metrics for all positions with hires.
   * Measures the average, min, and max days from application to hire.
   * 
   * BR 33: Time-to-hire report generation
   * 
   * @returns TimeToHireDto[] - Array of time-to-hire metrics per position
   */
  @Get('analytics/time-to-hire')
  async getTimeToHireMetrics(): Promise<TimeToHireDto[]> {
    return this.recruitmentService.getTimeToHireMetrics();
  }

  /**
   * GET /recruitment/analytics/source-effectiveness
   * 
   * Returns source effectiveness metrics comparing:
   * - Referral candidates (tagged via REC-030)
   * - Direct application candidates
   * 
   * Shows conversion rates (hired/total) for each source.
   * 
   * BR 33: Source effectiveness report generation
   * 
   * @returns SourceEffectivenessDto[] - Array of source effectiveness metrics
   */
  @Get('analytics/source-effectiveness')
  async getSourceEffectiveness(): Promise<SourceEffectivenessDto[]> {
    return this.recruitmentService.getSourceEffectiveness();
  }

  // ============================================================================
  // REC-028: CONSENT MANAGEMENT ENDPOINTS
  // As a Candidate, I want to give consent for personal-data processing and 
  // background checks, so the system remains compliant with privacy laws.
  //
  // BR 28: Storing the talent pool needs to be authorized by applicants in 
  //        the early stages of the recruitment process.
  // NFR-33: All data handling must comply with GDPR and labor laws.
  // ============================================================================

  /**
   * POST /recruitment/applications/:applicationId/consent
   * 
   * Submit consent for data processing and background checks.
   * This endpoint is called when a candidate checks the consent checkboxes
   * (similar to PayPal's "I confirm that I have read, consent and agree..." checkbox).
   * 
   * Both consents are REQUIRED for GDPR compliance:
   * - dataProcessingConsent: Agreement to process personal data
   * - backgroundCheckConsent: Authorization for background verification
   * 
   * @param applicationId - The application ID to record consent for
   * @param consentDto - The consent data containing both consent flags
   * @returns ConsentStatusDto - The recorded consent with timestamp
   */
  @Post('applications/:applicationId/consent')
  async submitConsent(
    @Param('applicationId') applicationId: string,
    @Body() consentDto: SubmitConsentDto,
  ): Promise<ConsentStatusDto> {
    return this.recruitmentService.submitConsent(applicationId, consentDto);
  }

  /**
   * GET /recruitment/applications/:applicationId/consent
   * 
   * Get the consent status for an application.
   * Used to check if a candidate has given all required consents.
   * 
   * Returns null if no consent has been recorded yet.
   * 
   * @param applicationId - The application ID to check consent for
   * @returns ConsentStatusDto | null - The consent status or null if not given
   */
  @Get('applications/:applicationId/consent')
  async getConsentStatus(
    @Param('applicationId') applicationId: string,
  ): Promise<ConsentStatusDto | null> {
    return this.recruitmentService.getConsentStatus(applicationId);
  }

  /**
   * GET /recruitment/applications/:applicationId/consent/check
   * 
   * Quick check if an application has complete consent.
   * Returns a simple boolean - useful for validation before processing.
   * 
   * @param applicationId - The application ID to check
   * @returns { hasConsent: boolean } - Whether all consents are complete
   */
  @Get('applications/:applicationId/consent/check')
  async hasCompleteConsent(
    @Param('applicationId') applicationId: string,
  ): Promise<{ hasConsent: boolean }> {
    const hasConsent = await this.recruitmentService.hasCompleteConsent(applicationId);
    return { hasConsent };
  }

  // ============================================================================
  // REC-014: OFFER MANAGEMENT ENDPOINTS
  // As an HR Manager, I want to manage job offers and approvals, so that 
  // candidates can be hired smoothly.
  //
  // BR 26(b): The system must support securing related parties' approval 
  //           before sending out the offer.
  // BR 26(c): Once candidate acceptance is received, the next module 
  //           (Onboarding) should be triggered.
  // ============================================================================

  /**
   * POST /recruitment/offers
   * 
   * Create a new job offer for a candidate.
   * 
   * The offer includes:
   * - Compensation details (salary, bonus, benefits)
   * - Initial list of approvers who must approve before sending
   * 
   * BR 26(b): Setting up the approval chain
   * 
   * @param createOfferDto - The offer details
   * @returns OfferStatusDto - The created offer with initial status
   */
  @Post('offers')
  async createOffer(
    @Body() createOfferDto: CreateOfferDto,
  ): Promise<OfferStatusDto> {
    return this.recruitmentService.createOffer(createOfferDto);
  }

  /**
   * GET /recruitment/offers
   * 
   * Get all job offers.
   * Returns a summary list sorted by creation date (newest first).
   * 
   * @returns OfferSummaryDto[] - Array of offer summaries
   */
  @Get('offers')
  async getAllOffers(): Promise<OfferSummaryDto[]> {
    return this.recruitmentService.getAllOffers();
  }

  /**
   * GET /recruitment/offers/:offerId
   * 
   * Get detailed information about a specific offer.
   * Includes full approval chain status and candidate response.
   * 
   * @param offerId - The offer ID
   * @returns OfferStatusDto - Complete offer status
   */
  @Get('offers/:offerId')
  async getOfferById(
    @Param('offerId') offerId: string,
  ): Promise<OfferStatusDto> {
    return this.recruitmentService.getOfferById(offerId);
  }

  /**
   * GET /recruitment/applications/:applicationId/offer
   * 
   * Get the offer associated with an application.
   * 
   * @param applicationId - The application ID
   * @returns OfferStatusDto | null - The offer or null if none exists
   */
  @Get('applications/:applicationId/offer')
  async getOfferByApplicationId(
    @Param('applicationId') applicationId: string,
  ): Promise<OfferStatusDto | null> {
    return this.recruitmentService.getOfferByApplicationId(applicationId);
  }

  /**
   * POST /recruitment/offers/:offerId/approvers
   * 
   * Add a new approver to an existing offer.
   * Can only be done while the offer is still pending.
   * 
   * BR 26(b): Managing the approval chain
   * 
   * @param offerId - The offer ID
   * @param addApproverDto - The approver to add
   * @returns OfferStatusDto - Updated offer status
   */
  @Post('offers/:offerId/approvers')
  async addApprover(
    @Param('offerId') offerId: string,
    @Body() addApproverDto: AddApproverDto,
  ): Promise<OfferStatusDto> {
    return this.recruitmentService.addApprover(offerId, addApproverDto);
  }

  /**
   * POST /recruitment/offers/:offerId/approval
   * 
   * Submit an approval decision for an offer.
   * The approver must be in the offer's approval chain.
   * 
   * If any approver rejects, the offer is rejected.
   * If all approvers approve, the offer is approved and can be sent to candidate.
   * 
   * BR 26(b): Related parties approve/reject offers
   * 
   * @param offerId - The offer ID
   * @param approvalDto - The approval decision
   * @returns OfferStatusDto - Updated offer status
   */
  @Post('offers/:offerId/approval')
  async submitApproval(
    @Param('offerId') offerId: string,
    @Body() approvalDto: SubmitApprovalDto,
  ): Promise<OfferStatusDto> {
    return this.recruitmentService.submitApproval(offerId, approvalDto);
  }

  /**
   * POST /recruitment/offers/:offerId/candidate-response
   * 
   * Record the candidate's response to the offer.
   * The offer must be approved before a candidate can respond.
   * 
   * If the candidate accepts:
   * - Application status is updated to HIRED
   * - Status history is recorded
   * - Onboarding can be triggered
   * 
   * BR 26(c): Recording candidate acceptance
   * 
   * @param offerId - The offer ID
   * @param responseDto - The candidate's response (accepted/rejected)
   * @returns OfferStatusDto - Updated offer status
   */
  @Post('offers/:offerId/candidate-response')
  async recordCandidateResponse(
    @Param('offerId') offerId: string,
    @Body() responseDto: CandidateResponseDto,
  ): Promise<OfferStatusDto> {
    return this.recruitmentService.recordCandidateResponse(offerId, responseDto);
  }

  /**
   * POST /recruitment/offers/:offerId/trigger-onboarding
   * 
   * Trigger the onboarding process for an accepted offer.
   * Creates an onboarding record with default tasks.
   * 
   * BR 26(c): Once candidate acceptance is received, trigger onboarding
   * 
   * @param offerId - The offer ID
   * @returns OnboardingTriggerResultDto - Result of the trigger operation
   */
  @Post('offers/:offerId/trigger-onboarding')
  async triggerOnboarding(
    @Param('offerId') offerId: string,
  ): Promise<OnboardingTriggerResultDto> {
    return this.recruitmentService.triggerOnboarding(offerId);
  }

  /**
   * GET /recruitment/offers/:offerId/ready-to-send
   * 
   * Check if an offer is ready to be sent to the candidate.
   * (All approvers approved and candidate hasn't responded yet)
   * 
   * @param offerId - The offer ID
   * @returns { ready: boolean } - Whether the offer is ready to send
   */
  @Get('offers/:offerId/ready-to-send')
  async isOfferReadyToSend(
    @Param('offerId') offerId: string,
  ): Promise<{ ready: boolean }> {
    const ready = await this.recruitmentService.isOfferReadyToSend(offerId);
    return { ready };
  }

  /**
   * GET /recruitment/offers/pending-approvals/:employeeId
   * 
   * Get all offers pending approval from a specific employee.
   * Useful for an approver's dashboard/inbox.
   * 
   * @param employeeId - The employee ID to check
   * @returns OfferSummaryDto[] - Offers pending approval from this employee
   */
  @Get('offers/pending-approvals/:employeeId')
  async getPendingApprovalsForEmployee(
    @Param('employeeId') employeeId: string,
  ): Promise<OfferSummaryDto[]> {
    return this.recruitmentService.getPendingApprovalsForEmployee(employeeId);
  }

  // ============================================================================
  // REC-018: E-SIGNED OFFER LETTERS ENDPOINTS
  // As an HR Manager, I want to generate e-signed offer letters, so that 
  // candidates can sign digitally.
  //
  // This implements:
  // - Generate offer letters from templates
  // - Send offers for digital signature
  // - Record signature submissions
  // - Track signature status
  // - Maintain communication logs
  // ============================================================================

  /**
   * POST /recruitment/offers/:offerId/generate-letter
   * 
   * Generate an offer letter from a template for a specific offer.
   * The letter is generated based on offer details and template format.
   * 
   * @param offerId - The offer ID to generate letter for
   * @param generateDto - Template and variable configurations
   * @returns OfferLetterDto - The generated letter with content and metadata
   */
  @Post('offers/:offerId/generate-letter')
  async generateOfferLetter(
    @Param('offerId') offerId: string,
    @Body() generateDto: GenerateOfferLetterDto,
  ): Promise<OfferLetterDto> {
    // Merge route param with DTO
    return this.recruitmentService.generateOfferLetter({ ...generateDto, offerId });
  }

  /**
   * POST /recruitment/offers/:offerId/send-for-signature
   * 
   * Send an offer letter out for digital signature.
   * This creates signature requests for all specified signers.
   * 
   * @param offerId - The offer ID
   * @param sendDto - Signer details and order
   * @returns SendOfferResultDto - Result with tracking information
   */
  @Post('offers/:offerId/send-for-signature')
  async sendOfferForSignature(
    @Param('offerId') offerId: string,
    @Body() sendDto: SendOfferForSignatureDto,
  ): Promise<SendOfferResultDto> {
    // Merge route param with DTO
    return this.recruitmentService.sendOfferForSignature({ ...sendDto, offerId });
  }

  /**
   * POST /recruitment/offers/:offerId/signature
   * 
   * Submit a signature for an offer letter.
   * Records the signature from a specific signer.
   * 
   * @param offerId - The offer ID being signed
   * @param signatureDto - Signature details including signer info and signature data
   * @returns SignatureRecordDto - The recorded signature details
   */
  @Post('offers/:offerId/signature')
  async submitSignature(
    @Param('offerId') offerId: string,
    @Body() signatureDto: SubmitSignatureDto,
  ): Promise<SignatureRecordDto> {
    return this.recruitmentService.submitSignature(offerId, signatureDto);
  }

  /**
   * GET /recruitment/offers/:offerId/signature-status
   * 
   * Get the current signature status for an offer.
   * Returns status of all signers and overall completion.
   * 
   * @param offerId - The offer ID to check
   * @returns OfferSignatureStatusDto - Complete signature status
   */
  @Get('offers/:offerId/signature-status')
  async getSignatureStatus(
    @Param('offerId') offerId: string,
  ): Promise<OfferSignatureStatusDto> {
    return this.recruitmentService.getOfferSignatureStatus(offerId);
  }
}
