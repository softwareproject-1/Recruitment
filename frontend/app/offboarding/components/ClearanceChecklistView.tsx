'use client'

import { useState } from 'react';
import { offboardingApi } from '../../../services/api';
import { ClearanceChecklist, ApprovalStatus } from '../../../lib/types';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Building2, 
  Package, 
  CreditCard,
  Plus,
  Trash2,
} from 'lucide-react';

interface ClearanceChecklistViewProps {
  checklist: ClearanceChecklist;
  userId: string;
  onUpdate: () => void;
  onError: (message: string) => void;
}

const departmentIcons: Record<string, React.ReactNode> = {
  'IT': <Building2 className="w-4 h-4" />,
  'Finance': <Building2 className="w-4 h-4" />,
  'Facilities': <Building2 className="w-4 h-4" />,
  'HR': <Building2 className="w-4 h-4" />,
  'Line Manager': <Building2 className="w-4 h-4" />,
};

function getStatusIcon(status: ApprovalStatus) {
  switch (status) {
    case ApprovalStatus.APPROVED:
      return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    case ApprovalStatus.REJECTED:
      return <XCircle className="w-5 h-5 text-red-600" />;
    default:
      return <Clock className="w-5 h-5 text-yellow-600" />;
  }
}

function getStatusColor(status: ApprovalStatus): string {
  switch (status) {
    case ApprovalStatus.APPROVED:
      return 'bg-green-50 border-green-200';
    case ApprovalStatus.REJECTED:
      return 'bg-red-50 border-red-200';
    default:
      return 'bg-yellow-50 border-yellow-200';
  }
}

export function ClearanceChecklistView({
  checklist,
  userId,
  onUpdate,
  onError,
}: ClearanceChecklistViewProps) {
  const [isAddingEquipment, setIsAddingEquipment] = useState(false);
  const [newEquipmentName, setNewEquipmentName] = useState('');
  const [signOffComments, setSignOffComments] = useState<Record<string, string>>({});

  // Calculate progress
  const totalDepartments = checklist.items.length;
  const approvedDepartments = checklist.items.filter(item => item.status === ApprovalStatus.APPROVED).length;
  const totalEquipment = checklist.equipmentList.length;
  const returnedEquipment = checklist.equipmentList.filter(item => item.returned).length;
  const progressPercentage = totalDepartments > 0 
    ? Math.round((approvedDepartments / totalDepartments) * 100) 
    : 0;

  // Handle department sign-off
  const handleSignOff = async (department: string, status: ApprovalStatus) => {
    try {
      await offboardingApi.clearance.departmentSignOff(checklist._id, userId, {
        department,
        status,
        comments: signOffComments[department] || undefined,
      });
      onUpdate();
    } catch (err: any) {
      onError(err.response?.data?.message || 'Failed to update sign-off');
    }
  };

  // Handle equipment return
  const handleEquipmentReturn = async (equipmentId: string, returned: boolean) => {
    try {
      await offboardingApi.clearance.updateEquipmentReturn(checklist._id, {
        equipmentId,
        returned,
        condition: returned ? 'Good' : undefined,
      });
      onUpdate();
    } catch (err: any) {
      onError(err.response?.data?.message || 'Failed to update equipment status');
    }
  };

  // Handle access card return
  const handleAccessCardReturn = async (returned: boolean) => {
    try {
      await offboardingApi.clearance.updateAccessCardReturn(checklist._id, {
        returned,
      });
      onUpdate();
    } catch (err: any) {
      onError(err.response?.data?.message || 'Failed to update access card status');
    }
  };

  // Add new equipment
  const handleAddEquipment = async () => {
    if (!newEquipmentName.trim()) return;
    try {
      await offboardingApi.checklist.addEquipment(checklist._id, {
        equipment: [{ name: newEquipmentName.trim() }],
      });
      setNewEquipmentName('');
      setIsAddingEquipment(false);
      onUpdate();
    } catch (err: any) {
      onError(err.response?.data?.message || 'Failed to add equipment');
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <div className="p-4 bg-slate-50 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-700">Clearance Progress</span>
          <span className="text-sm font-bold text-slate-900">{progressPercentage}%</span>
        </div>
        <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-green-600 transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-500">
          <span>{approvedDepartments} of {totalDepartments} departments cleared</span>
          <span>{returnedEquipment} of {totalEquipment} items returned</span>
        </div>
      </div>

      {/* Department Sign-offs - OFF-010 */}
      <div>
        <h4 className="font-medium text-slate-900 mb-3 flex items-center gap-2">
          <Building2 className="w-5 h-5" />
          Department Sign-offs
        </h4>
        <div className="space-y-3">
          {checklist.items.map((item, index) => (
            <div 
              key={index}
              className={`p-4 border rounded-lg ${getStatusColor(item.status)}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(item.status)}
                  <div>
                    <p className="font-medium text-slate-900">{item.department}</p>
                    {item.comments && (
                      <p className="text-sm text-slate-600">{item.comments}</p>
                    )}
                    {item.updatedAt && (
                      <p className="text-xs text-slate-500">
                        Updated: {new Date(item.updatedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
                
                {item.status === ApprovalStatus.PENDING && (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Comments..."
                      value={signOffComments[item.department] || ''}
                      onChange={(e) => setSignOffComments({
                        ...signOffComments,
                        [item.department]: e.target.value,
                      })}
                      className="px-2 py-1 text-sm border border-slate-300 rounded"
                    />
                    <button
                      onClick={() => handleSignOff(item.department, ApprovalStatus.APPROVED)}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleSignOff(item.department, ApprovalStatus.REJECTED)}
                      className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Equipment Return - OFF-006 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-medium text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5" />
            Equipment Return
          </h4>
          <button
            onClick={() => setIsAddingEquipment(true)}
            className="flex items-center gap-1 px-3 py-1 text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Item
          </button>
        </div>

        {isAddingEquipment && (
          <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg flex gap-2">
            <input
              type="text"
              value={newEquipmentName}
              onChange={(e) => setNewEquipmentName(e.target.value)}
              placeholder="Equipment name (e.g., Laptop, Phone)"
              className="flex-1 px-3 py-1 border border-slate-300 rounded"
            />
            <button
              onClick={handleAddEquipment}
              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Add
            </button>
            <button
              onClick={() => {
                setIsAddingEquipment(false);
                setNewEquipmentName('');
              }}
              className="px-3 py-1 border border-slate-300 text-slate-700 rounded hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        {checklist.equipmentList.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-4">
            No equipment items added yet
          </p>
        ) : (
          <div className="space-y-2">
            {checklist.equipmentList.map((item, index) => (
              <div 
                key={item.equipmentId || index}
                className={`flex items-center justify-between p-3 border rounded-lg ${
                  item.returned ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={item.returned}
                    onChange={(e) => handleEquipmentReturn(
                      item.equipmentId || `item-${index}`,
                      e.target.checked
                    )}
                    className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
                  />
                  <div>
                    <p className={`font-medium ${item.returned ? 'text-green-700 line-through' : 'text-slate-900'}`}>
                      {item.name}
                    </p>
                    {item.condition && (
                      <p className="text-xs text-slate-500">Condition: {item.condition}</p>
                    )}
                  </div>
                </div>
                {item.returned && <CheckCircle2 className="w-5 h-5 text-green-600" />}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Access Card Return */}
      <div>
        <h4 className="font-medium text-slate-900 mb-3 flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Access Card
        </h4>
        <div 
          className={`flex items-center justify-between p-4 border rounded-lg ${
            checklist.cardReturned ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={checklist.cardReturned}
              onChange={(e) => handleAccessCardReturn(e.target.checked)}
              className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
            />
            <p className={`font-medium ${checklist.cardReturned ? 'text-green-700' : 'text-slate-900'}`}>
              Employee Access Card / ID Badge
            </p>
          </div>
          {checklist.cardReturned ? (
            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
              Returned
            </span>
          ) : (
            <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded">
              Pending
            </span>
          )}
        </div>
      </div>

      {/* Overall Status */}
      {progressPercentage === 100 && checklist.cardReturned && returnedEquipment === totalEquipment && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-green-600" />
            <div>
              <p className="font-medium text-green-800">Clearance Complete</p>
              <p className="text-sm text-green-700">
                All departments have signed off, and all items have been returned.
                This case is ready for final settlement.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
