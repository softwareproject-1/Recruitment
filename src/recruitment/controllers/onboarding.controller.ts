import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
} from '@nestjs/common';
import { OnboardingService } from '../services/onboarding.service';
import { OnboardingTaskStatus } from '../enums/onboarding-task-status.enum';

@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Get()
  async getAllOnboarding() {
    return this.onboardingService.getAllOnboarding();
  }

  @Get(':id')
  async getOnboardingById(@Param('id') id: string) {
    return this.onboardingService.getOnboardingById(id);
  }

  @Get('employee/:employeeId')
  async getOnboardingByEmployee(@Param('employeeId') employeeId: string) {
    const onboarding = await this.onboardingService.getOnboardingByEmployee(employeeId);
    if (!onboarding) {
      return { message: 'No onboarding found for this employee', onboarding: null };
    }
    return onboarding;
  }

  @Get('contract/:contractId')
  async getOnboardingByContract(@Param('contractId') contractId: string) {
    const onboarding = await this.onboardingService.getOnboardingByContract(contractId);
    if (!onboarding) {
      return { message: 'No onboarding found for this contract', onboarding: null };
    }
    return onboarding;
  }

  @Patch(':id/tasks/:taskIndex')
  async updateTaskStatus(
    @Param('id') id: string,
    @Param('taskIndex') taskIndex: string,
    @Body() body: { status: OnboardingTaskStatus },
  ) {
    return this.onboardingService.updateTaskStatus(id, parseInt(taskIndex, 10), body.status);
  }

  @Get(':id/progress')
  async getOnboardingProgress(@Param('id') id: string) {
    return this.onboardingService.getOnboardingProgress(id);
  }
}
