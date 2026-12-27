import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { UserRole } from '../types/enums';
import {
  createCarrierCompanySchema,
  createFacilitySchema,
  updateCarrierApprovalSchema,
  updateCarrierCompanySchema,
  updateFacilitySchema,
} from '../validators/admin.validator';

const router = Router();

// All admin routes require ADMIN role
router.use(authenticateJwt, requireRole(UserRole.ADMIN));

router.get('/facilities', adminController.listFacilities);
router.post('/facilities', validateBody(createFacilitySchema), adminController.createFacility);
router.patch('/facilities/:id', validateBody(updateFacilitySchema), adminController.updateFacility);

router.get('/carriers', adminController.listCarrierCompanies);
router.post(
  '/carriers',
  validateBody(createCarrierCompanySchema),
  adminController.createCarrierCompany,
);
router.patch(
  '/carriers/:id',
  validateBody(updateCarrierCompanySchema),
  adminController.updateCarrierCompany,
);
router.patch(
  '/carriers/:id/approval',
  validateBody(updateCarrierApprovalSchema),
  adminController.updateCarrierApproval,
);

router.get('/users', adminController.listUsers);
router.patch('/users/:id/active', adminController.toggleUserActive);

router.get('/reviews/reported', adminController.listReportedReviews);
router.patch('/reviews/:id/dismiss', adminController.dismissReportedReview);
router.delete('/reviews/:id', adminController.deleteReview);

export default router;
