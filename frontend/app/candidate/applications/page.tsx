'use client'

import { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import RouteGuard from '../../../components/RouteGuard';
import { recruitmentApi } from '../../../services/api';
import { Briefcase, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface CandidateApplication {
  _id: string;
  jobRequisition?: {
    _id: string;
    title?: string;
    location?: string;
    department?: string;
  };
  requisition?: {
    _id: string;
    title?: string;
    location?: string;
    department?: string;
  };
  currentStage?: string;
  stage?: string;
  status: string;
  appliedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  pending: { color: 'bg-amber-100 text-amber-700', icon: <Clock className="w-4 h-4" /> },
  screening: { color: 'bg-blue-100 text-blue-700', icon: <AlertCircle className="w-4 h-4" /> },
  interview: { color: 'bg-purple-100 text-purple-700', icon: <Briefcase className="w-4 h-4" /> },
  offer: { color: 'bg-green-100 text-green-700', icon: <CheckCircle className="w-4 h-4" /> },
  hired: { color: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle className="w-4 h-4" /> },
  rejected: { color: 'bg-red-100 text-red-700', icon: <XCircle className="w-4 h-4" /> },
};

export default function CandidateApplications() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      // In a real implementation, this would fetch only the logged-in candidate's applications
      const response = await recruitmentApi.applications.getAll();
      // Filter to only show current user's applications (mock - in real app this would be server-side)
      const myApps = response.data.filter((app: any) => 
        app.candidateId === user?.id || app.candidate?._id === user?.id
      ).map((app: any): CandidateApplication => ({
        _id: app._id,
        jobRequisition: app.jobRequisition || app.requisition,
        requisition: app.requisition || app.jobRequisition,
        currentStage: app.currentStage || app.stage,
        stage: app.stage || app.currentStage,
        status: app.status,
        appliedAt: app.appliedAt || app.createdAt,
        createdAt: app.createdAt,
        updatedAt: app.updatedAt,
      }));
      setApplications(myApps);
    } catch (err: any) {
      console.error('Failed to fetch applications:', err);
      setError('Unable to load your applications. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusDisplay = (status: string) => {
    const config = statusConfig[status.toLowerCase()] || statusConfig.pending;
    return config;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <RouteGuard requiredRoles={['Job Candidate']}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
          <p className="text-slate-500 mt-1">Track the status of your job applications</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {error}
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="font-semibold text-slate-900 mb-2">No Applications Yet</h3>
            <p className="text-slate-500">
              You haven't applied to any positions yet. Check out our open positions and apply!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => {
              const statusDisplay = getStatusDisplay(app.status);
              const requisition = app.jobRequisition || app.requisition;
              const stage = app.stage || app.currentStage;
              const appliedDate = app.appliedAt || app.createdAt;
              return (
                <div
                  key={app._id}
                  className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {requisition?.title || 'Position'}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">
                        {requisition?.department} • {requisition?.location}
                      </p>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${statusDisplay.color}`}>
                      {statusDisplay.icon}
                      <span className="capitalize">{app.status}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500">
                    <div>
                      <span className="font-medium">Stage:</span>{' '}
                      <span className="capitalize">{stage?.replace(/_/g, ' ')}</span>
                    </div>
                    <div>
                      Applied on {formatDate(appliedDate)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </RouteGuard>
  );
}
