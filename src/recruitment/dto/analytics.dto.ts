/**
 * REC-009: Recruitment Analytics DTOs
 * 
 * As an HR Manager, I want to monitor recruitment progress across all open positions,
 * so that I stay informed.
 * 
 * Business Requirement BR 33: Multiple reports could be generated like time-to-hire
 * and source effectiveness.
 */

/**
 * Represents the count of applications at each stage of the hiring pipeline
 */
export class PipelineStageCountDto {
  stage: string;
  count: number;
}

/**
 * Represents analytics for a single job position/requisition
 */
export class PositionAnalyticsDto {
  requisitionId: string;
  jobTitle: string;
  department: string;
  location: string;
  openings: number;
  publishStatus: string;
  postingDate: Date | null;
  
  // Application counts by status
  totalApplications: number;
  inProcess: number;
  hired: number;
  rejected: number;
  
  // Pipeline breakdown (applications at each stage)
  pipeline: PipelineStageCountDto[];
  
  // Progress percentage (hired / openings * 100)
  progressPercentage: number;
}

/**
 * Time-to-hire metrics for analytics
 * Measures the average time from application submission to hire
 */
export class TimeToHireDto {
  requisitionId: string;
  jobTitle: string;
  averageDaysToHire: number;
  minDaysToHire: number;
  maxDaysToHire: number;
  totalHired: number;
}

/**
 * Source effectiveness metrics
 * Measures how effective different candidate sources are (referrals vs direct applications)
 */
export class SourceEffectivenessDto {
  source: string; // 'referral' | 'direct'
  totalCandidates: number;
  totalHired: number;
  conversionRate: number; // (hired / total) * 100
}

/**
 * Overall recruitment dashboard summary
 */
export class RecruitmentDashboardDto {
  // Summary counts
  totalOpenPositions: number;
  totalApplications: number;
  totalInProcess: number;
  totalHired: number;
  totalRejected: number;
  
  // Overall pipeline breakdown
  pipelineSummary: PipelineStageCountDto[];
  
  // Per-position analytics
  positionAnalytics: PositionAnalyticsDto[];
  
  // Time-to-hire metrics
  timeToHireMetrics: TimeToHireDto[];
  
  // Source effectiveness
  sourceEffectiveness: SourceEffectivenessDto[];
  
  // Overall average time to hire (in days)
  overallAverageTimeToHire: number;
  
  // Overall fill rate (total hired / total openings * 100)
  overallFillRate: number;
}
