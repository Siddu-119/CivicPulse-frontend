import { useEffect, useState } from 'react';
import { Search, Star } from 'lucide-react';
import { api } from '../services/api';
import type {
  AdminDashboardStats,
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
} from '../types';
import {
  CATEGORY_LABELS,
  formatDateTime,
  PRIORITY_LABELS,
  PRIORITY_STYLES,
} from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { ComplaintDetailModal } from '../components/ComplaintDetailModal';

const STATUS_TABS: Array<{ value: ComplaintStatus | ''; label: string }> = [
  { value: '', label: 'All' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'REJECTED', label: 'Rejected' },
];

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<AdminDashboardStats | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | ''>('');
  const [categoryFilter, setCategoryFilter] = useState<ComplaintCategory | ''>('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Complaint | null>(null);

  const loadDashboard = () => {
    api.getAdminDashboard().then(setDashboard).catch(() => {});
  };

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminComplaints({
        status: statusFilter,
        category: categoryFilter,
        search,
        page,
        size: 12,
      });
      setComplaints(res.items);
      setTotalPages(res.totalPages);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    loadComplaints();
  }, [page, statusFilter, categoryFilter, search]);

  const handleUpdated = (updated: Complaint) => {
    setComplaints((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setSelected(updated);
    loadDashboard();
  };

  const maxCategoryCount = dashboard
    ? Math.max(1, ...Object.values(dashboard.categoryBreakdown))
    : 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Municipal Admin Console</h1>
        <p className="text-sm text-slate-600">
          Monitor city-wide complaint analytics, assign field teams, update statuses, and review citizen feedback.
        </p>
      </div>

      {dashboard && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Total Complaints</p>
              <p className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">{dashboard.totalComplaints}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Pending Review</p>
              <p className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">{dashboard.pendingComplaints}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">In Progress / Assigned</p>
              <p className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
                {dashboard.assignedComplaints + dashboard.inProgressComplaints}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Resolved</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">{dashboard.resolvedComplaints}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 md:col-span-1">
              <p className="text-xs text-slate-500">Average Rating</p>
              <p className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">
                {dashboard.averageRating > 0 ? `${dashboard.averageRating} / 5` : '—'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-950">Complaints by Category</h2>
              <div className="space-y-3">
                {(Object.keys(CATEGORY_LABELS) as ComplaintCategory[]).map((cat) => {
                  const count = dashboard.categoryBreakdown[cat] ?? 0;
                  const pct = Math.round((count / maxCategoryCount) * 100);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{CATEGORY_LABELS[cat]}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">{count}</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-slate-900 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-950">Recent Citizen Feedback</h2>
              {dashboard.recentFeedback.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  Citizen ratings will appear here once complaints are resolved and reviewed.
                </p>
              ) : (
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {dashboard.recentFeedback.map((fb) => (
                    <div key={fb.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-slate-800">{fb.trackingCode}</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-600 tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          {fb.rating} / 5
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-900 truncate">{fb.complaintTitle}</p>
                      {fb.comment && <p className="text-xs text-slate-600">{fb.comment}</p>}
                      <p className="text-[11px] text-slate-400">
                        {fb.citizenName} · {formatDateTime(fb.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.label}
              onClick={() => { setStatusFilter(tab.value); setPage(0); }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                statusFilter === tab.value
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              placeholder="Search tracking code, title, ward, address, citizen..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value as ComplaintCategory | ''); setPage(0); }}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="">All Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading municipal queue...</div>
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No complaints match your active filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Tracking ID</th>
                  <th className="py-3 px-4">Complaint & Location</th>
                  <th className="py-3 px-4">Citizen</th>
                  <th className="py-3 px-4">Assigned Team</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Filed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {complaints.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelected(c)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {c.trackingCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900">{c.title}</p>
                      <p className="text-xs text-slate-500 truncate max-w-xs">
                        {CATEGORY_LABELS[c.category]} · {c.ward || c.address}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">{c.citizenName}</td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {c.assignment ? `${c.assignment.department} (${c.assignment.teamName})` : 'Unassigned'}
                    </td>
                    <td className={`py-3.5 px-4 text-xs whitespace-nowrap ${PRIORITY_STYLES[c.priority]}`}>
                      {PRIORITY_LABELS[c.priority]}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatDateTime(c.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="border-t border-slate-200 px-4 py-3 flex items-center justify-between text-xs text-slate-600">
            <span className="tabular-nums">
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 border border-slate-300 rounded-md disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 border border-slate-300 rounded-md disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <ComplaintDetailModal
          complaint={selected}
          mode="admin"
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}
