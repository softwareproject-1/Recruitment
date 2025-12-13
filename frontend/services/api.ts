import axios from '../lib/axios';
import {
  JobTemplate,
  JobRequisition,
  Application,
  ApplicationStage,
  ApplicationStatus,
  Interview,
  InterviewMethod,
  AssessmentResult,
  Offer,
  Contract,
  Referral,
  HiringStage,
  RecruitmentProgress,
  RequisitionProgress,
} from '../lib/types';

// ==================== Auth API ====================
export const authApi = {
  login: (identifier: string, password: string, identifierType: 'workEmail' | 'personalEmail' | 'nationalId' = 'workEmail') => 
    axios.post('/auth/login', { [identifierType]: identifier, password }),
  
  register: (data: any) => 
    axios.post('/auth/register', data),
  
  getProfile: () => 
    axios.get('/auth/me'),
  
  logout: () => 
    axios.post('/auth/logout'),
};

// ==================== Recruitment API ====================
export const recruitmentApi = {
  // ----- REC-003: Job Templates -----
  templates: {
    create: (data: { title: string; department: string; qualifications?: string[]; skills?: string[]; description?: string }) =>
      axios.post<JobTemplate>('/recruitment/templates', data),
    
    getAll: () =>
      axios.get<JobTemplate[]>('/recruitment/templates'),
    
    getById: (id: string) =>
      axios.get<JobTemplate>(`/recruitment/templates/${id}`),
    
    update: (id: string, data: Partial<JobTemplate>) =>
      axios.patch<JobTemplate>(`/recruitment/templates/${id}`, data),
    
    delete: (id: string) =>
      axios.delete(`/recruitment/templates/${id}`),
  },

  // ----- Organization Structure Integration -----
  positions: {
    getAvailable: () =>
      axios.get('/recruitment/positions'),
    
    validate: (name: string) =>
      axios.get(`/recruitment/positions/${name}/validate`),
  },

  departments: {
    validate: (name: string) =>
      axios.get(`/recruitment/departments/${name}/validate`),
  },

  // ----- REC-004: Hiring Stages -----
  stages: {
    getAll: () =>
      axios.get<HiringStage[]>('/recruitment/stages'),
    
    getProgress: (stage: string) =>
      axios.get(`/recruitment/stages/${stage}/progress`),
  },

  // ----- REC-023: Job Requisitions -----
  jobs: {
    create: (data: { requisitionId: string; templateId?: string; openings: number; location?: string; hiringManagerId: string; expiryDate?: string }) =>
      axios.post<JobRequisition>('/recruitment/jobs', data),
    
    getAll: (status?: 'draft' | 'published' | 'closed') =>
      axios.get<JobRequisition[]>('/recruitment/jobs', { params: status ? { status } : {} }),
    
    getPublished: () =>
      axios.get<JobRequisition[]>('/recruitment/jobs/published'),
    
    getById: (id: string) =>
      axios.get<JobRequisition>(`/recruitment/jobs/${id}`),
    
    preview: (id: string) =>
      axios.get(`/recruitment/jobs/${id}/preview`),
    
    publish: (id: string) =>
      axios.post<JobRequisition>(`/recruitment/jobs/${id}/publish`),
    
    close: (id: string) =>
      axios.post<JobRequisition>(`/recruitment/jobs/${id}/close`),
    
    delete: (id: string) =>
      axios.delete(`/recruitment/jobs/${id}`),
    
    update: (id: string, data: Partial<JobRequisition>) =>
      axios.patch<JobRequisition>(`/recruitment/jobs/${id}`, data),
  },

  // ----- REC-007: Applications -----
  applications: {
    create: (data: { candidateId: string; requisitionId: string; assignedHr?: string; resumeUrl?: string }) =>
      axios.post<Application>('/recruitment/applications', data),
    
    getAll: () =>
      axios.get<Application[]>('/recruitment/applications'),
    
    getByRequisition: (requisitionId: string) =>
      axios.get<Application[]>('/recruitment/applications', { params: { requisitionId } }),
    
    getByCandidate: (candidateId: string) =>
      axios.get<Application[]>('/recruitment/applications', { params: { candidateId } }),
    
    getById: (id: string) =>
      axios.get<Application>(`/recruitment/applications/${id}`),
    
    getProgress: (id: string) =>
      axios.get(`/recruitment/applications/${id}/progress`),
    
    // REC-008 & REC-017: Status Tracking
    updateStatus: (id: string, data: { currentStage?: ApplicationStage; status?: ApplicationStatus; changedBy: string; notes?: string }) =>
      axios.patch<Application>(`/recruitment/applications/${id}/status`, data),
    
    getHistory: (id: string) =>
      axios.get(`/recruitment/applications/${id}/history`),
    
    // REC-022: Rejection
    reject: (id: string, changedBy: string, reason?: string) =>
      axios.post<Application>(`/recruitment/applications/${id}/reject`, { changedBy, reason }),
    
    // REC-028: Consent
    submitConsent: (id: string, data: { dataProcessingConsent: boolean; backgroundCheckConsent: boolean; ipAddress?: string; userAgent?: string; consentText?: string }) =>
      axios.post(`/recruitment/applications/${id}/consent`, data),
    
    getConsent: (id: string) =>
      axios.get(`/recruitment/applications/${id}/consent`),
    
    verifyConsent: (id: string) =>
      axios.get(`/recruitment/applications/${id}/consent/verify`),
    
    // Check referral status
    checkReferral: (id: string) =>
      axios.get(`/recruitment/applications/${id}/referral`),
  },

  // ----- REC-010, REC-021: Interviews -----
  interviews: {
    schedule: (data: { applicationId: string; stage: ApplicationStage; scheduledDate: string; method?: InterviewMethod; panel?: string[]; videoLink?: string; calendarEventId?: string }) =>
      axios.post<Interview>('/recruitment/interviews', data),
    
    getAll: () =>
      axios.get<Interview[]>('/recruitment/interviews'),
    
    getByApplication: (applicationId: string) =>
      axios.get<Interview[]>('/recruitment/interviews', { params: { applicationId } }),
    
    getById: (id: string) =>
      axios.get<Interview>(`/recruitment/interviews/${id}`),
    
    update: (id: string, data: Partial<Interview>) =>
      axios.patch<Interview>(`/recruitment/interviews/${id}`, data),
    
    cancel: (id: string) =>
      axios.post<Interview>(`/recruitment/interviews/${id}/cancel`),
    
    complete: (id: string) =>
      axios.post<Interview>(`/recruitment/interviews/${id}/complete`),
    
    assignPanel: (id: string, panelIds: string[]) =>
      axios.patch<Interview>(`/recruitment/interviews/${id}/panel`, { panelIds }),
    
    // REC-011, REC-020: Feedback
    submitFeedback: (id: string, data: { interviewerId: string; score: number; comments?: string }) =>
      axios.post<AssessmentResult>(`/recruitment/interviews/${id}/feedback`, data),
    
    getFeedback: (id: string) =>
      axios.get<AssessmentResult[]>(`/recruitment/interviews/${id}/feedback`),
    
    getAverageScore: (id: string) =>
      axios.get<{ averageScore: number }>(`/recruitment/interviews/${id}/score`),
  },

  // ----- REC-030: Referrals -----
  referrals: {
    create: (data: { referringEmployeeId: string; candidateId: string; role?: string; level?: string }) =>
      axios.post<Referral>('/recruitment/referrals', data),
    
    getApplications: (requisitionId?: string) =>
      axios.get<Application[]>('/recruitment/referrals/applications', { params: requisitionId ? { requisitionId } : {} }),
    
    getByCandidate: (candidateId: string) =>
      axios.get<Referral>(`/recruitment/candidates/${candidateId}/referral`),
  },

  // ----- REC-014: Offers -----
  offers: {
    create: (data: { applicationId: string; grossSalary: number; signingBonus?: number; benefits?: string; offerExpiry?: string; approvers: { employeeId: string; role: string }[] }) =>
      axios.post<Offer>('/recruitment/offers', data),
    
    getAll: () =>
      axios.get<Offer[]>('/recruitment/offers'),
    
    getById: (id: string) =>
      axios.get<Offer>(`/recruitment/offers/${id}`),
    
    getByApplication: (applicationId: string) =>
      axios.get(`/recruitment/applications/${applicationId}/offer`),
    
    update: (id: string, data: Partial<Offer>) =>
      axios.patch<Offer>(`/recruitment/offers/${id}`, data),
    
    // Approval workflow
    approve: (id: string, data: { employeeId: string; status: 'approved' | 'rejected'; comment?: string }) =>
      axios.post<Offer>(`/recruitment/offers/${id}/approve`, data),
    
    getApprovalStatus: (id: string) =>
      axios.get(`/recruitment/offers/${id}/approval-status`),
    
    // REC-018: E-signed offers
    respond: (id: string, data: { response: 'accepted' | 'rejected' | 'pending'; notes?: string }) =>
      axios.post<Offer>(`/recruitment/offers/${id}/respond`, data),
    
    sign: (id: string, data: { signerId: string; role: 'candidate' | 'hr' | 'manager' }) =>
      axios.post<Offer>(`/recruitment/offers/${id}/sign`, data),
    
    getSignatureStatus: (id: string) =>
      axios.get(`/recruitment/offers/${id}/signature-status`),
  },

  // ----- REC-029: Contracts -----
  contracts: {
    create: (offerId: string) =>
      axios.post<Contract>('/recruitment/contracts', { offerId }),
    
    getAll: () =>
      axios.get<Contract[]>('/recruitment/contracts'),
    
    getById: (id: string) =>
      axios.get<Contract>(`/recruitment/contracts/${id}`),
    
    getByOffer: (offerId: string) =>
      axios.get(`/recruitment/offers/${offerId}/contract`),
  },

  // ----- REC-009: Analytics -----
  analytics: {
    getProgress: (requisitionId: string) =>
      axios.get<RecruitmentProgress>(`/recruitment/analytics/progress/${requisitionId}`),
    
    getAllProgress: () =>
      axios.get<RequisitionProgress[]>('/recruitment/analytics/progress'),
  },
};

// ==================== Employee Profile API ====================
export const employeeProfileApi = {
  getAll: () => 
    axios.get('/employee-profile'),
  
  getById: (id: string) => 
    axios.get(`/employee-profile/${id}`),
  
  create: (data: any) => 
    axios.post('/employee-profile', data),
  
  update: (id: string, data: any) => 
    axios.patch(`/employee-profile/${id}`, data),
  
  delete: (id: string) => 
    axios.delete(`/employee-profile/${id}`),
};

// ==================== Time Management API ====================
export const timeManagementApi = {
  getShifts: () => 
    axios.get('/time-management/shifts'),
  
  createShift: (data: any) => 
    axios.post('/time-management/shifts', data),
  
  getAttendance: () => 
    axios.get('/time-management/attendance'),
  
  createAttendance: (data: any) => 
    axios.post('/time-management/attendance', data),
  
  getTimeExceptions: () => 
    axios.get('/time-management/time-exceptions'),
  
  createTimeException: (data: any) => 
    axios.post('/time-management/time-exceptions', data),
  
  getHolidays: () => 
    axios.get('/time-management/holidays'),
  
  createHoliday: (data: any) => 
    axios.post('/time-management/holidays', data),
};

// ==================== Leaves API ====================
export const leavesApi = {
  getAll: () => 
    axios.get('/leaves'),
  
  getById: (id: string) => 
    axios.get(`/leaves/${id}`),
  
  create: (data: any) => 
    axios.post('/leaves', data),
  
  update: (id: string, data: any) => 
    axios.patch(`/leaves/${id}`, data),
  
  approve: (id: string) => 
    axios.patch(`/leaves/${id}/approve`),
  
  reject: (id: string) => 
    axios.patch(`/leaves/${id}/reject`),
};

// ==================== Payroll Configuration API ====================
export const payrollConfigApi = {
  getAll: () => 
    axios.get('/payroll-configuration'),
  
  getById: (id: string) => 
    axios.get(`/payroll-configuration/${id}`),
  
  create: (data: any) => 
    axios.post('/payroll-configuration', data),
  
  update: (id: string, data: any) => 
    axios.patch(`/payroll-configuration/${id}`, data),
};

// ==================== Payroll Execution API ====================
export const payrollExecutionApi = {
  getAll: () => 
    axios.get('/payroll-execution'),
  
  getById: (id: string) => 
    axios.get(`/payroll-execution/${id}`),
  
  execute: (data: any) => 
    axios.post('/payroll-execution/execute', data),
};

// ==================== Payroll Tracking API ====================
export const payrollTrackingApi = {
  getAll: () => 
    axios.get('/payroll-tracking'),
  
  getById: (id: string) => 
    axios.get(`/payroll-tracking/${id}`),
  
  getByEmployee: (employeeId: string) => 
    axios.get(`/payroll-tracking/employee/${employeeId}`),
  
  createClaim: (data: any) => 
    axios.post('/payroll-tracking/claims', data),
  
  createDispute: (data: any) => 
    axios.post('/payroll-tracking/disputes', data),
};

// ==================== Performance API ====================
export const performanceApi = {
  getAll: () => 
    axios.get('/performance'),
  
  getById: (id: string) => 
    axios.get(`/performance/${id}`),
  
  create: (data: any) => 
    axios.post('/performance', data),
  
  update: (id: string, data: any) => 
    axios.patch(`/performance/${id}`, data),
};

// ==================== Organization Structure API ====================
export const organizationApi = {
  getDepartments: () => 
    axios.get('/organization-structure/departments'),
  
  getPositions: () => 
    axios.get('/organization-structure/positions'),
  
  createDepartment: (data: any) => 
    axios.post('/organization-structure/departments', data),
  
  createPosition: (data: any) => 
    axios.post('/organization-structure/positions', data),
};
