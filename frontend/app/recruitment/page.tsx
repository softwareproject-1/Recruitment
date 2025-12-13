'use client'

import { useState, useEffect, useCallback } from 'react';
import { Card } from '../../components/Card';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { 
  UserPlus, 
  CheckCircle2, 
  FileText, 
  Key, 
  Package, 
  RefreshCw,
  Briefcase,
  Users,
  Calendar,
  Gift,
  BarChart3,
  Building2,
  MapPin,
  Clock,
  Eye,
  Send,
  X as XIcon,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { recruitmentApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { mockOnboardingTasks, mockOffboardingCases } from '../../lib/api';
import { 
  Application, 
  ApplicationStage, 
  ApplicationStatus,
  InterviewMethod,
  JobTemplate,
  JobRequisition,
  Interview,
  Offer,
  PipelineColumn,
} from '../../lib/types';

// Map backend stage/status to UI column
function getColumnForApplication(stage: ApplicationStage, status: ApplicationStatus): PipelineColumn {
  if (status === ApplicationStatus.REJECTED) return 'Rejected';
  if (status === ApplicationStatus.HIRED) return 'Hired';
  
  switch (stage) {
    case ApplicationStage.SCREENING:
      return 'Applied';
    case ApplicationStage.DEPARTMENT_INTERVIEW:
    case ApplicationStage.HR_INTERVIEW:
      return 'Interview';
    case ApplicationStage.OFFER:
      return 'Offer';
    default:
      return 'Applied';
  }
}

function getStageDisplayName(stage: ApplicationStage): string {
  switch (stage) {
    case ApplicationStage.SCREENING:
      return 'Screening';
    case ApplicationStage.DEPARTMENT_INTERVIEW:
      return 'Dept. Interview';
    case ApplicationStage.HR_INTERVIEW:
      return 'HR Interview';
    case ApplicationStage.OFFER:
      return 'Offer';
    default:
      return stage;
  }
}

// Helper to safely get ID string from string or object
function getIdString(id: string | any): string {
  if (typeof id === 'string') return id;
  if (id && typeof id === 'object' && id._id) return id._id;
  return String(id || '');
}

export default function Recruitment() {
  const { user, isHRManager, isHREmployee } = useAuth();
  
  // Main view tabs
  const [currentView, setCurrentView] = useState<'pipeline' | 'onboarding' | 'offboarding'>('pipeline');
  
  // Pipeline sub-tabs
  const [pipelineTab, setPipelineTab] = useState<'candidates' | 'jobs' | 'interviews' | 'offers' | 'analytics'>('candidates');
  
  // Data states
  const [applications, setApplications] = useState<Application[]>([]);
  const [templates, setTemplates] = useState<JobTemplate[]>([]);
  const [jobs, setJobs] = useState<JobRequisition[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  
  // UI states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  // Offboarding form
  const [isOffboardingModalOpen, setIsOffboardingModalOpen] = useState(false);
  const [offboardingForm, setOffboardingForm] = useState({
    type: 'Resignation' as 'Resignation' | 'Termination',
    lastWorkingDay: '',
    reason: '',
  });

  // Job Template Modal
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [templateForm, setTemplateForm] = useState({
    title: '',
    department: '',
    description: '',
    qualifications: '',
    skills: '',
  });

  // Job Requisition Modal
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [jobForm, setJobForm] = useState({
    requisitionId: '',
    templateId: '',
    openings: 1,
    location: '',
    hiringManagerId: '',
  });

  // Add Candidate Modal
  const [isCandidateModalOpen, setIsCandidateModalOpen] = useState(false);
  const [candidateForm, setCandidateForm] = useState({
    candidateId: '',
    jobRequisitionId: '',
  });

  // Schedule Interview Modal
  const [isScheduleInterviewModalOpen, setIsScheduleInterviewModalOpen] = useState(false);
  const [interviewForm, setInterviewForm] = useState({
    applicationId: '',
    stage: ApplicationStage.DEPARTMENT_INTERVIEW,
    scheduledDate: '',
    method: InterviewMethod.VIDEO,
    videoLink: '',
    panel: '', // Comma-separated ObjectIds
  });

  // Feedback Modal
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);
  const [feedbackForm, setFeedbackForm] = useState({
    interviewerId: '',
    score: 50,
    comments: '',
  });

  // Offer Modal
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [offerForm, setOfferForm] = useState({
    applicationId: '',
    grossSalary: 0,
    signingBonus: 0,
    benefits: '',
    offerExpiry: '',
  });

  // Data Fetching
  const fetchApplications = useCallback(async () => {
    try {
      const response = await recruitmentApi.applications.getAll();
      console.log('Fetched applications:', response.data);
      setApplications(response.data);
    } catch (err) {
      console.error('Failed to fetch applications:', err);
      // Silently fail if backend is not running
    }
  }, []);

  const fetchTemplates = useCallback(async () => {
    try {
      const response = await recruitmentApi.templates.getAll();
      setTemplates(response.data);
    } catch (err) {
      // Silently fail if backend is not running
    }
  }, []);

  const fetchJobs = useCallback(async () => {
    try {
      const response = await recruitmentApi.jobs.getAll();
      setJobs(response.data);
    } catch (err) {
      // Silently fail if backend is not running
    }
  }, []);

  const fetchInterviews = useCallback(async () => {
    try {
      const response = await recruitmentApi.interviews.getAll();
      setInterviews(response.data);
    } catch (err) {
      // Silently fail if backend is not running
    }
  }, []);

  const fetchOffers = useCallback(async () => {
    try {
      const response = await recruitmentApi.offers.getAll();
      setOffers(response.data);
    } catch (err) {
      // Silently fail if backend is not running
    }
  }, []);

  const refreshData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await Promise.all([
        fetchApplications(),
        fetchTemplates(),
        fetchJobs(),
        fetchInterviews(),
        fetchOffers(),
      ]);
    } catch (err) {
      // Only show error banner if user manually refreshed (not on initial mount)
      if (!isLoading) {
        setError('Unable to connect to backend. Please ensure the server is running.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [fetchApplications, fetchTemplates, fetchJobs, fetchInterviews, fetchOffers]);

  // Disabled auto-fetch - use Refresh button instead
  // useEffect(() => {
  //   refreshData();
  // }, []);

  // Pipeline Logic
  const columns: PipelineColumn[] = ['Applied', 'Interview', 'Offer', 'Hired', 'Rejected'];

  const getApplicationsByColumn = (column: PipelineColumn): Application[] => {
    return applications.filter(app => 
      getColumnForApplication(app.currentStage, app.status) === column
    );
  };

  const handleMoveApplication = async (applicationId: string, targetColumn: PipelineColumn) => {
    // Use a placeholder ID if user is not set (since auth is disabled)
    const changedById = user?.id || '000000000000000000000000';
    
    let newStage: ApplicationStage | undefined;
    let newStatus: ApplicationStatus | undefined;

    switch (targetColumn) {
      case 'Applied':
        newStage = ApplicationStage.SCREENING;
        newStatus = ApplicationStatus.SUBMITTED;
        break;
      case 'Interview':
        newStage = ApplicationStage.DEPARTMENT_INTERVIEW;
        newStatus = ApplicationStatus.IN_PROCESS;
        break;
      case 'Offer':
        newStage = ApplicationStage.OFFER;
        newStatus = ApplicationStatus.OFFER;
        break;
      case 'Hired':
        newStatus = ApplicationStatus.HIRED;
        break;
      case 'Rejected':
        newStatus = ApplicationStatus.REJECTED;
        break;
    }

    try {
      console.log(`Moving application ${applicationId} to ${targetColumn}`, { newStage, newStatus });
      await recruitmentApi.applications.updateStatus(applicationId, {
        currentStage: newStage,
        status: newStatus,
        changedBy: changedById,
        notes: `Moved to ${targetColumn}`,
      });
      await fetchApplications();
    } catch (err: any) {
      console.error('Failed to update application status:', err);
      console.error('Error response:', err.response?.data);
      setError('Failed to move candidate. Please try again.');
    }
  };

  // Template Actions
  const handleCreateTemplate = async () => {
    try {
      await recruitmentApi.templates.create({
        title: templateForm.title,
        department: templateForm.department,
        description: templateForm.description,
        qualifications: templateForm.qualifications.split(',').map(q => q.trim()).filter(Boolean),
        skills: templateForm.skills.split(',').map(s => s.trim()).filter(Boolean),
      });
      setIsTemplateModalOpen(false);
      setTemplateForm({ title: '', department: '', description: '', qualifications: '', skills: '' });
      await fetchTemplates();
    } catch (err) {
      console.error('Failed to create template:', err);
      setError('Failed to create template.');
    }
  };

  // Job Actions
  const handleCreateJob = async () => {
    try {
      const payload = {
        requisitionId: jobForm.requisitionId,
        templateId: jobForm.templateId || undefined,
        openings: jobForm.openings,
        location: jobForm.location || undefined,
        hiringManagerId: jobForm.hiringManagerId || user?.id || '',
      };
      console.log('Creating job with payload:', payload);
      await recruitmentApi.jobs.create(payload);
      setIsJobModalOpen(false);
      setJobForm({ requisitionId: '', templateId: '', openings: 1, location: '', hiringManagerId: '' });
      await fetchJobs();
    } catch (err: any) {
      console.error('Failed to create job:', err);
      console.error('Error response:', err.response?.data);
      const errorMsg = err.response?.data?.message 
        || (Array.isArray(err.response?.data?.message) ? err.response?.data?.message.join(', ') : null)
        || err.response?.data?.error 
        || 'Failed to create job requisition. Check console for details.';
      setError(errorMsg);
    }
  };

  const handlePublishJob = async (jobId: string) => {
    try {
      await recruitmentApi.jobs.publish(jobId);
      await fetchJobs();
    } catch (err) {
      console.error('Failed to publish job:', err);
      setError('Failed to publish job.');
    }
  };

  const handleCloseJob = async (jobId: string) => {
    try {
      await recruitmentApi.jobs.close(jobId);
      await fetchJobs();
    } catch (err) {
      console.error('Failed to close job:', err);
      setError('Failed to close job.');
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job requisition?')) return;
    try {
      await recruitmentApi.jobs.delete(jobId);
      await fetchJobs();
    } catch (err) {
      console.error('Failed to delete job:', err);
      setError('Failed to delete job.');
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    if (!confirm('Are you sure you want to delete this job template?')) return;
    try {
      await recruitmentApi.templates.delete(templateId);
      await fetchTemplates();
    } catch (err) {
      console.error('Failed to delete template:', err);
      setError('Failed to delete template.');
    }
  };

  const handleCreateApplication = async () => {
    try {
      // Validate ObjectId format (24 hex characters)
      const objectIdRegex = /^[0-9a-fA-F]{24}$/;
      
      if (!objectIdRegex.test(candidateForm.candidateId)) {
        setError('Candidate ID must be a valid MongoDB ObjectId (24 hexadecimal characters)');
        return;
      }
      
      if (!objectIdRegex.test(candidateForm.jobRequisitionId)) {
        setError('Job Requisition ID must be a valid MongoDB ObjectId');
        return;
      }
      
      // Use a placeholder ID if user is not set (since auth is disabled)
      const changedById = user?.id || '000000000000000000000000'; // Default MongoDB ObjectId
      
      const payload = {
        candidateId: candidateForm.candidateId,
        requisitionId: candidateForm.jobRequisitionId, // Note: backend DTO expects 'requisitionId', not 'jobRequisitionId'
        assignedHr: changedById,
      };
      
      console.log('Creating application with payload:', payload);
      await recruitmentApi.applications.create(payload);
      setIsCandidateModalOpen(false);
      setCandidateForm({ candidateId: '', jobRequisitionId: '' });
      await fetchApplications();
    } catch (err: any) {
      console.error('Failed to create application:', err);
      console.error('Error response:', err.response?.data);
      const errorMsg = err.response?.data?.message 
        || (Array.isArray(err.response?.data?.message) ? err.response?.data?.message.join(', ') : null)
        || err.response?.data?.error 
        || 'Failed to create application. Check console for details.';
      setError(errorMsg);
    }
  };

  const handleSubmitOffboarding = () => {
    console.log('Starting offboarding:', offboardingForm);
    setIsOffboardingModalOpen(false);
    setOffboardingForm({ type: 'Resignation', lastWorkingDay: '', reason: '' });
  };

  const handleScheduleInterview = async () => {
    try {
      const panelArray = interviewForm.panel
        ? interviewForm.panel.split(',').map(id => id.trim()).filter(Boolean)
        : [];
      
      const payload = {
        applicationId: interviewForm.applicationId,
        stage: interviewForm.stage,
        scheduledDate: new Date(interviewForm.scheduledDate).toISOString(),
        method: interviewForm.method,
        videoLink: interviewForm.videoLink || undefined,
        panel: panelArray.length > 0 ? panelArray : undefined,
      };
      console.log('Scheduling interview with payload:', payload);
      await recruitmentApi.interviews.schedule(payload);
      setIsScheduleInterviewModalOpen(false);
      setInterviewForm({
        applicationId: '',
        stage: ApplicationStage.DEPARTMENT_INTERVIEW,
        scheduledDate: '',
        method: InterviewMethod.VIDEO,
        videoLink: '',
        panel: '',
      });
      await fetchInterviews();
    } catch (err: any) {
      console.error('Failed to schedule interview:', err);
      console.error('Error response:', err.response?.data);
      const errorMsg = err.response?.data?.message 
        || (Array.isArray(err.response?.data?.message) ? err.response?.data?.message.join(', ') : null)
        || err.response?.data?.error 
        || 'Failed to schedule interview. Check console for details.';
      setError(errorMsg);
    }
  };

  const handleSubmitFeedback = async () => {
    try {
      if (!selectedInterview) return;
      const changedById = user?.id || '000000000000000000000000';
      const payload = {
        interviewerId: feedbackForm.interviewerId || changedById,
        score: feedbackForm.score,
        comments: feedbackForm.comments,
      };
      console.log('Submitting feedback with payload:', payload);
      await recruitmentApi.interviews.submitFeedback(selectedInterview._id, payload);
      setIsFeedbackModalOpen(false);
      setSelectedInterview(null);
      setFeedbackForm({ interviewerId: '', score: 50, comments: '' });
      await fetchInterviews();
    } catch (err: any) {
      console.error('Failed to submit feedback:', err);
      console.error('Error response:', err.response?.data);
      const errorMsg = err.response?.data?.message 
        || (Array.isArray(err.response?.data?.message) ? err.response?.data?.message.join(', ') : null)
        || err.response?.data?.error 
        || 'Failed to submit feedback. Check console for details.';
      setError(errorMsg);
    }
  };

  const handleCancelInterview = async (interviewId: string) => {
    try {
      console.log('Cancelling interview:', interviewId);
      await recruitmentApi.interviews.cancel(interviewId);
      await fetchInterviews();
    } catch (err: any) {
      console.error('Failed to cancel interview:', err);
      console.error('Error response:', err.response?.data);
      const errorMsg = err.response?.data?.message 
        || err.response?.data?.error 
        || 'Failed to cancel interview.';
      setError(errorMsg);
    }
  };

  const handleCreateOffer = async () => {
    try {
      const changedById = user?.id || '000000000000000000000000';
      const payload = {
        applicationId: offerForm.applicationId,
        grossSalary: offerForm.grossSalary,
        signingBonus: offerForm.signingBonus || undefined,
        benefits: offerForm.benefits || undefined,
        offerExpiry: offerForm.offerExpiry ? new Date(offerForm.offerExpiry).toISOString() : undefined,
        approvers: [{ employeeId: changedById, role: 'HR Manager' }],
      };
      console.log('Creating offer with payload:', payload);
      await recruitmentApi.offers.create(payload);
      setIsOfferModalOpen(false);
      setOfferForm({
        applicationId: '',
        grossSalary: 0,
        signingBonus: 0,
        benefits: '',
        offerExpiry: '',
      });
      await fetchOffers();
    } catch (err: any) {
      console.error('Failed to create offer:', err);
      console.error('Error response:', err.response?.data);
      const errorMsg = err.response?.data?.message 
        || (Array.isArray(err.response?.data?.message) ? err.response?.data?.message.join(', ') : null)
        || err.response?.data?.error 
        || 'Failed to create offer. Check console for details.';
      setError(errorMsg);
    }
  };

  const getStatusColor = (category: string) => {
    switch (category) {
      case 'Docs':
        return 'bg-blue-50 text-blue-600';
      case 'Assets':
        return 'bg-green-50 text-green-600';
      case 'Access':
        return 'bg-purple-50 text-purple-600';
      default:
        return 'bg-slate-50 text-slate-600';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Docs':
        return <FileText className="w-4 h-4" />;
      case 'Assets':
        return <Package className="w-4 h-4" />;
      case 'Access':
        return <Key className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const columnColors: Record<PipelineColumn, string> = {
    Applied: 'bg-slate-100 border-slate-300',
    Interview: 'bg-blue-50 border-blue-300',
    Offer: 'bg-amber-50 border-amber-300',
    Hired: 'bg-green-50 border-green-300',
    Rejected: 'bg-red-50 border-red-300',
  };

  const jobStatusColors: Record<string, string> = {
    draft: 'bg-slate-100 text-slate-700',
    published: 'bg-green-100 text-green-700',
    closed: 'bg-red-100 text-red-700',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Recruitment</h1>
          <p className="text-slate-600">Manage hiring, onboarding, and offboarding</p>
        </div>
        
        {/* Main View Tabs */}
        <div className="flex gap-2">
          {['pipeline', 'onboarding', 'offboarding'].map((view) => (
            <button
              key={view}
              onClick={() => setCurrentView(view as typeof currentView)}
              className={`px-4 py-2 rounded-lg transition-colors capitalize ${
                currentView === view
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
              }`}
            >
              {view}
            </button>
          ))}
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-700">{error}</p>
          <button onClick={() => setError(null)} className="ml-auto text-red-600 hover:text-red-800">
            <XIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ==================== PIPELINE VIEW ==================== */}
      {currentView === 'pipeline' && (
        <div className="space-y-6">
          {/* Pipeline Sub-tabs */}
          <div className="flex items-center gap-4 border-b border-slate-200 pb-4">
            <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
              {[
                { key: 'candidates', label: 'Candidates', icon: Users },
                { key: 'jobs', label: 'Jobs', icon: Briefcase },
                { key: 'interviews', label: 'Interviews', icon: Calendar },
                { key: 'offers', label: 'Offers', icon: Gift },
                { key: 'analytics', label: 'Analytics', icon: BarChart3 },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setPipelineTab(key as typeof pipelineTab)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pipelineTab === key
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={refreshData}
              disabled={isLoading}
              className="ml-auto flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {/* ========== CANDIDATES TAB ========== */}
          {pipelineTab === 'candidates' && (
            <div>
              <div className="mb-4 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-slate-900">Candidate Pipeline</h2>
                <button 
                  onClick={() => setIsCandidateModalOpen(true)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  Add Candidate
                </button>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <RefreshCw className="w-8 h-8 animate-spin text-slate-400" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {columns.map((column) => {
                    const columnApps = getApplicationsByColumn(column);
                    return (
                      <div key={column} className={`p-4 rounded-lg border-2 ${columnColors[column]}`}>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-slate-900">{column}</h3>
                          <span className="px-2 py-1 bg-white rounded-full text-sm text-slate-700">
                            {columnApps.length}
                          </span>
                        </div>

                        <div className="space-y-3">
                          {columnApps.map((app) => (
                            <div
                              key={app._id}
                              className="p-3 bg-white rounded-lg shadow-sm border border-slate-200 cursor-pointer hover:shadow-md transition-shadow"
                              onClick={() => {
                                setSelectedApplication(app);
                                setIsDetailModalOpen(true);
                              }}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <p className="font-medium text-slate-900 text-sm">
                                  {getIdString(app.candidateId).slice(-6).toUpperCase()}
                                </p>
                              </div>
                              <p className="text-xs text-slate-600 mb-2">
                                {getStageDisplayName(app.currentStage)}
                              </p>
                              <p className="text-xs text-slate-500 mb-3">
                                {new Date(app.createdAt).toLocaleDateString()}
                              </p>
                              
                              {column !== 'Hired' && column !== 'Rejected' && (
                                <select
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    const target = e.target.value as PipelineColumn;
                                    if (target && target !== column) {
                                      handleMoveApplication(app._id, target);
                                      e.target.value = ''; // Reset dropdown
                                    }
                                  }}
                                  className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  defaultValue=""
                                >
                                  <option value="" disabled>Move to...</option>
                                  {columns.filter(c => c !== column).map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </div>
                          ))}

                          {columnApps.length === 0 && (
                            <p className="text-sm text-slate-400 text-center py-4">
                              No candidates
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ========== JOBS TAB ========== */}
          {pipelineTab === 'jobs' && (
            <div className="space-y-6">
              {/* Templates Section */}
              <Card 
                title="Job Templates" 
                action={
                  isHRManager() && (
                    <button 
                      onClick={() => setIsTemplateModalOpen(true)}
                      className="px-3 py-1.5 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-800"
                    >
                      + New Template
                    </button>
                  )
                }
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {templates.map((template) => (
                    <div key={template._id} className="p-4 border border-slate-200 rounded-lg hover:shadow-md transition-shadow relative">
                      <button
                        onClick={() => handleDeleteTemplate(template._id)}
                        className="absolute top-2 right-2 p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                        title="Delete Template"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <h4 className="font-semibold text-slate-900 mb-2 pr-8">{template.title}</h4>
                      <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                        <Building2 className="w-4 h-4" />
                        {template.department}
                      </div>
                      {template.skills && template.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {template.skills.slice(0, 3).map((skill, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">
                              {skill}
                            </span>
                          ))}
                          {template.skills.length > 3 && (
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded">
                              +{template.skills.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                  {templates.length === 0 && (
                    <p className="text-slate-500 col-span-3 text-center py-8">No templates created yet</p>
                  )}
                </div>
              </Card>

              {/* Requisitions Section */}
              <Card 
                title="Job Requisitions" 
                action={
                  <button 
                    onClick={() => setIsJobModalOpen(true)}
                    className="px-3 py-1.5 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-800"
                  >
                    + New Requisition
                  </button>
                }
              >
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">ID</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Openings</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Location</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Status</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map((job) => (
                        <tr key={job._id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="py-3 px-4 font-medium text-slate-900">{job.requisitionId}</td>
                          <td className="py-3 px-4 text-slate-600">{job.openings}</td>
                          <td className="py-3 px-4 text-slate-600">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {job.location || 'N/A'}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${jobStatusColors[job.publishStatus]}`}>
                              {job.publishStatus}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <button className="p-1.5 text-slate-400 hover:text-slate-600" title="Preview">
                                <Eye className="w-4 h-4" />
                              </button>
                              {job.publishStatus === 'draft' && (
                                <button 
                                  onClick={() => handlePublishJob(job._id)}
                                  className="p-1.5 text-green-500 hover:text-green-700"
                                  title="Publish"
                                >
                                  <Send className="w-4 h-4" />
                                </button>
                              )}
                              {job.publishStatus === 'published' && (
                                <button 
                                  onClick={() => handleCloseJob(job._id)}
                                  className="p-1.5 text-red-500 hover:text-red-700"
                                  title="Close"
                                >
                                  <XIcon className="w-4 h-4" />
                                </button>
                              )}
                              <button 
                                onClick={() => handleDeleteJob(job._id)}
                                className="p-1.5 text-red-600 hover:text-red-800"
                                title="Delete"
                              >
                                <XIcon className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {jobs.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-500">
                            No job requisitions created yet
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* ========== INTERVIEWS TAB ========== */}
          {pipelineTab === 'interviews' && (
            <Card title="Interview Schedule">
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>Note:</strong> This tab shows scheduled interviews. Applications in the &quot;Interview&quot; column 
                  ({applications.filter(a => a.currentStage === ApplicationStage.DEPARTMENT_INTERVIEW || a.currentStage === ApplicationStage.HR_INTERVIEW).length} total) 
                  need interviews to be scheduled separately.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Application</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Stage</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Method</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {interviews.map((interview) => (
                      <tr key={interview._id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium text-slate-900">
                          {getIdString(interview.applicationId).slice(-6).toUpperCase()}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {getStageDisplayName(interview.stage)}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {new Date(interview.scheduledDate).toLocaleString()}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded capitalize">
                            {interview.method}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={interview.status} />
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => {
                                setSelectedInterview(interview);
                                setIsFeedbackModalOpen(true);
                              }}
                              className="text-sm text-blue-600 hover:text-blue-800"
                            >
                              Add Feedback
                            </button>
                            {interview.status === 'scheduled' && (
                              <button 
                                onClick={() => handleCancelInterview(interview._id)}
                                className="text-sm text-red-600 hover:text-red-800"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {interviews.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500">
                          No interviews scheduled
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* ========== OFFERS TAB ========== */}
          {pipelineTab === 'offers' && (
            <Card 
              title="Offer Management"
              action={
                <button 
                  onClick={() => setIsOfferModalOpen(true)}
                  className="px-3 py-1.5 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-800"
                >
                  + Create Offer
                </button>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Application</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Role</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Salary</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Deadline</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Response</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {offers.map((offer) => (
                      <tr key={offer._id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium text-slate-900">
                          {getIdString(offer.applicationId).slice(-6).toUpperCase()}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{offer.role}</td>
                        <td className="py-3 px-4 text-slate-600">
                          ${offer.grossSalary.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {new Date(offer.deadline).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={offer.applicantResponse} />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={offer.finalStatus} />
                        </td>
                      </tr>
                    ))}
                    {offers.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500">
                          No offers created
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* ========== ANALYTICS TAB ========== */}
          {pipelineTab === 'analytics' && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <div className="text-center">
                  <p className="text-3xl font-bold text-slate-900">{applications.length}</p>
                  <p className="text-slate-600 mt-1">Total Applications</p>
                </div>
              </Card>
              <Card>
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">
                    {applications.filter(a => a.status === ApplicationStatus.HIRED).length}
                  </p>
                  <p className="text-slate-600 mt-1">Hired</p>
                </div>
              </Card>
              <Card>
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">
                    {jobs.filter(j => j.publishStatus === 'published').length}
                  </p>
                  <p className="text-slate-600 mt-1">Open Positions</p>
                </div>
              </Card>
              <Card>
                <div className="text-center">
                  <p className="text-3xl font-bold text-amber-600">
                    {interviews.filter(i => i.status === 'scheduled').length}
                  </p>
                  <p className="text-slate-600 mt-1">Pending Interviews</p>
                </div>
              </Card>
            </div>
          )}
        </div>
      )}

      {currentView === 'onboarding' && (
        <div className="space-y-6">
          <Card title="Onboarding Track">
            <div className="mb-4">
              <label className="block text-slate-700 mb-2">Select New Hire</label>
              <select className="w-full max-w-md px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Choose an employee...</option>
                <option value="emp001">Sarah Johnson - EMP001</option>
              </select>
            </div>

            <div className="mt-6 space-y-3">
              {mockOnboardingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${getStatusColor(task.category)}`}>
                      {getCategoryIcon(task.category)}
                    </div>
                    <div>
                      <p className="text-slate-900">{task.task}</p>
                      <p className="text-slate-600">Due: {task.dueDate}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={task.status} />
                    {task.status === 'Completed' && (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-800">Onboarding Progress</p>
                  <p className="text-green-600">3/3 tasks completed</p>
                </div>
                <div className="text-green-600">100%</div>
              </div>
              <div className="mt-3 w-full bg-green-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>
          </Card>
        </div>
      )}

      {currentView === 'offboarding' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              onClick={() => setIsOffboardingModalOpen(true)}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Start Offboarding
            </button>
          </div>

          <Card title="Active Offboarding Cases">
            <div className="space-y-4">
              {mockOffboardingCases.map((offboarding) => (
                <div
                  key={offboarding.id}
                  className="p-4 border border-slate-200 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-slate-900">{offboarding.employeeName}</h4>
                      <p className="text-slate-600">
                        {offboarding.type} - Last Day: {offboarding.lastWorkingDay}
                      </p>
                    </div>
                    <StatusBadge status={offboarding.status} />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full ${
                        offboarding.assetsRecovered ? 'bg-green-500' : 'bg-slate-300'
                      }`} />
                      <span className="text-slate-700">Assets Recovered</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full ${
                        offboarding.accessRevoked ? 'bg-green-500' : 'bg-slate-300'
                      }`} />
                      <span className="text-slate-700">Access Revoked</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full ${
                        offboarding.exitInterviewCompleted ? 'bg-green-500' : 'bg-slate-300'
                      }`} />
                      <span className="text-slate-700">Exit Interview</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Offboarding Wizard Modal */}
      <Modal
        isOpen={isOffboardingModalOpen}
        onClose={() => setIsOffboardingModalOpen(false)}
        title="Offboarding Wizard"
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-slate-700 mb-2">Select Employee</label>
            <select className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Choose an employee...</option>
              <option value="emp001">Sarah Johnson - EMP001</option>
              <option value="emp002">James Martinez - EMP002</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-700 mb-2">Type</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="type"
                  value="Resignation"
                  checked={offboardingForm.type === 'Resignation'}
                  onChange={(e) => setOffboardingForm({ ...offboardingForm, type: e.target.value as 'Resignation' })}
                  className="text-blue-600"
                />
                <span>Resignation</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="type"
                  value="Termination"
                  checked={offboardingForm.type === 'Termination'}
                  onChange={(e) => setOffboardingForm({ ...offboardingForm, type: e.target.value as 'Termination' })}
                  className="text-blue-600"
                />
                <span>Termination</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 mb-2">Last Working Day</label>
            <input
              type="date"
              value={offboardingForm.lastWorkingDay}
              onChange={(e) => setOffboardingForm({ ...offboardingForm, lastWorkingDay: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-slate-700 mb-2">Reason/Notes</label>
            <textarea
              value={offboardingForm.reason}
              onChange={(e) => setOffboardingForm({ ...offboardingForm, reason: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter reason for separation..."
            />
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-slate-900 mb-2">Offboarding Checklist</h4>
            <ul className="space-y-1 text-slate-700">
              <li>• Asset recovery (laptop, access cards, etc.)</li>
              <li>• Access revocation (email, systems, buildings)</li>
              <li>• Exit interview scheduling</li>
              <li>• Final payroll processing</li>
            </ul>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setIsOffboardingModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmitOffboarding}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Start Offboarding Process
            </button>
          </div>
        </div>
      </Modal>

      {/* Application Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Application Details"
        size="md"
      >
        {selectedApplication && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-500">Candidate ID</label>
                <p className="font-medium text-slate-900 font-mono text-lg">
                  {selectedApplication.candidateId ? getIdString(selectedApplication.candidateId).slice(-6).toUpperCase() : 'N/A'}
                </p>
                <p className="text-xs text-slate-400 mt-1 break-all">
                  Full: {selectedApplication.candidateId ? getIdString(selectedApplication.candidateId) : 'Not available'}
                </p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Current Stage</label>
                <p className="font-medium text-slate-900">{getStageDisplayName(selectedApplication.currentStage)}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Status</label>
                <StatusBadge status={selectedApplication.status} />
              </div>
              <div>
                <label className="text-sm text-slate-500">Applied Date</label>
                <p className="font-medium text-slate-900">{new Date(selectedApplication.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            {selectedApplication.status !== ApplicationStatus.REJECTED && selectedApplication.status !== ApplicationStatus.HIRED && (
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  onClick={() => {
                    setInterviewForm({
                      ...interviewForm,
                      applicationId: selectedApplication._id,
                    });
                    setIsDetailModalOpen(false);
                    setIsScheduleInterviewModalOpen(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Schedule Interview
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Template Modal */}
      <Modal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        title="Create Job Template"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
            <input
              type="text"
              value={templateForm.title}
              onChange={(e) => setTemplateForm({ ...templateForm, title: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Senior Software Engineer"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Department *</label>
            <input
              type="text"
              value={templateForm.department}
              onChange={(e) => setTemplateForm({ ...templateForm, department: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Engineering"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
              value={templateForm.description}
              onChange={(e) => setTemplateForm({ ...templateForm, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Job description..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Skills (comma-separated)</label>
            <input
              type="text"
              value={templateForm.skills}
              onChange={(e) => setTemplateForm({ ...templateForm, skills: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., JavaScript, React, Node.js"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Qualifications (comma-separated)</label>
            <input
              type="text"
              value={templateForm.qualifications}
              onChange={(e) => setTemplateForm({ ...templateForm, qualifications: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Bachelor's degree, 5+ years experience"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setIsTemplateModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateTemplate}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
            >
              Create Template
            </button>
          </div>
        </div>
      </Modal>

      {/* Job Requisition Modal */}
      <Modal
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
        title="Create Job Requisition"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Requisition ID *</label>
            <input
              type="text"
              value={jobForm.requisitionId}
              onChange={(e) => setJobForm({ ...jobForm, requisitionId: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., REQ-2024-001"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Template (Optional)</label>
            <select
              value={jobForm.templateId}
              onChange={(e) => setJobForm({ ...jobForm, templateId: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a template...</option>
              {templates.map((t) => (
                <option key={t._id} value={t._id}>{t.title} - {t.department}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Number of Openings *</label>
            <input
              type="number"
              min={1}
              value={jobForm.openings}
              onChange={(e) => setJobForm({ ...jobForm, openings: parseInt(e.target.value) || 1 })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
            <input
              type="text"
              value={jobForm.location}
              onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., New York, NY or Remote"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Hiring Manager ID *</label>
            <input
              type="text"
              value={jobForm.hiringManagerId}
              onChange={(e) => setJobForm({ ...jobForm, hiringManagerId: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={user?.id || 'Enter hiring manager ID'}
            />
            <p className="text-xs text-slate-500 mt-1">Your ID: {user?.id || 'Not logged in'}</p>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setIsJobModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateJob}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
            >
              Create Requisition
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Candidate/Application Modal */}
      <Modal
        isOpen={isCandidateModalOpen}
        onClose={() => setIsCandidateModalOpen(false)}
        title="Add Application"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Candidate ID *</label>
            <input
              type="text"
              value={candidateForm.candidateId}
              onChange={(e) => setCandidateForm({ ...candidateForm, candidateId: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 675b1234567890abcdef1234"
              pattern="[0-9a-fA-F]{24}"
            />
            <p className="text-xs text-slate-500 mt-1">
              Enter MongoDB ObjectId (24 hex characters)
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Job Requisition *</label>
            <select
              value={candidateForm.jobRequisitionId}
              onChange={(e) => setCandidateForm({ ...candidateForm, jobRequisitionId: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a job...</option>
              {jobs.filter(j => j.publishStatus === 'published').map((job) => (
                <option key={job._id} value={job._id}>
                  {job.requisitionId} - {job.openings} openings
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">
              Job ObjectId: {candidateForm.jobRequisitionId || 'Not selected'}
            </p>
          </div>
          <div className="p-4 bg-amber-50 border border-amber-300 rounded-lg">
            <p className="text-sm text-amber-900 font-medium mb-2">⚠️ Important:</p>
            <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
              <li>Candidate ID must be a valid <strong>MongoDB ObjectId</strong></li>
              <li>Format: 24 hexadecimal characters (0-9, a-f)</li>
              <li>Example: <code className="bg-amber-100 px-1 rounded">675b1234567890abcdef1234</code></li>
              <li>NOT human-readable IDs like "CAND001" or "REQ-2025-003"</li>
            </ul>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setIsCandidateModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateApplication}
              disabled={!candidateForm.candidateId || !candidateForm.jobRequisitionId}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Application
            </button>
          </div>
        </div>
      </Modal>

      {/* Schedule Interview Modal */}
      <Modal
        isOpen={isScheduleInterviewModalOpen}
        onClose={() => setIsScheduleInterviewModalOpen(false)}
        title="Schedule Interview"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Application ID</label>
            <input
              type="text"
              value={interviewForm.applicationId}
              disabled
              className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Interview Stage *</label>
            <select
              value={interviewForm.stage}
              onChange={(e) => setInterviewForm({ ...interviewForm, stage: e.target.value as ApplicationStage })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value={ApplicationStage.SCREENING}>Screening</option>
              <option value={ApplicationStage.DEPARTMENT_INTERVIEW}>Department Interview</option>
              <option value={ApplicationStage.HR_INTERVIEW}>HR Interview</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Scheduled Date & Time *</label>
            <input
              type="datetime-local"
              value={interviewForm.scheduledDate}
              onChange={(e) => setInterviewForm({ ...interviewForm, scheduledDate: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Interview Method *</label>
            <select
              value={interviewForm.method}
              onChange={(e) => setInterviewForm({ ...interviewForm, method: e.target.value as InterviewMethod })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value={InterviewMethod.VIDEO}>Video Call</option>
              <option value={InterviewMethod.ONSITE}>On-site</option>
              <option value={InterviewMethod.PHONE}>Phone</option>
            </select>
          </div>
          {interviewForm.method === InterviewMethod.VIDEO && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Video Link</label>
              <input
                type="url"
                value={interviewForm.videoLink}
                onChange={(e) => setInterviewForm({ ...interviewForm, videoLink: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="https://meet.google.com/xxx or https://zoom.us/j/xxx"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Interview Panel (Optional)</label>
            <input
              type="text"
              value={interviewForm.panel}
              onChange={(e) => setInterviewForm({ ...interviewForm, panel: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Enter interviewer ObjectIds separated by commas"
            />
            <p className="text-xs text-slate-500 mt-1">
              e.g., 675b1234567890abcdef1234, 675b9876543210fedcba4321
            </p>
            <p className="text-xs text-amber-600 mt-1">
              <strong>Note:</strong> Feedback can only be submitted by interviewers in this panel.
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setIsScheduleInterviewModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleScheduleInterview}
              disabled={!interviewForm.applicationId || !interviewForm.scheduledDate}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Schedule Interview
            </button>
          </div>
        </div>
      </Modal>

      {/* Feedback Modal */}
      <Modal
        isOpen={isFeedbackModalOpen}
        onClose={() => {
          setIsFeedbackModalOpen(false);
          setSelectedInterview(null);
          setFeedbackForm({ interviewerId: '', score: 50, comments: '' });
        }}
        title="Submit Interview Feedback"
        size="md"
      >
        {selectedInterview && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Interview Details</label>
              <div className="p-3 bg-slate-50 rounded-lg space-y-2">
                <p className="text-sm text-slate-600">
                  Application: <span className="font-medium">{getIdString(selectedInterview.applicationId).slice(-6).toUpperCase()}</span>
                </p>
                <p className="text-sm text-slate-600">
                  Stage: <span className="font-medium">{getStageDisplayName(selectedInterview.stage)}</span>
                </p>
                <p className="text-sm text-slate-600">
                  Date: <span className="font-medium">{new Date(selectedInterview.scheduledDate).toLocaleString()}</span>
                </p>
                {selectedInterview.panel && selectedInterview.panel.length > 0 && (
                  <div className="pt-2 border-t border-slate-200">
                    <p className="text-sm text-slate-600 font-medium mb-1">Interview Panel:</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedInterview.panel.map((panelId, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded font-mono">
                          {getIdString(panelId).slice(-6).toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Interviewer ID *</label>
              <input
                type="text"
                value={feedbackForm.interviewerId}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, interviewerId: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Enter interviewer MongoDB ObjectId (must be in panel above)"
              />
              <p className="text-xs text-slate-500 mt-1">
                Your ID: {user?.id || 'Not logged in - will use placeholder'}
              </p>
              <p className="text-xs text-amber-600 mt-1">
                <strong>Note:</strong> Must be one of the panel members listed above.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Score (0-100) *</label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={feedbackForm.score}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, score: parseInt(e.target.value) })}
                  className="flex-1"
                />
                <span className="text-lg font-medium text-slate-900 w-12 text-center">
                  {feedbackForm.score}
                </span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Comments</label>
              <textarea
                value={feedbackForm.comments}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, comments: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your feedback comments..."
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => {
                  setIsFeedbackModalOpen(false);
                  setSelectedInterview(null);
                  setFeedbackForm({ interviewerId: '', score: 50, comments: '' });
                }}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitFeedback}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Submit Feedback
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Offer Modal */}
      <Modal
        isOpen={isOfferModalOpen}
        onClose={() => {
          setIsOfferModalOpen(false);
          setOfferForm({
            applicationId: '',
            grossSalary: 0,
            signingBonus: 0,
            benefits: '',
            offerExpiry: '',
          });
        }}
        title="Create Offer"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Application *</label>
            <select
              value={offerForm.applicationId}
              onChange={(e) => setOfferForm({ ...offerForm, applicationId: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select an application...</option>
              {applications
                .filter(a => a.status === ApplicationStatus.IN_PROCESS || a.currentStage === ApplicationStage.OFFER)
                .map((app) => (
                  <option key={app._id} value={app._id}>
                    Candidate: {getIdString(app.candidateId).slice(-6).toUpperCase()} - {getStageDisplayName(app.currentStage)}
                  </option>
                ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">
              Only showing applications in process or at offer stage
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Gross Salary *</label>
            <input
              type="number"
              min={0}
              value={offerForm.grossSalary}
              onChange={(e) => setOfferForm({ ...offerForm, grossSalary: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 75000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Signing Bonus (Optional)</label>
            <input
              type="number"
              min={0}
              value={offerForm.signingBonus}
              onChange={(e) => setOfferForm({ ...offerForm, signingBonus: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 5000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Benefits (Optional)</label>
            <textarea
              value={offerForm.benefits}
              onChange={(e) => setOfferForm({ ...offerForm, benefits: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Health insurance, 401k, etc."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Offer Expiry Date (Optional)</label>
            <input
              type="date"
              value={offerForm.offerExpiry}
              onChange={(e) => setOfferForm({ ...offerForm, offerExpiry: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => {
                setIsOfferModalOpen(false);
                setOfferForm({
                  applicationId: '',
                  grossSalary: 0,
                  signingBonus: 0,
                  benefits: '',
                  offerExpiry: '',
                });
              }}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateOffer}
              disabled={!offerForm.applicationId || !offerForm.grossSalary}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Offer
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}