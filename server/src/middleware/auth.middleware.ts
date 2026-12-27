import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { unauthorized } from '../utils/errors';
import { verifyJwt } from '../utils/jwt';

export async function authenticateJwt(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw unauthorized('Missing or malformed Authorization header');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw unauthorized('Empty bearer token');
    }

    const decoded = verifyJwt(token);

    // Re-verify user exists and is active on every request
    const userRepo = AppDataSource.getRepository(User);
    const user = await userRepo.findOne({
      where: { id: decoded.userId },
      select: ['id', 'email', 'role', 'facilityId', 'carrierCompanyId', 'isActive'],
    });

    if (!user || !user.isActive) {
      throw unauthorized('Account is inactive or no longer exists');
    }

    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
      facilityId: user.facilityId,
      carrierCompanyId: user.carrierCompanyId,
    };

    next();
  } catch (err) {
    next(err);
  }
}
