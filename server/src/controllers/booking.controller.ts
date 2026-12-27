import { Request, Response, NextFunction } from 'express';
import * as bookingService from '../services/booking.service';
import { badRequest, forbidden, notFound } from '../utils/errors';
import { UserRole } from '../types/enums';

export async function requestBooking(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.userId;
    const carrierCompanyId = req.user?.carrierCompanyId;
    if (!userId || !carrierCompanyId) {
      throw forbidden('Carrier company context missing');
    }
    const booking = await bookingService.requestBooking(userId, carrierCompanyId, req.body);
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
}

export async function getCarrierBookings(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const carrierCompanyId = req.user?.carrierCompanyId;
    if (!carrierCompanyId) {
      throw forbidden('Carrier company context missing');
    }
    const bookings = await bookingService.getCarrierBookings(carrierCompanyId);
    res.status(200).json(bookings);
  } catch (err) {
    next(err);
  }
}

export async function getFacilityBookings(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const facilityId = req.user?.facilityId;
    if (!facilityId) {
      throw forbidden('Dock manager facility context missing');
    }
    const bookings = await bookingService.getFacilityBookings(facilityId);
    res.status(200).json(bookings);
  } catch (err) {
    next(err);
  }
}

export async function getBookingById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const booking = await bookingService.getBookingById(String(req.params.id));
    if (!booking) {
      throw notFound('Booking not found');
    }
    if (
      req.user?.role === UserRole.CARRIER_REP &&
      booking.carrierCompanyId !== req.user.carrierCompanyId
    ) {
      throw forbidden('You cannot view another carrier company\'s booking');
    }
    if (
      req.user?.role === UserRole.DOCK_MANAGER &&
      booking.dockSlot.facilityId !== req.user.facilityId
    ) {
      throw forbidden('You cannot view bookings belonging to another facility');
    }
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
}

export async function approveBooking(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const managerId = req.user?.userId;
    const facilityId = req.user?.facilityId;
    if (!managerId || !facilityId) {
      throw forbidden('Dock manager facility context missing');
    }
    const booking = await bookingService.approveBooking(String(req.params.id), managerId, facilityId);
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
}

export async function rejectBooking(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const managerId = req.user?.userId;
    const facilityId = req.user?.facilityId;
    if (!managerId || !facilityId) {
      throw forbidden('Dock manager facility context missing');
    }
    const booking = await bookingService.rejectBooking(String(req.params.id), managerId, facilityId);
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
}

export async function cancelBooking(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw forbidden();
    }
    const booking = await bookingService.cancelBooking(
      String(req.params.id),
      req.user.userId,
      req.user.carrierCompanyId,
      req.user.facilityId,
    );
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
}

export async function recordArrival(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const managerId = req.user?.userId;
    const facilityId = req.user?.facilityId;
    if (!managerId || !facilityId) {
      throw forbidden('Dock manager facility context missing');
    }
    const booking = await bookingService.recordArrivalOutcome(
      String(req.params.id),
      managerId,
      facilityId,
      req.body,
    );
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
}

export async function uploadPod(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const carrierCompanyId = req.user?.carrierCompanyId;
    if (!carrierCompanyId) {
      throw forbidden('Carrier company context missing');
    }
    if (!req.file) {
      throw badRequest('Proof of delivery file is required (field name: "pod")');
    }
    const podUrl = `/uploads/${req.file.filename}`;
    const booking = await bookingService.uploadProofOfDelivery(
      String(req.params.id),
      carrierCompanyId,
      podUrl,
    );
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
}
