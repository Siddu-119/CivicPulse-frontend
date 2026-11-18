export type Role = 'CITIZEN' | 'ADMIN';

export type ComplaintCategory =
  | 'ROADS_POTHOLES'
  | 'GARBAGE_COLLECTION'
  | 'STREETLIGHTS'
  | 'WATER_LEAKAGE'
  | 'DRAINAGE'
  | 'PUBLIC_SANITATION'
  | 'OTHER';

export type ComplaintPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'REJECTED';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  ward?: string;
  role: Role;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Assignment {
  id: number;
  department: string;
  teamName: string;
  officerName?: string;
  officerContact?: string;
  notes?: string;
  assignedByName: string;
  assignedAt: string;
  updatedAt: string;
}

export interface ComplaintUpdate {
  id: number;
  status: ComplaintStatus;
  remark: string;
  updatedByName: string;
  createdAt: string;
}

export interface Feedback {
  id: number;
  rating: number;
  comment?: string;
  citizenName: string;
  trackingCode: string;
  complaintTitle: string;
  createdAt: string;
}

export interface Complaint {
  id: number;
  trackingCode: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  address: string;
  landmark?: string;
  ward?: string;
  latitude?: number;
  longitude?: number;
  imagePath?: string;
  citizenName: string;
  citizenEmail?: string;
  citizenPhone?: string;
  createdAt: string;
  updatedAt: string;
  assignment?: Assignment;
  updates: ComplaintUpdate[];
  feedback?: Feedback;
}

export interface PagedResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface AdminDashboardStats {
  totalComplaints: number;
  pendingComplaints: number;
  assignedComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  rejectedComplaints: number;
  averageRating: number;
  categoryBreakdown: Record<string, number>;
  recentFeedback: Feedback[];
}

export interface PublicStats {
  totalComplaints: number;
  resolvedComplaints: number;
  activeComplaints: number;
  averageRating: number;
}
