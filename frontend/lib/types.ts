// Shared TypeScript types for the HR Management System

// ==================== Recruitment Enums ====================

export enum ApplicationStage {
  SCREENING = 'screening',
  DEPARTMENT_INTERVIEW = 'department_interview',
  HR_INTERVIEW = 'hr_interview',
  OFFER = 'offer',
}

export enum ApplicationStatus {
  SUBMITTED = 'submitted',
  IN_PROCESS = 'in_process',
  OFFER = 'offer',
  HIRED = 'hired',
  REJECTED = 'rejected',
}

export enum InterviewMethod {
  ONSITE = 'onsite',
  VIDEO = 'video',
  PHONE = 'phone',
}

export enum InterviewStatus {
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum ApprovalStatus {
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PENDING = 'pending',
}

export enum OfferFinalStatus {
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PENDING = 'pending',
}

export enum OfferResponseStatus {
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  PENDING = 'pending',
}

export enum DocumentType {
  CV = 'cv',
  CONTRACT = 'contract',
  ID = 'id',
  CERTIFICATE = 'certificate',
  RESIGNATION = 'resignation',
}

export enum OnboardingTaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum TerminationInitiation {
  EMPLOYEE = 'employee',
  HR = 'hr',
  MANAGER = 'manager',
}

export enum TerminationStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

// ==================== Recruitment Interfaces ====================

export interface JobTemplate {
  _id: string;
  title: string;
  department: string;
  qualifications: string[];
  skills: string[];
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobRequisition {
  _id: string;
  requisitionId: string;
  templateId?: string;
  template?: JobTemplate;
  openings: number;
  location?: string;
  hiringManagerId: string;
  publishStatus: 'draft' | 'published' | 'closed';
  postingDate?: string;
  expiryDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  _id: string;
  candidateId: string;
  requisitionId: string;
  requisition?: JobRequisition;
  assignedHr?: string;
  currentStage: ApplicationStage;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationStatusHistory {
  _id: string;
  applicationId: string;
  oldStage: string;
  newStage: string;
  oldStatus: string;
  newStatus: string;
  notes?: string;
  changedBy: string;
  createdAt: string;
}

export interface Interview {
  _id: string;
  applicationId: string;
  application?: Application;
  stage: ApplicationStage;
  scheduledDate: string;
  method: InterviewMethod;
  panel: string[];
  calendarEventId?: string;
  videoLink?: string;
  status: InterviewStatus;
  feedbackId?: string;
  candidateFeedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentResult {
  _id: string;
  interviewId: string;
  interviewerId: string;
  score: number;
  comments?: string;
  createdAt: string;
}

export interface OfferApprover {
  employeeId: string;
  role: string;
  status: ApprovalStatus;
  actionDate?: string;
  comment?: string;
}

export interface Offer {
  _id: string;
  applicationId: string;
  application?: Application;
  candidateId: string;
  hrEmployeeId?: string;
  grossSalary: number;
  signingBonus?: number;
  benefits?: string[];
  conditions?: string;
  insurances?: string;
  content: string;
  role: string;
  deadline: string;
  applicantResponse: OfferResponseStatus;
  approvers: OfferApprover[];
  finalStatus: OfferFinalStatus;
  candidateSignedAt?: string;
  hrSignedAt?: string;
  managerSignedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Contract {
  _id: string;
  offerId: string;
  offer?: Offer;
  acceptanceDate: string;
  grossSalary: number;
  signingBonus?: number;
  role: string;
  benefits?: string[];
  documentId?: string;
  employeeSignatureUrl?: string;
  employerSignatureUrl?: string;
  employeeSignedAt?: string;
  employerSignedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Referral {
  _id: string;
  referringEmployeeId: string;
  candidateId: string;
  role?: string;
  level?: string;
  createdAt: string;
}

export interface HiringStage {
  stage: ApplicationStage;
  progress: number;
  order: number;
}

export interface RecruitmentProgress {
  requisitionId: string;
  total: number;
  byStage: Record<ApplicationStage, number>;
  byStatus: Record<ApplicationStatus, number>;
}

export interface RequisitionProgress {
  requisitionId: string;
  title: string;
  publishStatus: string;
  progress: RecruitmentProgress;
}

// ==================== Pipeline UI Types ====================

// Maps backend data to UI columns
export type PipelineColumn = 'Applied' | 'Interview' | 'Offer' | 'Hired' | 'Rejected';

export interface PipelineCandidate {
  id: string;
  applicationId: string;
  candidateId: string;
  name: string;
  email: string;
  position: string;
  stage: ApplicationStage;
  status: ApplicationStatus;
  column: PipelineColumn;
  appliedDate: string;
  isReferral?: boolean;
  resumeUrl?: string;
}

// ==================== Original Employee/HR Types ====================

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  photo?: string;
  employeeId: string;
  department: string;
  position: string;
  managerId?: string;
  managerName?: string;
  joinDate: string;
  status: 'Active' | 'Terminated' | 'On Leave';
  payGrade: string;
}

export interface Department {
  id: string;
  name: string;
  managerId: string;
  parentId?: string;
  employeeCount: number;
}

export interface Position {
  id: string;
  title: string;
  departmentId: string;
  departmentName: string;
  payGrade: string;
  status: 'Active' | 'Delimited';
  reportingTo?: string;
}

export interface PerformanceCycle {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'Draft' | 'Active' | 'Completed';
  templateId: string;
}

export interface Evaluation {
  id: string;
  cycleId: string;
  employeeId: string;
  employeeName: string;
  managerId: string;
  rating: number;
  comments: string;
  attendanceScore: number;
  status: 'Pending' | 'Completed' | 'Disputed';
  disputeReason?: string;
}

export interface Shift {
  id: string;
  name: string;
  type: 'Normal' | 'Split' | 'Overnight';
  startTime: string;
  endTime: string;
  breakDuration: number;
}

export interface AttendanceLog {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  punchIn?: string;
  punchOut?: string;
  status: 'On Time' | 'Late' | 'Missing Punch' | 'Absent';
  shiftId: string;
  corrected: boolean;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  stage: 'Applied' | 'Interview' | 'Offer' | 'Hired' | 'Rejected';
  appliedDate: string;
  resume?: string;
}

export interface OnboardingTask {
  id: string;
  employeeId: string;
  task: string;
  category: 'Docs' | 'Assets' | 'Access';
  status: 'Pending' | 'In Progress' | 'Completed';
  dueDate: string;
}

export interface OffboardingCase {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'Resignation' | 'Termination';
  lastWorkingDay: string;
  assetsRecovered: boolean;
  accessRevoked: boolean;
  exitInterviewCompleted: boolean;
  status: 'In Progress' | 'Completed';
}

export interface LeaveBalance {
  employeeId: string;
  leaveType: string;
  accrued: number;
  taken: number;
  remaining: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'Annual' | 'Sick' | 'Personal' | 'Unpaid';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  attachments?: string[];
  status: 'Pending' | 'Approved' | 'Rejected';
  reviewedBy?: string;
  rejectionReason?: string;
  submittedDate: string;
}

export interface PayGrade {
  id: string;
  name: string;
  minSalary: number;
  maxSalary: number;
  currency: string;
}

export interface TaxRule {
  id: string;
  name: string;
  threshold: number;
  rate: number;
  type: 'Income Tax' | 'Social Security' | 'Insurance';
}

export interface PayrollRun {
  id: string;
  month: string;
  year: number;
  status: 'Draft' | 'Validated' | 'Approved' | 'Paid';
  totalGross: number;
  totalNet: number;
  employeeCount: number;
  createdDate: string;
}

export interface Payslip {
  id: string;
  employeeId: string;
  employeeName: string;
  payrollRunId: string;
  month: string;
  year: number;
  grossSalary: number;
  tax: number;
  insurance: number;
  penalties: number;
  bonuses: number;
  netSalary: number;
  bankAccount?: string;
  errors?: string[];
}
