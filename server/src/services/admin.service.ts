import { AppDataSource } from '../config/data-source';
import { Facility } from '../entities/Facility';
import { CarrierCompany } from '../entities/CarrierCompany';
import { Review } from '../entities/Review';
import { User } from '../entities/User';
import { UserRole } from '../types/enums';
import {
  CreateCarrierCompanyInput,
  CreateFacilityInput,
  UpdateCarrierApprovalInput,
  UpdateCarrierCompanyInput,
  UpdateFacilityInput,
} from '../validators/admin.validator';
import { notFound } from '../utils/errors';

function sanitizeUser(user: User): Omit<User, 'passwordHash'> {
  const { passwordHash: _removed, ...safe } = user;
  return safe;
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

export async function createFacility(input: CreateFacilityInput): Promise<Facility> {
  const repo = AppDataSource.getRepository(Facility);
  const facility = repo.create({
    name: input.name.trim(),
    address: input.address?.trim() ?? null,
    city: input.city?.trim() ?? null,
    timezone: input.timezone.trim(),
    operatingHoursStart: input.operatingHoursStart ?? null,
    operatingHoursEnd: input.operatingHoursEnd ?? null,
    isActive: true,
  });
  return repo.save(facility);
}

export async function updateFacility(
  facilityId: string,
  input: UpdateFacilityInput,
): Promise<Facility> {
  const repo = AppDataSource.getRepository(Facility);
  const facility = await repo.findOne({ where: { id: facilityId } });
  if (!facility) {
    throw notFound('Facility not found');
  }

  if (input.name !== undefined) facility.name = input.name.trim();
  if (input.address !== undefined) facility.address = input.address?.trim() || null;
  if (input.city !== undefined) facility.city = input.city?.trim() || null;
  if (input.timezone !== undefined) facility.timezone = input.timezone.trim();
  if (input.operatingHoursStart !== undefined) {
    facility.operatingHoursStart = input.operatingHoursStart || null;
  }
  if (input.operatingHoursEnd !== undefined) {
    facility.operatingHoursEnd = input.operatingHoursEnd || null;
  }
  if (input.isActive !== undefined) facility.isActive = input.isActive;

  return repo.save(facility);
}

export async function listFacilities(): Promise<Facility[]> {
  return AppDataSource.getRepository(Facility).find({ order: { name: 'ASC' } });
}

export async function createCarrierCompany(
  input: CreateCarrierCompanyInput,
): Promise<CarrierCompany> {
  const repo = AppDataSource.getRepository(CarrierCompany);
  const company = repo.create({
    name: input.name.trim(),
    registrationNumber: input.registrationNumber?.trim() || null,
  });
  return repo.save(company);
}

export async function updateCarrierCompany(
  carrierCompanyId: string,
  input: UpdateCarrierCompanyInput,
): Promise<CarrierCompany> {
  const repo = AppDataSource.getRepository(CarrierCompany);
  const company = await repo.findOne({ where: { id: carrierCompanyId } });
  if (!company) {
    throw notFound('Carrier company not found');
  }
  if (input.name !== undefined) company.name = input.name.trim();
  if (input.registrationNumber !== undefined) {
    company.registrationNumber = input.registrationNumber?.trim() || null;
  }
  return repo.save(company);
}

export async function updateCarrierApproval(
  carrierCompanyId: string,
  input: UpdateCarrierApprovalInput,
): Promise<CarrierCompany> {
  const repo = AppDataSource.getRepository(CarrierCompany);
  const company = await repo.findOne({ where: { id: carrierCompanyId } });
  if (!company) {
    throw notFound('Carrier company not found');
  }
  company.approvalStatus = input.approvalStatus;
  return repo.save(company);
}

export async function listCarrierCompanies(): Promise<CarrierCompany[]> {
  return AppDataSource.getRepository(CarrierCompany).find({
    order: { createdAt: 'DESC' },
  });
}

export async function listUsers(role?: UserRole): Promise<Omit<User, 'passwordHash'>[]> {
  const repo = AppDataSource.getRepository(User);
  const users = await repo.find({
    where: role ? { role } : {},
    relations: ['facility', 'carrierCompany'],
    order: { createdAt: 'DESC' },
  });
  return users.map(sanitizeUser);
}

export async function toggleUserActive(
  userId: string,
  isActive: boolean,
): Promise<Omit<User, 'passwordHash'>> {
  const repo = AppDataSource.getRepository(User);
  const user = await repo.findOne({ where: { id: userId } });
  if (!user) {
    throw notFound('User not found');
  }
  user.isActive = Boolean(isActive);
  const saved = await repo.save(user);
  return sanitizeUser(saved);
}

export async function listReportedReviews(): Promise<ReportedReviewDetail[]> {
  const reviews = await AppDataSource.getRepository(Review)
    .createQueryBuilder('review')
    .innerJoinAndSelect('review.booking', 'booking')
    .innerJoinAndSelect('booking.dockSlot', 'slot')
    .innerJoinAndSelect('slot.facility', 'facility')
    .innerJoinAndSelect('booking.carrierCompany', 'carrier')
    .innerJoin('review.author', 'author')
    .addSelect(['author.id', 'author.fullName'])
    .where('review.isReported = :reported', { reported: true })
    .orderBy('review.reportedAt', 'DESC')
    .getMany();

  return reviews.map((r) => ({
    id: r.id,
    bookingId: r.bookingId,
    referenceNumber: r.booking.referenceNumber,
    slotTitle: r.booking.dockSlot.title,
    facilityName: r.booking.dockSlot.facility.name,
    carrierName: r.booking.carrierCompany.name,
    authorName: r.author?.fullName ?? 'Unknown user',
    direction: r.direction,
    rating: r.rating,
    comment: r.comment,
    reportedAt: r.reportedAt ? r.reportedAt.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function dismissReportedReview(reviewId: string): Promise<Review> {
  const repo = AppDataSource.getRepository(Review);
  const review = await repo.findOne({ where: { id: reviewId } });
  if (!review) {
    throw notFound('Review not found');
  }
  review.isReported = false;
  review.reportedById = null;
  review.reportedAt = null;
  return repo.save(review);
}

export async function deleteReviewByAdmin(reviewId: string): Promise<void> {
  const repo = AppDataSource.getRepository(Review);
  const review = await repo.findOne({ where: { id: reviewId } });
  if (!review) {
    throw notFound('Review not found');
  }
  await repo.remove(review);
}
