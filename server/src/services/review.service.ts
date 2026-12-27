import { AppDataSource } from '../config/data-source';
import { Booking } from '../entities/Booking';
import { Review } from '../entities/Review';
import { User } from '../entities/User';
import { BookingStatus, ReviewDirection } from '../types/enums';
import { CreateReviewInput } from '../validators/review.validator';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors';

export async function createReview(
  authorId: string,
  input: CreateReviewInput,
): Promise<Review> {
  const booking = await AppDataSource.getRepository(Booking).findOne({
    where: { id: input.bookingId },
    relations: ['dockSlot'],
  });
  if (!booking) {
    throw notFound('Booking not found');
  }
  if (
    booking.status !== BookingStatus.COMPLETED &&
    booking.status !== BookingStatus.NO_SHOW
  ) {
    throw badRequest('Reviews can only be left after a booking is completed or marked no-show');
  }

  const author = await AppDataSource.getRepository(User).findOne({ where: { id: authorId } });
  if (!author) {
    throw notFound('Author account not found');
  }

  if (input.direction === ReviewDirection.CARRIER_REVIEWS_FACILITY) {
    if (!author.carrierCompanyId || author.carrierCompanyId !== booking.carrierCompanyId) {
      throw forbidden('Only a representative of the booking carrier can review this facility');
    }
  } else if (input.direction === ReviewDirection.FACILITY_REVIEWS_CARRIER) {
    if (!author.facilityId || author.facilityId !== booking.dockSlot.facilityId) {
      throw forbidden('Only a dock manager of this facility can review the carrier');
    }
  }

  const reviewRepo = AppDataSource.getRepository(Review);
  const existing = await reviewRepo.findOne({
    where: { bookingId: input.bookingId, direction: input.direction },
  });
  if (existing) {
    throw conflict('A review in this direction already exists for this booking');
  }

  const review = reviewRepo.create({
    bookingId: input.bookingId,
    authorId,
    direction: input.direction,
    rating: input.rating,
    comment: input.comment?.trim() ?? null,
    isReported: false,
  });

  return reviewRepo.save(review);
}

export async function getReviewsForFacility(facilityId: string): Promise<Review[]> {
  return AppDataSource.getRepository(Review)
    .createQueryBuilder('review')
    .innerJoin('review.booking', 'booking')
    .innerJoin('booking.dockSlot', 'slot')
    .where('slot.facilityId = :facilityId', { facilityId })
    .andWhere('review.direction = :direction', {
      direction: ReviewDirection.CARRIER_REVIEWS_FACILITY,
    })
    .orderBy('review.createdAt', 'DESC')
    .getMany();
}

export async function getReviewsForCarrier(carrierCompanyId: string): Promise<Review[]> {
  return AppDataSource.getRepository(Review)
    .createQueryBuilder('review')
    .innerJoin('review.booking', 'booking')
    .where('booking.carrierCompanyId = :carrierCompanyId', { carrierCompanyId })
    .andWhere('review.direction = :direction', {
      direction: ReviewDirection.FACILITY_REVIEWS_CARRIER,
    })
    .orderBy('review.createdAt', 'DESC')
    .getMany();
}

export async function reportReview(reviewId: string, reporterUserId: string): Promise<Review> {
  const reviewRepo = AppDataSource.getRepository(Review);
  const review = await reviewRepo.findOne({ where: { id: reviewId } });
  if (!review) {
    throw notFound('Review not found');
  }
  review.isReported = true;
  review.reportedById = reporterUserId;
  review.reportedAt = new Date();
  return reviewRepo.save(review);
}
