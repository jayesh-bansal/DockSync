import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { UserRole } from '../types/enums';
import { forbidden, unauthorized } from '../utils/errors';

export function requireRole(...allowedRoles: UserRole[]) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw unauthorized('Authentication required');
      }

      // Re-verify role from database so role changes take effect immediately
      const userRepo = AppDataSource.getRepository(User);
      const user = await userRepo.findOne({
        where: { id: req.user.userId },
        select: ['id', 'role', 'facilityId', 'carrierCompanyId', 'isActive'],
      });

      if (!user || !user.isActive) {
        throw unauthorized('Account is inactive or not found');
      }

      req.user.role = user.role;
      req.user.facilityId = user.facilityId;
      req.user.carrierCompanyId = user.carrierCompanyId;

      if (!allowedRoles.includes(user.role)) {
        throw forbidden(`Requires one of roles: ${allowedRoles.join(', ')}`);
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
