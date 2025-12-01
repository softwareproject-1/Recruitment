/**
 * RecruitmentController
 * 
 * Core recruitment controller providing base HTTP endpoints.
 * 
 * Note: This controller provides infrastructure endpoints for the recruitment module.
 * Active onboarding user stories are handled by OnboardingController.
 */

import { Controller, Get, Param } from '@nestjs/common';
import { RecruitmentService } from '../services/recruitment.service';

@Controller('recruitment')
export class RecruitmentController {
  constructor(private readonly recruitmentService: RecruitmentService) {}

  // ============================================================================
  // INFRASTRUCTURE ENDPOINTS
  // These endpoints provide base functionality for the recruitment module
  // ============================================================================

  /**
   * GET /recruitment/requisitions
   * 
   * Get all job requisitions
   */
  @Get('requisitions')
  async getAllJobRequisitions() {
    return this.recruitmentService.getAllJobRequisitions();
  }

  /**
   * GET /recruitment/requisitions/:id
   * 
   * Get a specific job requisition
   */
  @Get('requisitions/:id')
  async getJobRequisition(@Param('id') id: string) {
    return this.recruitmentService.getJobRequisition(id);
  }

  /**
   * GET /recruitment/applications
   * 
   * Get all applications
   */
  @Get('applications')
  async getAllApplications() {
    return this.recruitmentService.getAllApplications();
  }

  /**
   * GET /recruitment/applications/:id
   * 
   * Get a specific application
   */
  @Get('applications/:id')
  async getApplication(@Param('id') id: string) {
    return this.recruitmentService.getApplication(id);
  }

  /**
   * GET /recruitment/offers/:id
   * 
   * Get a specific offer
   */
  @Get('offers/:id')
  async getOffer(@Param('id') id: string) {
    return this.recruitmentService.getOffer(id);
  }
}
