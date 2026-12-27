import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { UserRole } from '../types/enums';

const router = Router();

router.get(
  '/admin',
  authenticateJwt,
  requireRole(UserRole.ADMIN),
  dashboardController.getAdminDashboard,
);

router.get(
  '/manager',
  authenticateJwt,
  requireRole(UserRole.DOCK_MANAGER),
  dashboardController.getDockManagerDashboard,
);

router.get(
  '/carrier',
  authenticateJwt,
  requireRole(UserRole.CARRIER_REP),
  dashboardController.getCarrierDashboard,
);

export default router;
