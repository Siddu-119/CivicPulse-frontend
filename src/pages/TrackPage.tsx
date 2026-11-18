import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, ExternalLink, MapPin, Search } from 'lucide-react';
import { api, resolveAssetUrl } from '../services/api';
import type { Complaint } from '../types';
import { CATEGORY_LABELS, formatDateTime, getOpenStreetMapUrl, STATUS_LABELS } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';

export function TrackPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryCode = searchParams.get('code') || '';
  const [code, setCode] = useState(queryCode);
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookup = async (targetCode: string) => {
    if (!targetCode.trim()) return;
    setLoading(true);
    setError('');
    setComplaint(null);
    try {
      const data = await api.trackComplaint(targetCode);
      setComplaint(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Complaint not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (queryCode) {
      lookup(queryCode);
    }
  }, [queryCode]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSearchParams({ code: code.trim() });
    lookup(code.trim());
  };

  const osmUrl = complaint ? getOpenStreetMapUrl(complaint.latitude, complaint.longitude) : null;
  const imageUrl = complaint ? resolveAssetUrl(complaint.imagePath) : undefined;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-950">Track Civic Complaint</h1>
        <p className="text-sm text-slate-600">
          Look up any complaint by its CivicPulse tracking ID to view crew assignment and official status history.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter tracking ID (e.g. CP-2026-8F4A21)"
            className="w-full pl-10 pr-4 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg disabled:opacity-50"
        >
          {loading ? 'Checking...' : 'Track Issue'}
        </button>
      </form>

      {error && (
        <div className="p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {error}
        </div>
      )}

      {complaint && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-900">{complaint.trackingCode}</span>
                <span>·</span>
                <span>{CATEGORY_LABELS[complaint.category]}</span>
                <span>·</span>
                <span>Filed {formatDateTime(complaint.createdAt)}</span>
              </div>
              <h2 className="text-xl font-bold text-slate-950 mt-1">{complaint.title}</h2>
            </div>
            <StatusBadge status={complaint.status} />
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">{complaint.description}</p>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-slate-400" />
              {complaint.address}
              {complaint.ward ? ` (${complaint.ward})` : ''}
            </span>
            {osmUrl && (
              <a
                href={osmUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-blue-700 hover:underline"
              >
                Map Coordinates <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {complaint.assignment && (
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="inline-flex items-center gap-2 font-semibold text-slate-900">
                <Building2 className="w-4 h-4 text-emerald-700" />
                <span>{complaint.assignment.department}</span>
                <span className="text-slate-400">·</span>
                <span className="font-normal text-slate-700">{complaint.assignment.teamName}</span>
              </div>
              {complaint.assignment.officerName && (
                <span className="text-slate-600">Lead: {complaint.assignment.officerName}</span>
              )}
            </div>
          )}

          {imageUrl && (
            <img
              src={imageUrl}
              alt={complaint.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-80 object-cover rounded-lg border border-slate-200"
            />
          )}

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-semibold text-slate-950">Status Timeline</h3>
            {complaint.updates.map((upd) => (
              <div key={upd.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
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
      )}
    </div>
  );
}
