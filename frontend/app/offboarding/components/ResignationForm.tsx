'use client'

import { useState, useEffect } from 'react';
import { Modal } from '../../../components/Modal';
import { offboardingApi } from '../../../services/api';
import { FileText, Calendar, MessageSquare } from 'lucide-react';

interface ResignationFormProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onSuccess: () => void;
  onError: (message: string) => void;
}

export function ResignationForm({
  isOpen,
  onClose,
  userId,
  onSuccess,
  onError,
}: ResignationFormProps) {
  const [formData, setFormData] = useState({
    employeeId: userId,
    contractId: '',
    reason: '',
    requestedLastDay: '',
    comments: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update employeeId when userId changes (e.g., after auth loads)
  useEffect(() => {
    if (userId && userId !== formData.employeeId) {
      setFormData(prev => ({ ...prev, employeeId: userId }));
    }
  }, [userId]);

  // Reset form when modal opens to ensure fresh user ID
  useEffect(() => {
    if (isOpen && userId) {
      setFormData(prev => ({ ...prev, employeeId: userId }));
    }
  }, [isOpen, userId]);

  const handleSubmit = async () => {
    if (!formData.reason) {
      onError('Please provide a reason for your resignation');
      return;
    }

    // Use userId if employeeId is empty
    const employeeId = formData.employeeId || userId;
    if (!employeeId) {
      onError('Employee ID is required. Please ensure you are logged in.');
      return;
    }

    console.log('Submitting resignation with employeeId:', employeeId);

    setIsSubmitting(true);
    try {
      const response = await offboardingApi.resignation.create({
        employeeId: employeeId,
        contractId: formData.contractId || employeeId, // Use employee ID if no contract
        reason: formData.reason,
        requestedLastDay: formData.requestedLastDay || undefined,
        comments: formData.comments || undefined,
      });
      
      console.log('Resignation created successfully:', response.data);
      onSuccess();
      onClose();
      setFormData({
        employeeId: userId,
        contractId: '',
        reason: '',
        requestedLastDay: '',
        comments: '',
      });
    } catch (err: any) {
      console.error('Resignation creation failed:', err.response?.data || err.message);
      onError(err.response?.data?.message || 'Failed to submit resignation request');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate minimum date (today)
  const today = new Date().toISOString().split('T')[0];
  
  // Calculate suggested date (2 weeks from today - standard notice period)
  const twoWeeksFromNow = new Date();
  twoWeeksFromNow.setDate(twoWeeksFromNow.getDate() + 14);
  const suggestedDate = twoWeeksFromNow.toISOString().split('T')[0];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Resignation Request"
      size="md"
    >
      <div className="space-y-6">
        {/* Info Banner */}
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800">Resignation Notice</p>
              <p className="text-sm text-amber-700">
                Your resignation request will be reviewed by HR. Standard notice period is 2 weeks.
                Please ensure you provide a clear reason for your resignation.
              </p>
            </div>
          </div>
        </div>

        {/* Employee ID (pre-filled but editable for demo) */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Employee ID
          </label>
          <input
            type="text"
            value={formData.employeeId}
            onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 font-mono text-sm"
            placeholder="Your Employee ID (MongoDB ObjectId)"
          />
          <p className="text-xs text-slate-500 mt-1">
            Pre-filled with your user ID. Update if needed.
          </p>
        </div>

        {/* Contract ID (Optional) */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Contract ID (Optional)
          </label>
          <input
            type="text"
            value={formData.contractId}
            onChange={(e) => setFormData({ ...formData, contractId: e.target.value })}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 font-mono text-sm"
            placeholder="Enter your contract ID if known"
          />
        </div>

        {/* Reason */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Reason for Resignation *
          </label>
          <textarea
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            rows={4}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500"
            placeholder="Please explain your reason for resigning..."
          />
          <p className="text-xs text-slate-500 mt-1">
            Common reasons: Career change, relocation, personal reasons, new opportunity, etc.
          </p>
        </div>

        {/* Requested Last Working Day */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            <Calendar className="w-4 h-4 inline mr-1" />
            Requested Last Working Day
          </label>
          <input
            type="date"
            value={formData.requestedLastDay}
            onChange={(e) => setFormData({ ...formData, requestedLastDay: e.target.value })}
            min={today}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500"
          />
          <p className="text-xs text-slate-500 mt-1">
            Suggested: {suggestedDate} (2 weeks notice). HR may adjust this based on company policy.
          </p>
        </div>

        {/* Additional Comments */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            <MessageSquare className="w-4 h-4 inline mr-1" />
            Additional Comments
          </label>
          <textarea
            value={formData.comments}
            onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
            rows={2}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500"
            placeholder="Any additional information you'd like to share..."
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !formData.reason}
            className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Resignation'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
