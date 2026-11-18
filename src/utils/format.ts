import type { ComplaintCategory, ComplaintPriority, ComplaintStatus } from '../types';

export const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
  ROADS_POTHOLES: 'Roads & Potholes',
  GARBAGE_COLLECTION: 'Garbage Collection',
  STREETLIGHTS: 'Streetlights',
  WATER_LEAKAGE: 'Water Leakage',
  DRAINAGE: 'Drainage',
  PUBLIC_SANITATION: 'Public Sanitation',
  OTHER: 'Other Civic Issues',
};

export const CATEGORY_DESCRIPTIONS: Record<ComplaintCategory, string> = {
  ROADS_POTHOLES: 'Damaged asphalt, sunken road patches, broken footpaths, and missing signage.',
  GARBAGE_COLLECTION: 'Missed household pickups, overflowing public bins, and illegal dumping.',
  STREETLIGHTS: 'Non-functional street lamps, flickering poles, and dark pedestrian zones.',
  WATER_LEAKAGE: 'Burst supply mains, leaking valves, and low-pressure neighborhood lines.',
  DRAINAGE: 'Blocked storm drains, waterlogged intersections, and broken drain covers.',
  PUBLIC_SANITATION: 'Public restroom upkeep, open sewage spills, and vector control requests.',
  OTHER: 'Fallen branches, damaged park benches, and general municipal maintenance.',
};

export const STATUS_LABELS: Record<ComplaintStatus, string> = {
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

export const STATUS_STYLES: Record<ComplaintStatus, string> = {
  SUBMITTED: 'text-slate-700 bg-slate-100 border-slate-200',
  UNDER_REVIEW: 'text-blue-800 bg-blue-50 border-blue-200',
  ASSIGNED: 'text-indigo-800 bg-indigo-50 border-indigo-200',
  IN_PROGRESS: 'text-amber-800 bg-amber-50 border-amber-200',
  RESOLVED: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  REJECTED: 'text-red-800 bg-red-50 border-red-200',
};

export const PRIORITY_LABELS: Record<ComplaintPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
};

export const PRIORITY_STYLES: Record<ComplaintPriority, string> = {
  LOW: 'text-slate-600',
  MEDIUM: 'text-blue-800',
  HIGH: 'text-amber-700 font-semibold',
  URGENT: 'text-red-700 font-semibold',
};

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getOpenStreetMapUrl(lat?: number, lng?: number): string | null {
  if (lat == null || lng == null) return null;
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;
}
