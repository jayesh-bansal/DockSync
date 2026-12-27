import { AppDataSource } from '../config/data-source';
import { Booking } from '../entities/Booking';
import { CarrierCompany } from '../entities/CarrierCompany';
import { DockSlot } from '../entities/DockSlot';
import { Review } from '../entities/Review';
import {
  ArrivalOutcome,
  BookingStatus,
  CarrierApprovalStatus,
  DockSlotStatus,
  ReviewDirection,
} from '../types/enums';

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

export async function getAdminDashboard(): Promise<AdminDashboardMetrics> {
  const slots = await AppDataSource.getRepository(DockSlot).find({
    relations: ['facility'],
    order: { slotStart: 'ASC' },
  });

  const activeSlots = slots.filter((s) => s.status !== DockSlotStatus.CANCELLED);
  const totalCapacity = activeSlots.reduce((sum, s) => sum + s.capacity, 0);
  const totalBooked = activeSlots.reduce((sum, s) => sum + s.bookedCount, 0);
  const overallDockUsagePercent =
    totalCapacity > 0 ? Number(((totalBooked / totalCapacity) * 100).toFixed(1)) : 0;

  const facilityMap = new Map<string, FacilityUsageSummary>();
  for (const s of activeSlots) {
    const existing = facilityMap.get(s.facilityId) ?? {
      facilityId: s.facilityId,
      facilityName: s.facility?.name ?? 'Unknown Warehouse',
      city: s.facility?.city ?? null,
      slotCount: 0,
      totalCapacity: 0,
      totalBooked: 0,
      usagePercent: 0,
    };
    existing.slotCount += 1;
    existing.totalCapacity += s.capacity;
    existing.totalBooked += s.bookedCount;
    existing.usagePercent =
      existing.totalCapacity > 0
        ? Number(((existing.totalBooked / existing.totalCapacity) * 100).toFixed(1))
        : 0;
    facilityMap.set(s.facilityId, existing);
  }

  const slotUsageBreakdown: SlotUsageDetail[] = activeSlots.map((s) => ({
    slotId: s.id,
    title: s.title,
    facilityName: s.facility?.name ?? 'Unknown Warehouse',
    dockType: s.dockType,
    slotStart: s.slotStart.toISOString(),
    slotEnd: s.slotEnd.toISOString(),
    bookedCount: s.bookedCount,
    capacity: s.capacity,
    usagePercent: s.capacity > 0 ? Number(((s.bookedCount / s.capacity) * 100).toFixed(1)) : 0,
    status: s.status,
  }));

  const statusRows = await AppDataSource.getRepository(Booking)
    .createQueryBuilder('booking')
    .select('booking.status', 'status')
    .addSelect('COUNT(*)', 'count')
    .groupBy('booking.status')
    .getRawMany<{ status: string; count: string }>();

  const bookingsByStatus: Record<string, number> = {};
  let totalBookings = 0;
  for (const row of statusRows) {
    const count = Number(row.count);
    bookingsByStatus[row.status] = count;
    totalBookings += count;
  }

  const pendingCarrierApprovals = await AppDataSource.getRepository(CarrierCompany).count({
    where: { approvalStatus: CarrierApprovalStatus.PENDING },
  });

  const reportedReviewsCount = await AppDataSource.getRepository(Review).count({
    where: { isReported: true },
  });

  const noShowRows = await AppDataSource.getRepository(Booking)
    .createQueryBuilder('booking')
    .innerJoin('booking.carrierCompany', 'company')
    .select('company.id', 'carrierCompanyId')
    .addSelect('company.name', 'name')
    .addSelect('COUNT(*)', 'noShowCount')
    .where('booking.arrivalOutcome = :noShow', { noShow: ArrivalOutcome.NO_SHOW })
    .groupBy('company.id')
    .addGroupBy('company.name')
    .orderBy('COUNT(*)', 'DESC')
    .limit(5)
    .getRawMany<{ carrierCompanyId: string; name: string; noShowCount: string }>();

  return {
    overallDockUsagePercent,
    totalBookings,
    bookingsByStatus,
    pendingCarrierApprovals,
    reportedReviewsCount,
    topNoShowCarriers: noShowRows.map((r) => ({
      carrierCompanyId: r.carrierCompanyId,
      name: r.name,
      noShowCount: Number(r.noShowCount),
    })),
    usageByFacility: Array.from(facilityMap.values()).sort(
      (a, b) => b.usagePercent - a.usagePercent,
    ),
    slotUsageBreakdown,
  };
}

export async function getDockManagerDashboard(
  facilityId: string,
): Promise<DockManagerDashboardMetrics> {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setUTCHours(0, 0, 0, 0);
  const endOfTwoWeeks = new Date(startOfToday);
  endOfTwoWeeks.setUTCDate(endOfTwoWeeks.getUTCDate() + 14);
  const endOfToday = new Date(startOfToday);
  endOfToday.setUTCDate(endOfToday.getUTCDate() + 1);

  const slots = await AppDataSource.getRepository(DockSlot)
    .createQueryBuilder('slot')
    .where('slot.facilityId = :facilityId', { facilityId })
    .andWhere('slot.slotStart < :end AND slot.slotEnd >= :start', {
      start: startOfToday,
      end: endOfTwoWeeks,
    })
    .andWhere('slot.status != :cancelled', { cancelled: DockSlotStatus.CANCELLED })
    .getMany();

  const byDay = new Map<string, { capacityPosted: number; capacityUsed: number }>();
  for (let i = 0; i < 14; i += 1) {
    const dayStart = new Date(startOfToday);
    dayStart.setUTCDate(dayStart.getUTCDate() + i);
    const dayEnd = new Date(dayStart);
    dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);
    const key = dayStart.toISOString().slice(0, 10);

    let capacityPosted = 0;
    let capacityUsed = 0;
    for (const slot of slots) {
      // Count a slot on every calendar day between its opening and closing dates
      if (slot.slotStart < dayEnd && slot.slotEnd >= dayStart) {
        capacityPosted += slot.capacity;
        capacityUsed += slot.bookedCount;
      }
    }
    byDay.set(key, { capacityPosted, capacityUsed });
  }

  const pendingApprovalCount = await AppDataSource.getRepository(Booking)
    .createQueryBuilder('booking')
    .innerJoin('booking.dockSlot', 'slot')
    .where('slot.facilityId = :facilityId', { facilityId })
    .andWhere('booking.status = :status', { status: BookingStatus.REQUESTED })
    .getCount();

  const todaysBookings = await AppDataSource.getRepository(Booking)
    .createQueryBuilder('booking')
    .innerJoinAndSelect('booking.dockSlot', 'slot')
    .leftJoinAndSelect('booking.carrierCompany', 'carrierCompany')
    .leftJoin('booking.requestedBy', 'requestedBy')
    .addSelect(['requestedBy.id', 'requestedBy.fullName'])
    .where('slot.facilityId = :facilityId', { facilityId })
    .andWhere('booking.status = :status', { status: BookingStatus.APPROVED })
    .andWhere('slot.slotStart >= :start AND slot.slotStart < :end', {
      start: startOfToday,
      end: endOfToday,
    })
    .orderBy('slot.slotStart', 'ASC')
    .getMany();

  const recentReviews = await AppDataSource.getRepository(Review)
    .createQueryBuilder('review')
    .innerJoin('review.booking', 'booking')
    .innerJoin('booking.dockSlot', 'slot')
    .innerJoin('review.author', 'author')
    .addSelect(['author.id', 'author.fullName'])
    .where('slot.facilityId = :facilityId', { facilityId })
    .andWhere('review.direction = :direction', {
      direction: ReviewDirection.CARRIER_REVIEWS_FACILITY,
    })
    .orderBy('review.createdAt', 'DESC')
    .limit(5)
    .getMany();

  const avgReviewRow = await AppDataSource.getRepository(Review)
    .createQueryBuilder('review')
    .innerJoin('review.booking', 'booking')
    .innerJoin('booking.dockSlot', 'slot')
    .select('AVG(review.rating)', 'avgRating')
    .where('slot.facilityId = :facilityId', { facilityId })
    .andWhere('review.direction = :direction', {
      direction: ReviewDirection.CARRIER_REVIEWS_FACILITY,
    })
    .getRawOne<{ avgRating: string | null }>();

  const facilityReliabilityScore = avgReviewRow?.avgRating
    ? Number(((Number(avgReviewRow.avgRating) / 5) * 100).toFixed(1))
    : null;

  return {
    twoWeekCalendar: Array.from(byDay.entries()).map(([date, stats]) => ({
      date,
      ...stats,
    })),
    pendingApprovalCount,
    todaysExpectedArrivals: todaysBookings.map((b) => ({
      bookingId: b.id,
      referenceNumber: b.referenceNumber,
      slotTitle: b.dockSlot.title,
      slotStart: b.dockSlot.slotStart.toISOString(),
      vehicleRegistration: b.vehicleRegistration,
      carrierName: b.carrierCompany?.name ?? 'Unknown Carrier',
      contactName: b.requestedBy?.fullName ?? '—',
    })),
    facilityReliabilityScore,
    recentReviews: recentReviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
      isReported: r.isReported,
      authorName: r.author?.fullName ?? 'Carrier representative',
    })),
  };
}

export async function getCarrierDashboard(
  carrierCompanyId: string,
): Promise<CarrierDashboardMetrics> {
  const company = await AppDataSource.getRepository(CarrierCompany).findOne({
    where: { id: carrierCompanyId },
  });

  const now = new Date();
  const bookingRepo = AppDataSource.getRepository(Booking);

  const upcomingConfirmed = await bookingRepo
    .createQueryBuilder('booking')
    .innerJoinAndSelect('booking.dockSlot', 'slot')
    .innerJoinAndSelect('slot.facility', 'facility')
    .where('booking.carrierCompanyId = :carrierCompanyId', { carrierCompanyId })
    .andWhere('booking.status = :status', { status: BookingStatus.APPROVED })
    .andWhere('slot.slotEnd >= :now', { now })
    .orderBy('slot.slotStart', 'ASC')
    .getMany();

  const pendingRequestCount = await bookingRepo.count({
    where: { carrierCompanyId, status: BookingStatus.REQUESTED },
  });

  const pastBookingsCount = await bookingRepo
    .createQueryBuilder('booking')
    .where('booking.carrierCompanyId = :carrierCompanyId', { carrierCompanyId })
    .andWhere('booking.status IN (:...statuses)', {
      statuses: [BookingStatus.COMPLETED, BookingStatus.NO_SHOW, BookingStatus.CANCELLED],
    })
    .getCount();

  return {
    upcomingConfirmedCount: upcomingConfirmed.length,
    upcomingConfirmed: upcomingConfirmed.map((b) => ({
      bookingId: b.id,
      referenceNumber: b.referenceNumber,
      slotTitle: b.dockSlot.title,
      slotStart: b.dockSlot.slotStart.toISOString(),
      slotEnd: b.dockSlot.slotEnd.toISOString(),
      facilityName: b.dockSlot.facility.name,
      facilityAddress: b.dockSlot.facility.address,
    })),
    pendingRequestCount,
    onTimeScore: company?.reliabilityScore ? Number(company.reliabilityScore) : null,
    pastBookingsCount,
  };
}
