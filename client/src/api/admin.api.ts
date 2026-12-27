import {
  CarrierApprovalStatus,
  CarrierCompany,
  Facility,
  Review,
  ReviewDirection,
  User,
  UserRole,
} from '../types/domain';
import { http } from './http';

export interface FacilityUsageSummary {
  facilityId: string;
  facilityName: string;
  city: string | null;
  slotCount: number;
  totalCapacity: number;
  totalBooked: number;
  usagePercent: number;
}

export interface SlotUsageDetail {
  slotId: string;
  title: string;
  facilityName: string;
  dockType: string;
  slotStart: string;
  slotEnd: string;
  bookedCount: number;
  capacity: number;
  usagePercent: number;
  status: string;
}

export interface AdminDashboardMetrics {
  overallDockUsagePercent: number;
  totalBookings: number;
  bookingsByStatus: Record<string, number>;
  pendingCarrierApprovals: number;
  reportedReviewsCount: number;
  topNoShowCarriers: Array<{ carrierCompanyId: string; name: string; noShowCount: number }>;
  usageByFacility: FacilityUsageSummary[];
  slotUsageBreakdown: SlotUsageDetail[];
}

export interface DockManagerDashboardMetrics {
  twoWeekCalendar: Array<{ date: string; capacityPosted: number; capacityUsed: number }>;
  pendingApprovalCount: number;
  todaysExpectedArrivals: Array<{
    bookingId: string;
    referenceNumber: string;
    slotTitle: string;
    slotStart: string;
    vehicleRegistration: string | null;
    carrierName: string;
    contactName: string;
  }>;
  facilityReliabilityScore: number | null;
  recentReviews: Array<{
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    isReported: boolean;
    authorName: string;
  }>;
}

export interface CarrierDashboardMetrics {
  upcomingConfirmedCount: number;
  upcomingConfirmed: Array<{
    bookingId: string;
    referenceNumber: string;
    slotTitle: string;
    slotStart: string;
    slotEnd: string;
    facilityName: string;
    facilityAddress: string | null;
  }>;
  pendingRequestCount: number;
  onTimeScore: number | null;
  pastBookingsCount: number;
}

export interface ReportedReviewDetail {
  id: string;
  bookingId: string;
  referenceNumber: string;
  slotTitle: string;
  facilityName: string;
  carrierName: string;
  authorName: string;
  direction: string;
  rating: number;
  comment: string | null;
  reportedAt: string | null;
  createdAt: string;
}

export async function getAdminDashboard(): Promise<AdminDashboardMetrics> {
  const { data } = await http.get<AdminDashboardMetrics>('/dashboard/admin');
  return data;
}

export async function getManagerDashboard(): Promise<DockManagerDashboardMetrics> {
  const { data } = await http.get<DockManagerDashboardMetrics>('/dashboard/manager');
  return data;
}

export async function getCarrierDashboard(): Promise<CarrierDashboardMetrics> {
  const { data } = await http.get<CarrierDashboardMetrics>('/dashboard/carrier');
  return data;
}

export async function listFacilities(): Promise<Facility[]> {
  const { data } = await http.get<Facility[]>('/admin/facilities');
  return data;
}

export async function createFacility(payload: Partial<Facility>): Promise<Facility> {
  const { data } = await http.post<Facility>('/admin/facilities', payload);
  return data;
}

export async function updateFacility(id: string, payload: Partial<Facility>): Promise<Facility> {
  const { data } = await http.patch<Facility>(`/admin/facilities/${id}`, payload);
  return data;
}

export async function listCarrierCompanies(): Promise<CarrierCompany[]> {
  const { data } = await http.get<CarrierCompany[]>('/admin/carriers');
  return data;
}

export async function createCarrierCompany(payload: {
  name: string;
  registrationNumber?: string;
}): Promise<CarrierCompany> {
  const { data } = await http.post<CarrierCompany>('/admin/carriers', payload);
  return data;
}

export async function updateCarrierCompany(
  id: string,
  payload: { name?: string; registrationNumber?: string | null },
): Promise<CarrierCompany> {
  const { data } = await http.patch<CarrierCompany>(`/admin/carriers/${id}`, payload);
  return data;
}

export async function updateCarrierApproval(
  id: string,
  approvalStatus: CarrierApprovalStatus,
): Promise<CarrierCompany> {
  const { data } = await http.patch<CarrierCompany>(`/admin/carriers/${id}/approval`, {
    approvalStatus,
  });
  return data;
}

export async function listUsers(role?: UserRole): Promise<User[]> {
  const { data } = await http.get<User[]>('/admin/users', {
    params: role ? { role } : undefined,
  });
  return data;
}

export async function toggleUserActive(userId: string, isActive: boolean): Promise<User> {
  const { data } = await http.patch<User>(`/admin/users/${userId}/active`, { isActive });
  return data;
}

export async function createReview(payload: {
  bookingId: string;
  direction: ReviewDirection;
  rating: number;
  comment?: string;
}): Promise<Review> {
  const { data } = await http.post<Review>('/reviews', payload);
  return data;
}

export async function reportReview(reviewId: string): Promise<void> {
  await http.post(`/reviews/${reviewId}/report`);
}

export async function listReportedReviews(): Promise<ReportedReviewDetail[]> {
  const { data } = await http.get<ReportedReviewDetail[]>('/admin/reviews/reported');
  return data;
}

export async function dismissReportedReview(reviewId: string): Promise<void> {
  await http.patch(`/admin/reviews/${reviewId}/dismiss`);
}

export async function deleteReview(reviewId: string): Promise<void> {
  await http.delete(`/admin/reviews/${reviewId}`);
}
