import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { OnboardingService } from '../services/onboarding.service';
import {
  CreateOnboardingWithProvisioningDto,
  CreateOnboardingDto,
  AddProvisioningTaskDto,
  UpdateTaskStatusDto,
} from '../dto/onboarding.dto';

/**
 * OnboardingController handles:
 * - ONB-013: Automated account provisioning via onboarding tasks
 * - ONB-018: Automatic payroll initiation based on contract signing
 * - ONB-019: Automatic signing bonus processing from contract
 */
@Controller('recruitment/onboarding')
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  // ============================================================
  // ONB-013: Account Provisioning Endpoints
  // ============================================================

  /**
   * Create onboarding with standard provisioning tasks
   */
  @Post('auto')
  @HttpCode(HttpStatus.CREATED)
  async createOnboardingWithProvisioning(@Body() dto: CreateOnboardingWithProvisioningDto) {
    return this.onboardingService.createOnboardingWithProvisioning(dto);
  }

  /**
   * Create onboarding with custom tasks
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createOnboarding(@Body() dto: CreateOnboardingDto) {
    return this.onboardingService.createOnboarding(dto);
  }

  /**
   * Add provisioning task
   */
  @Post(':onboardingId/tasks')
  async addProvisioningTask(
    @Param('onboardingId') onboardingId: string,
    @Body() dto: AddProvisioningTaskDto,
  ) {
    return this.onboardingService.addProvisioningTask(onboardingId, dto);
  }

  /**
   * Update task status
   */
  @Patch(':onboardingId/tasks/:taskIndex')
  async updateTaskStatus(
    @Param('onboardingId') onboardingId: string,
    @Param('taskIndex') taskIndex: string,
    @Body() dto: UpdateTaskStatusDto,
  ) {
    return this.onboardingService.updateTaskStatus(
      onboardingId,
      parseInt(taskIndex, 10),
      dto,
    );
  }

  /**
   * Get pending IT provisioning tasks
   */
  @Get('provisioning/pending')
  async getPendingProvisioningTasks() {
    return this.onboardingService.getPendingProvisioningTasks();
  }

  /**
   * Get onboarding by employee
   */
  @Get('employee/:employeeId')
  async getOnboardingByEmployeeId(@Param('employeeId') employeeId: string) {
    return this.onboardingService.getOnboardingByEmployeeId(employeeId);
  }

  /**
   * Get onboarding by contract
   */
  @Get('contract/:contractId/onboarding')
  async getOnboardingByContractId(@Param('contractId') contractId: string) {
    return this.onboardingService.getOnboardingByContractId(contractId);
  }

  /**
   * Get onboarding by ID
   */
  @Get(':onboardingId')
  async getOnboardingById(@Param('onboardingId') onboardingId: string) {
    return this.onboardingService.getOnboardingById(onboardingId);
  }

  // ============================================================
  // ONB-018: Payroll Initiation Endpoints
  // ============================================================

  /**
   * Get contract for payroll initiation (after both parties sign)
   */
  @Get('payroll/contract/:contractId')
  async getContractForPayroll(@Param('contractId') contractId: string) {
    return this.onboardingService.getContractForPayroll(contractId);
  }

  /**
   * Check if contract is ready for payroll
   */
  @Get('payroll/contract/:contractId/ready')
  async isContractSignedForPayroll(@Param('contractId') contractId: string) {
    const isReady = await this.onboardingService.isContractSignedForPayroll(contractId);
    return { isReady };
  }

  /**
   * Get pending contracts for payroll
   */
  @Get('payroll/pending')
  async getPendingContractsForPayroll() {
    return this.onboardingService.getPendingContractsForPayroll();
  }

  // ============================================================
  // ONB-019: Signing Bonus Endpoints
  // ============================================================

  /**
   * Get signing bonus from contract
   */
  @Get('bonus/contract/:contractId')
  async getSigningBonusFromContract(@Param('contractId') contractId: string) {
    return this.onboardingService.getSigningBonusFromContract(contractId);
  }

  /**
   * Get contracts with signing bonus
   */
  @Get('bonus/pending')
  async getContractsWithSigningBonus() {
    return this.onboardingService.getContractsWithSigningBonus();
  }

  /**
   * Get contract by ID
   */
  @Get('contract/:contractId')
  async getContractById(@Param('contractId') contractId: string) {
    return this.onboardingService.getContractById(contractId);
  }
}
