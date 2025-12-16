'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import RouteGuard from '../../components/RouteGuard';
import { Briefcase, User, FileText, Clock, ClipboardCheck } from 'lucide-react';
import Link from 'next/link';

export default function CandidateDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  // Redirect non-candidates away
  useEffect(() => {
    if (!isLoading && user) {
      const isCandidate = user.roles.some(r => r.toLowerCase() === 'job candidate');
      if (!isCandidate) {
        router.replace('/');
      }
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-slate-500 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <RouteGuard requiredRoles={['Job Candidate']}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {user?.firstName || 'Candidate'}!
          </h1>
          <p className="text-slate-500 mt-1">
            Track your job applications and manage your profile
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* My Applications Card */}
          <Link
            href="/candidate/applications"
            className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">My Applications</h3>
                <p className="text-sm text-slate-500">View and track your job applications</p>
              </div>
            </div>
          </Link>

          {/* My Profile Card */}
          <Link
            href="/candidate/profile"
            className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                <User className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">My Profile</h3>
                <p className="text-sm text-slate-500">Update your profile and resume</p>
              </div>
            </div>
          </Link>

          {/* My Onboarding Card */}
          <Link
            href="/candidate/onboarding"
            className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                <ClipboardCheck className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">My Onboarding</h3>
                <p className="text-sm text-slate-500">View and complete onboarding tasks</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Application Status Overview */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Quick Tips</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <FileText className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-slate-900">Keep your profile updated</p>
                <p className="text-sm text-slate-500">Make sure your resume and contact information are current</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <p className="font-medium text-slate-900">Check regularly for updates</p>
                <p className="text-sm text-slate-500">Applications are reviewed by our HR team and you'll be notified of any changes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RouteGuard>
  );
}
