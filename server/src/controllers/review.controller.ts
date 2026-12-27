import { Request, Response, NextFunction } from 'express';
import * as reviewService from '../services/review.service';
import { unauthorized } from '../utils/errors';

export async function createReview(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw unauthorized();
    }
    const review = await reviewService.createReview(req.user.userId, req.body);
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
}

export async function getFacilityReviews(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const reviews = await reviewService.getReviewsForFacility(String(req.params.facilityId));
    res.status(200).json(reviews);
  } catch (err) {
    next(err);
  }
}

export async function getCarrierReviews(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const reviews = await reviewService.getReviewsForCarrier(String(req.params.carrierCompanyId));
    res.status(200).json(reviews);
  } catch (err) {
    next(err);
  }
}

export async function reportReview(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw unauthorized();
    }
    const review = await reviewService.reportReview(String(req.params.id), req.user.userId);
    res.status(200).json({ message: 'Review reported to platform admin', review });
  } catch (err) {
    next(err);
  }
}
