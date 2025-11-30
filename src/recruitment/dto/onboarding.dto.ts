import {
  IsString,
  IsNotEmpty,
  IsDate,
  IsOptional,
  IsArray,
  IsEnum,
  IsMongoId,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { OnboardingTaskStatus } from '../enums/onboarding-task-status.enum';

// ============================================================
// ONB-013: Account Provisioning DTOs
// ============================================================

/**
 * DTO for creating onboarding with auto provisioning tasks
 */
export class CreateOnboardingWithProvisioningDto {
  @IsMongoId()
  @IsNotEmpty()
  employeeId: string;

  @IsMongoId()
  @IsNotEmpty()
  contractId: string;

  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  startDate: Date;
}

/**
 * DTO for creating custom onboarding
 */
export class CreateOnboardingDto {
  @IsMongoId()
  @IsNotEmpty()
  employeeId: string;

  @IsMongoId()
  @IsNotEmpty()
  contractId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OnboardingTaskDto)
  @ArrayMinSize(1)
  tasks: OnboardingTaskDto[];
}

/**
 * DTO for onboarding task
 */
export class OnboardingTaskDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  department: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  deadline?: Date;

  @IsString()
  @IsOptional()
  notes?: string;
}

/**
 * DTO for adding provisioning task
 */
export class AddProvisioningTaskDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  department: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  deadline?: Date;

  @IsString()
  @IsOptional()
  notes?: string;
}

/**
 * DTO for updating task status
 */
export class UpdateTaskStatusDto {
  @IsEnum(OnboardingTaskStatus)
  @IsNotEmpty()
  status: OnboardingTaskStatus;

  @IsString()
  @IsOptional()
  notes?: string;
}
