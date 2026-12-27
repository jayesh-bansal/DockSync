import { Request, Response, NextFunction } from 'express';
import * as adminService from '../services/admin.service';
import { UserRole } from '../types/enums';
import { badRequest } from '../utils/errors';

export async function listFacilities(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const facilities = await adminService.listFacilities();
    res.status(200).json(facilities);
  } catch (err) {
    next(err);
  }
}

export async function createFacility(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const facility = await adminService.createFacility(req.body);
    res.status(201).json(facility);
  } catch (err) {
    next(err);
  }
}

export async function updateFacility(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const facility = await adminService.updateFacility(String(req.params.id), req.body);
    res.status(200).json(facility);
  } catch (err) {
    next(err);
  }
}

export async function listCarrierCompanies(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const carriers = await adminService.listCarrierCompanies();
    res.status(200).json(carriers);
  } catch (err) {
    next(err);
  }
}

export async function createCarrierCompany(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const carrier = await adminService.createCarrierCompany(req.body);
    res.status(201).json(carrier);
  } catch (err) {
    next(err);
  }
}

export async function updateCarrierCompany(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const carrier = await adminService.updateCarrierCompany(String(req.params.id), req.body);
    res.status(200).json(carrier);
  } catch (err) {
    next(err);
  }
}

export async function updateCarrierApproval(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const carrier = await adminService.updateCarrierApproval(String(req.params.id), req.body);
    res.status(200).json(carrier);
  } catch (err) {
    next(err);
  }
}

export async function listUsers(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const rawRole = typeof req.query.role === 'string' ? req.query.role : undefined;
    let role: UserRole | undefined;
    if (rawRole) {
      if (!Object.values(UserRole).includes(rawRole as UserRole)) {
        throw badRequest(`Invalid role filter: ${rawRole}`);
      }
      role = rawRole as UserRole;
    }
    const users = await adminService.listUsers(role);
    res.status(200).json(users);
  } catch (err) {
    next(err);
  }
}

export async function toggleUserActive(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (typeof req.body.isActive !== 'boolean') {
      throw badRequest('isActive boolean field is required');
    }
    const user = await adminService.toggleUserActive(String(req.params.id), req.body.isActive);
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
}

export async function listReportedReviews(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const reviews = await adminService.listReportedReviews();
    res.status(200).json(reviews);
  } catch (err) {
    next(err);
  }
}

export async function dismissReportedReview(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const review = await adminService.dismissReportedReview(String(req.params.id));
    res.status(200).json(review);
  } catch (err) {
    next(err);
  }
}

export async function deleteReview(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await adminService.deleteReviewByAdmin(String(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
