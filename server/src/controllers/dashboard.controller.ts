import { Request, Response, NextFunction } from 'express';
import * as dashboardService from '../services/dashboard.service';
import { forbidden } from '../utils/errors';

export async function getAdminDashboard(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const metrics = await dashboardService.getAdminDashboard();
    res.status(200).json(metrics);
  } catch (err) {
    next(err);
  }
}

export async function getDockManagerDashboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const facilityId = req.user?.facilityId;
    if (!facilityId) {
      throw forbidden('Dock manager facility context missing');
    }
    const metrics = await dashboardService.getDockManagerDashboard(facilityId);
    res.status(200).json(metrics);
  } catch (err) {
    next(err);
  }
}

export async function getCarrierDashboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const carrierCompanyId = req.user?.carrierCompanyId;
    if (!carrierCompanyId) {
      throw forbidden('Carrier company context missing');
    }
    const metrics = await dashboardService.getCarrierDashboard(carrierCompanyId);
    res.status(200).json(metrics);
  } catch (err) {
    next(err);
  }
}
