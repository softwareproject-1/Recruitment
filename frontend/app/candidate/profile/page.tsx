'use client'

import { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import RouteGuard from '../../../components/RouteGuard';
import { User, Mail, Phone, FileText, Upload } from 'lucide-react';

export default function CandidateProfile() {
  const { user } = useAuth();

  return (
    <RouteGuard requiredRoles={['Job Candidate']}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
          <p className="text-slate-500 mt-1">Manage your candidate profile and resume</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-8">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-white text-2xl font-bold">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <div className="text-white">
                <h2 className="text-2xl font-bold">
                  {user?.firstName} {user?.lastName}
                </h2>
                <p className="text-white/80">Job Candidate</p>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="p-6 space-y-6">
            {/* Contact Information */}
            <div>
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                  <Mail className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">Work Email</p>
                    <p className="text-sm font-medium text-slate-900">
                      {user?.workEmail || 'Not provided'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                  <Mail className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">Personal Email</p>
                    <p className="text-sm font-medium text-slate-900">
                      {user?.personalEmail || 'Not provided'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Resume Section */}
            <div>
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Resume / CV
              </h3>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
                <Upload className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600 mb-2">
                  Drag and drop your resume here, or click to upload
                </p>
                <p className="text-sm text-slate-400">
                  Supports PDF, DOC, DOCX (max 5MB)
                </p>
                <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Upload Resume
                </button>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">💡 Profile Tips</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Keep your resume updated with your latest experience</li>
                <li>• Make sure your contact information is accurate</li>
                <li>• A complete profile increases your chances of getting noticed</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </RouteGuard>
  );
}
