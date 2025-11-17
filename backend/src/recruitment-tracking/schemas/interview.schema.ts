import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum InterviewStatus {
  SCHEDULED = 'Scheduled',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
  NO_SHOW = 'No Show'
}

@Schema({ timestamps: true })
export class Interview extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Application', required: true })
  applicationId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Candidate', required: true })
  candidateId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'JobPosting', required: true })
  jobId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'AssessmentForm' })
  assessmentFormId: Types.ObjectId;

  @Prop({ required: true })
  scheduledDate: Date;

  @Prop({ required: true })
  duration: number; // in minutes

  @Prop()
  location: string;

  @Prop()
  meetingLink: string;

  @Prop({ type: [String] })
  panelMembers: string[]; // Employee IDs

  @Prop({ type: String, enum: InterviewStatus, default: InterviewStatus.SCHEDULED })
  status: InterviewStatus;

  @Prop({ type: [{ memberId: String, score: Number, feedback: String }] })
  feedback: Array<{
    memberId: string;
    score: number;
    feedback: string;
  }>;

  @Prop()
  overallScore: number;

  @Prop()
  scheduledBy: string;
}

export const InterviewSchema = SchemaFactory.createForClass(Interview);

/**
 * Attributes used in Interview:
 * - applicationId: Types.ObjectId (ref: Application, required)
 * - candidateId: Types.ObjectId (ref: Candidate, required)
 * - jobId: Types.ObjectId (ref: JobPosting, required)
 * - assessmentFormId: Types.ObjectId (ref: AssessmentForm)
 * - scheduledDate: Date (required)
 * - duration: number (in minutes, required)
 * - location: string
 * - meetingLink: string
 * - panelMembers: string[] (Employee IDs)
 * - status: InterviewStatus (enum: SCHEDULED, COMPLETED, CANCELLED, NO_SHOW)
 * - feedback: Array<Feedback> (memberId, score, feedback)
 * - overallScore: number
 * - scheduledBy: string
 */