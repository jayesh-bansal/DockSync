import { Router } from 'express';
import * as bookingController from '../controllers/booking.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { uploadPodDocument } from '../middleware/upload.middleware';
import { UserRole } from '../types/enums';
import { createBookingSchema, recordArrivalSchema } from '../validators/booking.validator';

const router = Router();

// Carrier Rep actions
router.post(
  '/',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP),
  validateBody(createBookingSchema),
  bookingController.requestBooking,
);

router.get(
  '/carrier',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP),
  bookingController.getCarrierBookings,
);

router.post(
  '/:id/pod',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP),
  uploadPodDocument.single('pod'),
  bookingController.uploadPod,
);

// Dock Manager actions
router.get(
  '/facility',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER),
  bookingController.getFacilityBookings,
);

router.patch(
  '/:id/approve',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER),
  bookingController.approveBooking,
);

router.patch(
  '/:id/reject',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER),
  bookingController.rejectBooking,
);

router.patch(
  '/:id/arrival',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER),
  validateBody(recordArrivalSchema),
  bookingController.recordArrival,
);

// Shared actions (carrier rep or dock manager)
router.get(
  '/:id',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP, UserRole.DOCK_MANAGER, UserRole.ADMIN),
  bookingController.getBookingById,
);

router.patch(
  '/:id/cancel',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP, UserRole.DOCK_MANAGER),
  bookingController.cancelBooking,
);

export default router;
