import { IsString, IsNumber, IsBoolean, IsOptional, IsArray, ValidateNested, Min, Max, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * REC-004: DTOs for Hiring Process Template CRUD
 */

// Stage definition for creation
export class HiringStageDto {
  @IsString()
  stageName: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  progressPercentage: number;

  @IsNumber()
  @Min(1)
  order: number;

  @IsOptional()
  @IsString()
  description?: string;
}

// Create hiring process template DTO
export class CreateHiringProcessTemplateDto {
  @IsString()
  templateName: string;

  @IsOptional()
  @IsMongoId()
  departmentId?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @IsString()
  description?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HiringStageDto)
  stages: HiringStageDto[];

  @IsOptional()
  @IsMongoId()
  createdBy?: string;
}

// Update hiring process template DTO
export class UpdateHiringProcessTemplateDto {
  @IsOptional()
  @IsString()
  templateName?: string;

  @IsOptional()
  @IsMongoId()
  departmentId?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HiringStageDto)
  stages?: HiringStageDto[];
}
