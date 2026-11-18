import { useState, type FormEvent } from 'react';
import { Building2, ExternalLink, ImageOff, MapPin, Star, UserCheck, X } from 'lucide-react';
import { api, resolveAssetUrl } from '../services/api';
import type { Complaint, ComplaintStatus } from '../types';
import {
  CATEGORY_LABELS,
  formatDateTime,
  getOpenStreetMapUrl,
  PRIORITY_LABELS,
  PRIORITY_STYLES,
  STATUS_LABELS,
} from '../utils/format';
import { StatusBadge } from './StatusBadge';

interface Props {
  complaint: Complaint;
  mode: 'citizen' | 'admin' | 'public';
  onClose: () => void;
  onUpdated?: (updated: Complaint) => void;
}

export function ComplaintDetailModal({ complaint, mode, onClose, onUpdated }: Props) {
  const [adminTab, setAdminTab] = useState<'status' | 'assign'>('status');
  const [status, setStatus] = useState<ComplaintStatus>(complaint.status);
  const [remark, setRemark] = useState('');

  const [department, setDepartment] = useState(complaint.assignment?.department || '');
  const [teamName, setTeamName] = useState(complaint.assignment?.teamName || '');
  const [officerName, setOfficerName] = useState(complaint.assignment?.officerName || '');
  const [officerContact, setOfficerContact] = useState(complaint.assignment?.officerContact || '');
  const [notes, setNotes] = useState(complaint.assignment?.notes || '');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  const imageUrl = resolveAssetUrl(complaint.imagePath);
  const osmUrl = getOpenStreetMapUrl(complaint.latitude, complaint.longitude);

  const handleStatusUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const updated = await api.updateComplaintStatus(complaint.id, { status, remark });
      setRemark('');
      onUpdated?.(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const updated = await api.assignComplaint(complaint.id, {
        department,
        teamName,
        officerName,
        officerContact,
        notes,
      });
      setStatus(updated.status);
      onUpdated?.(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const feedback = await api.submitFeedback(complaint.id, { rating, comment });
      onUpdated?.({ ...complaint, feedback });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-slate-900">{complaint.trackingCode}</span>
              <span aria-hidden="true">·</span>
              <span>{CATEGORY_LABELS[complaint.category]}</span>
              <span aria-hidden="true">·</span>
              <span className={PRIORITY_STYLES[complaint.priority]}>
                {PRIORITY_LABELS[complaint.priority]} Priority
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-950 mt-1">{complaint.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <StatusBadge status={complaint.status} />
            <div className="text-xs text-slate-500 tabular-nums">
              Filed {formatDateTime(complaint.createdAt)} · Updated {formatDateTime(complaint.updatedAt)}
            </div>
          </div>

          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</h3>
                <p className="mt-1.5 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {complaint.description}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Location</h3>
                <div className="mt-1.5 text-sm text-slate-700 space-y-1">
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{complaint.address}</span>
                  </p>
                  {complaint.landmark && (
                    <p className="text-xs text-slate-500 pl-5">Landmark: {complaint.landmark}</p>
                  )}
                  {complaint.ward && (
                    <p className="text-xs text-slate-500 pl-5">Ward: {complaint.ward}</p>
                  )}
                  {osmUrl && (
                    <a
                      href={osmUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 pl-5 text-xs font-medium text-blue-700 hover:underline font-mono"
                    >
                      {complaint.latitude?.toFixed(5)}, {complaint.longitude?.toFixed(5)}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {complaint.assignment && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                    <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{complaint.assignment.department}</span>
                  </div>
                  <p className="text-xs text-slate-700">Team: {complaint.assignment.teamName}</p>
                  {complaint.assignment.officerName && (
                    <p className="text-xs text-slate-600 inline-flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {complaint.assignment.officerName}
                        {complaint.assignment.officerContact ? ` (${complaint.assignment.officerContact})` : ''}
                      </span>
                    </p>
                  )}
                </div>
              )}

              {mode === 'admin' && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reporter</h3>
                  <p className="mt-1 text-sm font-medium text-slate-900">{complaint.citizenName}</p>
                  <p className="text-xs text-slate-500">
                    {complaint.citizenEmail}
                    {complaint.citizenPhone ? ` · ${complaint.citizenPhone}` : ''}
                  </p>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Attached Photograph
              </h3>
              {imageUrl && !imgError ? (
                <img
                  src={imageUrl}
                  alt={complaint.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-60 object-cover rounded-lg border border-slate-200 bg-slate-100"
                />
              ) : (
                <div className="w-full h-60 rounded-lg border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
                  <ImageOff className="w-5 h-5" />
                  <span>{imageUrl ? 'Image unavailable' : 'No photograph attached'}</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Status & Update Timeline</h3>
            <div className="space-y-2.5">
              {complaint.updates.map((upd) => (
                <div key={upd.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900">{STATUS_LABELS[upd.status]}</span>
                    <span className="text-slate-500 tabular-nums">
                      {upd.updatedByName} · {formatDateTime(upd.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{upd.remark}</p>
                </div>
              ))}
            </div>
          </div>

          {complaint.feedback && (
            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Citizen Feedback</h3>
              <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-lg">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < complaint.feedback!.rating ? 'fill-amber-500' : 'text-slate-300'}`}
                    />
                  ))}
                  <span className="ml-2 text-xs font-semibold text-slate-900">
                    {complaint.feedback.rating} / 5
                  </span>
                </div>
                {complaint.feedback.comment && (
                  <p className="mt-2 text-sm text-slate-700">{complaint.feedback.comment}</p>
                )}
              </div>
            </div>
          )}

          {mode === 'citizen' && complaint.status === 'RESOLVED' && !complaint.feedback && (
            <form onSubmit={handleFeedbackSubmit} className="pt-4 border-t border-slate-100 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Submit Resolution Feedback</h3>
              <div className="flex flex-wrap items-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      rating === value
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {value} Star{value > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your feedback on the quality and timeliness of the repair..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </form>
          )}

          {mode === 'admin' && (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setAdminTab('status')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    adminTab === 'status' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Update Status & Remarks
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab('assign')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    adminTab === 'assign' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Assign Municipal Team
                </button>
              </div>

              {adminTab === 'status' ? (
                <form onSubmit={handleStatusUpdate} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Workflow Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="SUBMITTED">Submitted</option>
                      <option value="UNDER_REVIEW">Under Review</option>
                      <option value="ASSIGNED">Assigned</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Official Remark</label>
                    <textarea
                      required
                      rows={3}
                      value={remark}
                      onChange={(e) => setRemark(e.target.value)}
                      placeholder="Log inspection findings, dispatch notes, or completion summary..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg disabled:opacity-50"
                  >
                    {submitting ? 'Saving...' : 'Save Status Update'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleAssignSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Municipal Department</label>
                      <input
                        type="text"
                        required
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="e.g., Public Works & Roads"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Field Team Name</label>
                      <input
                        type="text"
                        required
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="e.g., Ward 14 Rapid Repair Crew"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Lead Officer (Optional)</label>
                      <input
                        type="text"
                        value={officerName}
                        onChange={(e) => setOfficerName(e.target.value)}
                        placeholder="e.g., R. Kulkarni"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Officer Contact (Optional)</label>
                      <input
                        type="text"
                        value={officerContact}
                        onChange={(e) => setOfficerContact(e.target.value)}
                        placeholder="+91 98000 12345"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Dispatch Instructions</label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Priority site instructions for field crew..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg disabled:opacity-50"
                  >
                    {submitting ? 'Assigning...' : 'Assign Team'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
