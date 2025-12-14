import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

/**
 * REC-004: Hiring Process Template
 * Allows HR Manager to establish hiring process templates
 * with customizable stages and progress percentages
 */

// Sub-schema for individual hiring stage
@Schema({ _id: false })
export class HiringStageDefinition {
  @Prop({ required: true })
  stageName: string;

  @Prop({ required: true, min: 0, max: 100 })
  progressPercentage: number;

  @Prop({ required: true, min: 1 })
  order: number;

  @Prop()
  description?: string;
}

export const HiringStageDefinitionSchema = SchemaFactory.createForClass(HiringStageDefinition);

@Schema({ timestamps: true })
export class HiringProcessTemplate {
  @Prop({ required: true })
  templateName: string;

  @Prop({ type: Types.ObjectId, ref: 'Department' })
  departmentId?: Types.ObjectId;

  @Prop({ default: false })
  isDefault: boolean;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: [HiringStageDefinitionSchema], default: [] })
  stages: HiringStageDefinition[];

  @Prop()
  description?: string;

  @Prop({ type: Types.ObjectId, ref: 'EmployeeProfile' })
  createdBy?: Types.ObjectId;
}

export type HiringProcessTemplateDocument = HydratedDocument<HiringProcessTemplate>;
export const HiringProcessTemplateSchema = SchemaFactory.createForClass(HiringProcessTemplate);

// Index for faster lookup
HiringProcessTemplateSchema.index({ isDefault: 1, isActive: 1 });
HiringProcessTemplateSchema.index({ departmentId: 1, isActive: 1 });
