import { Not } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import {
  getCachedSlotSearch,
  invalidateSlotSearchCache,
  setCachedSlotSearch,
} from '../config/redis';
import { DockSlot } from '../entities/DockSlot';
import { Facility } from '../entities/Facility';
import { Booking } from '../entities/Booking';
import { BookingStatus, DockSlotStatus } from '../types/enums';
import { CreateSlotInput, SearchSlotsQuery, UpdateSlotInput } from '../validators/slot.validator';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors';

export interface PaginatedSlots {
  items: DockSlot[];
  total: number;
  page: number;
  limit: number;
}

function getLocalTimeHHMM(date: Date, timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
    const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
    return `${hour}:${minute}`;
  } catch {
    return date.toISOString().slice(11, 16);
  }
}

function ensureWithinOperatingHours(slotStart: Date, slotEnd: Date, facility: Facility): void {
  if (!facility.operatingHoursStart || !facility.operatingHoursEnd) {
    return;
  }
  const startLocal = getLocalTimeHHMM(slotStart, facility.timezone);
  const endLocal = getLocalTimeHHMM(slotEnd, facility.timezone);
  if (
    startLocal < facility.operatingHoursStart ||
    endLocal > facility.operatingHoursEnd
  ) {
    throw badRequest(
      `Slot window (${startLocal}–${endLocal} ${facility.timezone}) must be within facility operating hours (${facility.operatingHoursStart}–${facility.operatingHoursEnd})`,
    );
  }
}

async function ensureNoOverlap(
  facilityId: string,
  title: string,
  slotStart: Date,
  slotEnd: Date,
  excludeSlotId?: string,
): Promise<void> {
  const qb = AppDataSource.getRepository(DockSlot)
    .createQueryBuilder('slot')
    .where('slot.facilityId = :facilityId', { facilityId })
    .andWhere('LOWER(slot.title) = LOWER(:title)', { title: title.trim() })
    .andWhere('slot.status != :cancelled', { cancelled: DockSlotStatus.CANCELLED })
    .andWhere('slot.slotStart < :slotEnd AND slot.slotEnd > :slotStart', {
      slotStart,
      slotEnd,
    });

  if (excludeSlotId) {
    qb.andWhere('slot.id != :excludeSlotId', { excludeSlotId });
  }

  const overlapping = await qb.getOne();
  if (overlapping) {
    throw conflict(
      `Overlapping slot "${overlapping.title}" already exists during this time window at your facility`,
    );
  }
}

export async function createSlot(
  managerId: string,
  facilityId: string,
  input: CreateSlotInput,
  photoUrl?: string | null,
): Promise<DockSlot> {
  const slotStart = new Date(input.slotStart);
  const slotEnd = new Date(input.slotEnd);

  if (Number.isNaN(slotStart.getTime()) || Number.isNaN(slotEnd.getTime())) {
    throw badRequest('Invalid slotStart or slotEnd date');
  }
  if (slotEnd <= slotStart) {
    throw badRequest('slotEnd must be strictly after slotStart');
  }

  const facility = await AppDataSource.getRepository(Facility).findOne({
    where: { id: facilityId },
  });
  if (!facility || !facility.isActive) {
    throw notFound('Assigned facility not found or inactive');
  }

  ensureWithinOperatingHours(slotStart, slotEnd, facility);
  await ensureNoOverlap(facilityId, input.title, slotStart, slotEnd);

  const slotRepo = AppDataSource.getRepository(DockSlot);
  const slot = slotRepo.create({
    title: input.title.trim(),
    description: input.description ?? null,
    slotStart,
    slotEnd,
    dockType: input.dockType,
    capacity: input.capacity,
    bookedCount: 0,
    status: input.status ?? DockSlotStatus.DRAFT,
    photoUrl: photoUrl ?? null,
    facilityId,
    publishedById: managerId,
  });

  const saved = await slotRepo.save(slot);
  if (saved.status === DockSlotStatus.PUBLISHED) {
    await invalidateSlotSearchCache();
  }
  return saved;
}

export async function publishSlot(slotId: string, facilityId: string): Promise<DockSlot> {
  const slotRepo = AppDataSource.getRepository(DockSlot);
  const slot = await slotRepo.findOne({ where: { id: slotId } });

  if (!slot) {
    throw notFound('Dock slot not found');
  }
  if (slot.facilityId !== facilityId) {
    throw forbidden('You can only publish slots belonging to your own facility');
  }
  if (slot.status === DockSlotStatus.PUBLISHED) {
    return slot;
  }
  if (slot.status !== DockSlotStatus.DRAFT) {
    throw badRequest(`Cannot publish a slot in ${slot.status} status`);
  }

  await ensureNoOverlap(facilityId, slot.title, slot.slotStart, slot.slotEnd, slot.id);

  slot.status = DockSlotStatus.PUBLISHED;
  const saved = await slotRepo.save(slot);
  await invalidateSlotSearchCache();
  return saved;
}

export async function updateSlot(
  slotId: string,
  facilityId: string,
  input: UpdateSlotInput,
  photoUrl?: string | null,
): Promise<DockSlot> {
  const slotRepo = AppDataSource.getRepository(DockSlot);
  const slot = await slotRepo.findOne({
    where: { id: slotId },
    relations: ['facility'],
  });

  if (!slot) {
    throw notFound('Dock slot not found');
  }
  if (slot.facilityId !== facilityId) {
    throw forbidden('You can only edit slots belonging to your own facility');
  }

  // Slot lock rule: cannot edit once a booking is approved against it
  const approvedCount = await AppDataSource.getRepository(Booking).count({
    where: { dockSlotId: slotId, status: BookingStatus.APPROVED },
  });
  if (approvedCount > 0) {
    throw conflict(
      'Slot is locked because it has approved bookings. Cancel those bookings first before editing.',
    );
  }

  const nextStart = input.slotStart ? new Date(input.slotStart) : slot.slotStart;
  const nextEnd = input.slotEnd ? new Date(input.slotEnd) : slot.slotEnd;
  const nextTitle = input.title ? input.title.trim() : slot.title;

  if (nextEnd <= nextStart) {
    throw badRequest('slotEnd must be strictly after slotStart');
  }
  if (input.capacity !== undefined && input.capacity < slot.bookedCount) {
    throw badRequest('capacity cannot be reduced below current bookedCount');
  }

  if (slot.facility) {
    ensureWithinOperatingHours(nextStart, nextEnd, slot.facility);
  }
  await ensureNoOverlap(facilityId, nextTitle, nextStart, nextEnd, slot.id);

  slot.title = nextTitle;
  if (input.description !== undefined) slot.description = input.description ?? null;
  slot.slotStart = nextStart;
  slot.slotEnd = nextEnd;
  if (input.dockType !== undefined) slot.dockType = input.dockType;
  if (input.capacity !== undefined) slot.capacity = input.capacity;
  if (input.status !== undefined) slot.status = input.status;
  if (photoUrl !== undefined) slot.photoUrl = photoUrl;

  const saved = await slotRepo.save(slot);
  await invalidateSlotSearchCache();
  return saved;
}

export async function deleteSlot(slotId: string, facilityId: string): Promise<void> {
  const slotRepo = AppDataSource.getRepository(DockSlot);
  const bookingRepo = AppDataSource.getRepository(Booking);
  const slot = await slotRepo.findOne({ where: { id: slotId } });

  if (!slot) {
    throw notFound('Dock slot not found');
  }
  if (slot.facilityId !== facilityId) {
    throw forbidden('You can only delete slots belonging to your own facility');
  }

  const approvedCount = await bookingRepo.count({
    where: { dockSlotId: slotId, status: BookingStatus.APPROVED },
  });
  if (approvedCount > 0) {
    throw conflict(
      'Slot is locked because it has approved bookings. Cancel those bookings before deleting.',
    );
  }

  const historicalCount = await bookingRepo.count({
    where: { dockSlotId: slotId, status: Not(BookingStatus.REQUESTED) },
  });

  if (historicalCount > 0) {
    // Preserve history by marking slot cancelled instead of hard delete
    slot.status = DockSlotStatus.CANCELLED;
    await slotRepo.save(slot);
  } else {
    await bookingRepo.delete({ dockSlotId: slotId, status: BookingStatus.REQUESTED });
    await slotRepo.remove(slot);
  }

  await invalidateSlotSearchCache();
}

export async function searchAvailableSlots(query: SearchSlotsQuery): Promise<PaginatedSlots> {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const cacheKey = JSON.stringify({ ...query, page, limit });

  const cached = await getCachedSlotSearch<PaginatedSlots>(cacheKey);
  if (cached) {
    return cached;
  }

  const qb = AppDataSource.getRepository(DockSlot)
    .createQueryBuilder('slot')
    .leftJoinAndSelect('slot.facility', 'facility')
    .where('slot.status = :published', { published: DockSlotStatus.PUBLISHED });

  if (query.facilityId) {
    qb.andWhere('slot.facilityId = :facilityId', { facilityId: query.facilityId });
  }

  if (query.dockType) {
    qb.andWhere('slot.dockType = :dockType', { dockType: query.dockType });
  }

  if (query.startDate) {
    qb.andWhere('slot.slotStart >= :startDate', { startDate: new Date(query.startDate) });
  }

  if (query.endDate) {
    qb.andWhere('slot.slotEnd <= :endDate', { endDate: new Date(query.endDate) });
  }

  if (query.onlyAvailable === 'true') {
    qb.andWhere('slot.bookedCount < slot.capacity');
  }

  if (query.keyword && query.keyword.trim().length > 0) {
    const kw = `%${query.keyword.trim()}%`;
    qb.andWhere(
      '(slot.title ILIKE :kw OR COALESCE(slot.description, \'\') ILIKE :kw OR facility.name ILIKE :kw OR COALESCE(facility.city, \'\') ILIKE :kw)',
      { kw },
    );
  }

  switch (query.sortBy) {
    case 'capacity':
      qb.orderBy('slot.capacity', 'DESC');
      break;
    case 'remaining':
      qb.orderBy('(slot.capacity - slot.bookedCount)', 'DESC');
      break;
    case 'createdAt':
      qb.orderBy('slot.createdAt', 'DESC');
      break;
    default:
      qb.orderBy('slot.slotStart', 'ASC');
      break;
  }

  qb.skip((page - 1) * limit).take(limit);

  const [items, total] = await qb.getManyAndCount();
  const result: PaginatedSlots = { items, total, page, limit };

  await setCachedSlotSearch(cacheKey, result, 60);
  return result;
}

export async function getFacilitySlots(facilityId: string): Promise<DockSlot[]> {
  return AppDataSource.getRepository(DockSlot).find({
    where: { facilityId },
    relations: ['facility'],
    order: { slotStart: 'ASC' },
  });
}

export async function getSlotById(slotId: string): Promise<DockSlot | null> {
  return AppDataSource.getRepository(DockSlot).findOne({
    where: { id: slotId },
    relations: ['facility'],
  });
}
