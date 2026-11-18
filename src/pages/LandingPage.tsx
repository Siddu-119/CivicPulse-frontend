import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Construction,
  Droplets,
  Lightbulb,
  MapPin,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Waves,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import type { Complaint, ComplaintCategory, PublicStats } from '../types';
import { CATEGORY_DESCRIPTIONS, CATEGORY_LABELS, formatShortDate } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { ComplaintDetailModal } from '../components/ComplaintDetailModal';

const CATEGORY_ICONS: Record<ComplaintCategory, typeof Construction> = {
  ROADS_POTHOLES: Construction,
  GARBAGE_COLLECTION: Trash2,
  STREETLIGHTS: Lightbulb,
  WATER_LEAKAGE: Droplets,
  DRAINAGE: Waves,
  PUBLIC_SANITATION: Sparkles,
  OTHER: ShieldAlert,
};

export function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trackingCode, setTrackingCode] = useState('');
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [recentIssues, setRecentIssues] = useState<Complaint[]>([]);
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    api.getPublicStats().then(setStats).catch(() => {});
    api.getPublicRecentComplaints().then(setRecentIssues).catch(() => {});
  }, []);

  const handleTrack = (e: FormEvent) => {
    e.preventDefault();
    if (!trackingCode.trim()) return;
    navigate(`/track?code=${encodeURIComponent(trackingCode.trim())}`);
  };

  const primaryHref = user?.role === 'ADMIN' ? '/admin' : user ? '/citizen' : '/auth?mode=register';
  const primaryLabel = user?.role === 'ADMIN' ? 'Open Admin Console' : user ? 'Open Citizen Portal' : 'Register as Citizen';

  return (
    <div className="space-y-16 pb-8">
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Report. Track. Resolve. Build Better Cities.
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 leading-[1.12] max-w-xl">
                Direct civic reporting built for faster municipal resolution.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-lg">
                CivicPulse connects residents with city engineering, sanitation, and utility teams. File geo-tagged reports with photos, receive live status timelines, and hold public works accountable.
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={primaryHref}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>{primaryLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {!user && (
                  <Link
                    to="/auth"
                    className="px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Sign In
                  </Link>
                )}
              </div>

              <form onSubmit={handleTrack} className="pt-2 flex flex-col sm:flex-row gap-2.5 max-w-lg">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value)}
                    placeholder="Track complaint ID (e.g. CP-2026-...)"
                    className="w-full pl-10 pr-3 py-2.5 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  Track Status
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-6">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/hero_civic_city_1795005200581.jpg"
                alt="Modern municipal civic plaza"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-72 sm:h-96 lg:h-full object-cover rounded-xl border border-slate-200 bg-slate-100"
              />
            ) : (
              <div className="w-full h-72 sm:h-96 lg:h-full rounded-xl border border-slate-200 bg-slate-900 text-white p-8 flex flex-col justify-end">
                <p className="text-xs font-mono text-emerald-400">CIVICPULSE OPERATIONS</p>
                <p className="text-xl font-bold mt-2">Unified Civic Resolution Network</p>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 bg-slate-50/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-slate-500">Total Reports Filed</p>
              <p className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">
                {stats ? stats.totalComplaints : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Active In Progress</p>
              <p className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">
                {stats ? stats.activeComplaints : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Issues Resolved</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
                {stats ? stats.resolvedComplaints : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Citizen Satisfaction</p>
              <p className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">
                {stats && stats.averageRating > 0 ? `${stats.averageRating} / 5` : 'No ratings yet'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-950">How CivicPulse Works</h2>
          <p className="text-sm text-slate-600">
            Every grievance follows an auditable municipal lifecycle from citizen submission to field completion.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5">
            <h3 className="text-base font-bold text-slate-950">01. Capture & Submit</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Select the civic category, attach photographic evidence, capture your browser GPS coordinates or street address, and receive a unique tracking code immediately.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5">
            <h3 className="text-base font-bold text-slate-950">02. Triage & Dispatch</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Municipal administrators verify location details, assign the responsible city engineering or sanitation crew, and log official progress remarks.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5">
            <h3 className="text-base font-bold text-slate-950">03. Resolve & Rate</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Follow every milestone in real time via your tracking timeline and submit a 1–5 star quality rating once municipal repairs are complete.
            </p>
          </div>
        </div>
      </section>

      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-950">Municipal Service Categories</h2>
          <p className="text-sm text-slate-600">
            Reports are routed directly to specialized city operations teams across seven civic domains.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(Object.keys(CATEGORY_LABELS) as ComplaintCategory[]).map((cat) => {
            const Icon = CATEGORY_ICONS[cat];
            return (
              <div key={cat} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
                <Icon className="w-5 h-5 text-emerald-700" />
                <h3 className="text-sm font-bold text-slate-950">{CATEGORY_LABELS[cat]}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{CATEGORY_DESCRIPTIONS[cat]}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <h2 className="text-xl font-bold text-slate-950">Recent Public Reports</h2>
          <Link to="/track" className="text-xs font-semibold text-slate-700 hover:text-slate-950">
            Search by Tracking Code →
          </Link>
        </div>

        {recentIssues.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            No civic reports logged yet. Register a citizen account to submit the first report.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentIssues.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelected(item)}
                className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 space-y-3 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-800">{item.trackingCode}</span>
                  <StatusBadge status={item.status} />
                </div>
                <h3 className="text-sm font-bold text-slate-950 line-clamp-1">{item.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 truncate max-w-[60%]">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.ward || item.address}</span>
                  </span>
                  <span className="tabular-nums shrink-0">{formatShortDate(item.createdAt)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <ComplaintDetailModal
          complaint={selected}
          mode="public"
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
