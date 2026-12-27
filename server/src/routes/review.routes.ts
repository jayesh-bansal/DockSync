import { Router } from 'express';
import * as reviewController from '../controllers/review.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { UserRole } from '../types/enums';
import { createReviewSchema } from '../validators/review.validator';

const router = Router();

router.post(
  '/',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP, UserRole.DOCK_MANAGER),
  validateBody(createReviewSchema),
  reviewController.createReview,
);

router.get(
  '/facility/:facilityId',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP, UserRole.DOCK_MANAGER, UserRole.ADMIN),
  reviewController.getFacilityReviews,
);

router.get(
  '/carrier/:carrierCompanyId',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP, UserRole.DOCK_MANAGER, UserRole.ADMIN),
  reviewController.getCarrierReviews,
);

router.post(
  '/:id/report',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER, UserRole.CARRIER_REP),
  reviewController.reportReview,
);

export default router;
