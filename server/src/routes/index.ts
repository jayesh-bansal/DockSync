import { Router } from 'express';
import authRoutes from './auth.routes';
import slotRoutes from './slot.routes';
import bookingRoutes from './booking.routes';
import reviewRoutes from './review.routes';
import adminRoutes from './admin.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'DockSync API' });
});

router.use('/auth', authRoutes);
router.use('/slots', slotRoutes);
router.use('/bookings', bookingRoutes);
router.use('/reviews', reviewRoutes);
router.use('/admin', adminRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
