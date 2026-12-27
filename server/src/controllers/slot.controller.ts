import { Request, Response, NextFunction } from 'express';
import * as slotService from '../services/slot.service';
import { SearchSlotsQuery } from '../validators/slot.validator';
import { forbidden, notFound } from '../utils/errors';
import { DockSlotStatus, UserRole } from '../types/enums';

export async function searchSlots(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await slotService.searchAvailableSlots(req.query as unknown as SearchSlotsQuery);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getFacilitySlots(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const facilityId = req.user?.facilityId;
    if (!facilityId) {
      throw forbidden('No facility assigned to this manager account');
    }
    const slots = await slotService.getFacilitySlots(facilityId);
    res.status(200).json(slots);
  } catch (err) {
    next(err);
  }
}

export async function getSlotById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const slot = await slotService.getSlotById(String(req.params.id));
    if (!slot) {
      throw notFound('Dock slot not found');
    }
    // Carriers cannot see draft slots that haven't been published yet
    if (req.user?.role === UserRole.CARRIER_REP && slot.status !== DockSlotStatus.PUBLISHED) {
      throw forbidden('Draft or unpublished slots are not visible to carriers');
    }
    res.status(200).json(slot);
  } catch (err) {
    next(err);
  }
}

export async function createSlot(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.userId;
    const facilityId = req.user?.facilityId;
    if (!userId || !facilityId) {
      throw forbidden('Dock manager facility context missing');
    }
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const slot = await slotService.createSlot(userId, facilityId, req.body, photoUrl);
    res.status(201).json(slot);
  } catch (err) {
    next(err);
  }
}

export async function publishSlot(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const facilityId = req.user?.facilityId;
    if (!facilityId) {
      throw forbidden('Dock manager facility context missing');
    }
    const slot = await slotService.publishSlot(String(req.params.id), facilityId);
    res.status(200).json(slot);
  } catch (err) {
    next(err);
  }
}

export async function updateSlot(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const facilityId = req.user?.facilityId;
    if (!facilityId) {
      throw forbidden('Dock manager facility context missing');
    }
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
    const slot = await slotService.updateSlot(String(req.params.id), facilityId, req.body, photoUrl);
    res.status(200).json(slot);
  } catch (err) {
    next(err);
  }
}

export async function deleteSlot(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const facilityId = req.user?.facilityId;
    if (!facilityId) {
      throw forbidden('Dock manager facility context missing');
    }
    await slotService.deleteSlot(String(req.params.id), facilityId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
