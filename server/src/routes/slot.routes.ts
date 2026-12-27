import { Router } from 'express';
import * as slotController from '../controllers/slot.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';
import { uploadDockPhoto } from '../middleware/upload.middleware';
import { UserRole } from '../types/enums';
import {
  createSlotSchema,
  searchSlotsQuerySchema,
  updateSlotSchema,
} from '../validators/slot.validator';

const router = Router();

// Public / Carrier Rep slot search (authenticated)
router.get(
  '/search',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP, UserRole.DOCK_MANAGER, UserRole.ADMIN),
  validateQuery(searchSlotsQuerySchema),
  slotController.searchSlots,
);

// Dock Manager facility slots
router.get(
  '/facility',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER),
  slotController.getFacilitySlots,
);

router.get(
  '/:id',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP, UserRole.DOCK_MANAGER, UserRole.ADMIN),
  slotController.getSlotById,
);

router.post(
  '/',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER),
  uploadDockPhoto.single('photo'),
  validateBody(createSlotSchema),
  slotController.createSlot,
);

router.patch(
  '/:id/publish',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER),
  slotController.publishSlot,
);

router.patch(
  '/:id',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER),
  uploadDockPhoto.single('photo'),
  validateBody(updateSlotSchema),
  slotController.updateSlot,
);

router.delete(
  '/:id',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER),
  slotController.deleteSlot,
);

export default router;
