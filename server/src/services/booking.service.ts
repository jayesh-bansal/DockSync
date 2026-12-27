import { EntityManager, In } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { invalidateSlotSearchCache } from '../config/redis';
import { Booking } from '../entities/Booking';
import { DockSlot } from '../entities/DockSlot';
import { CarrierCompany } from '../entities/CarrierCompany';
import {
  ArrivalOutcome,
  BookingStatus,
  CarrierApprovalStatus,
  DockSlotStatus,
} from '../types/enums';
import { CreateBookingInput, RecordArrivalInput } from '../validators/booking.validator';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors';

async function recalculateCarrierReliabilityScore(
  carrierCompanyId: string,
  manager: EntityManager = AppDataSource.manager,
): Promise<void> {
  const bookings = await manager.getRepository(Booking).find({
    where: {
      carrierCompanyId,
      arrivalOutcome: In([
        ArrivalOutcome.ON_TIME,
        ArrivalOutcome.LATE,
        ArrivalOutcome.NO_SHOW,
      ]),
    },
    select: ['arrivalOutcome'],
  });

  if (bookings.length === 0) {
    return;
  }

  const onTimeCount = bookings.filter((b) => b.arrivalOutcome === ArrivalOutcome.ON_TIME).length;
  const score = ((onTimeCount / bookings.length) * 100).toFixed(2);

  await manager.getRepository(CarrierCompany).update(carrierCompanyId, {
    reliabilityScore: score,
  });
}

export async function requestBooking(
  userId: string,
  carrierCompanyId: string,
  input: CreateBookingInput,
): Promise<Booking> {
  const company = await AppDataSource.getRepository(CarrierCompany).findOne({
    where: { id: carrierCompanyId },
  });
  if (!company) {
    throw notFound('Carrier company not found');
  }
  if (company.approvalStatus !== CarrierApprovalStatus.APPROVED) {
    throw forbidden(
      `Carrier company must be APPROVED before booking slots (current status: ${company.approvalStatus})`,
    );
  }

  const slot = await AppDataSource.getRepository(DockSlot).findOne({
    where: { id: input.dockSlotId },
  });
  if (!slot) {
    throw notFound('Dock slot not found');
  }
  if (slot.status !== DockSlotStatus.PUBLISHED) {
    throw badRequest('Bookings can only be requested on PUBLISHED slots');
  }
  if (slot.bookedCount >= slot.capacity) {
    throw conflict('This dock slot is already at full capacity');
  }

  const bookingRepo = AppDataSource.getRepository(Booking);
  const existingActive = await bookingRepo.findOne({
    where: {
      dockSlotId: slot.id,
      carrierCompanyId,
      status: In([BookingStatus.REQUESTED, BookingStatus.APPROVED]),
    },
  });
  if (existingActive) {
    throw conflict('Your carrier company already has an active booking on this slot');
  }

  const booking = bookingRepo.create({
    dockSlotId: slot.id,
    carrierCompanyId,
    requestedById: userId,
    referenceNumber: input.referenceNumber.trim(),
    vehicleRegistration: input.vehicleRegistration?.trim() ?? null,
    status: BookingStatus.REQUESTED,
  });

  return bookingRepo.save(booking);
}

export async function approveBooking(
  bookingId: string,
  managerId: string,
  facilityId: string,
): Promise<Booking> {
  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const booking = await queryRunner.manager.getRepository(Booking).findOne({
      where: { id: bookingId },
    });
    if (!booking) {
      throw notFound('Booking not found');
    }

    // Lock the DockSlot row with SELECT ... FOR UPDATE to prevent race-condition overbooking
    const slot = await queryRunner.manager
      .getRepository(DockSlot)
      .createQueryBuilder('slot')
      .setLock('pessimistic_write')
      .where('slot.id = :id', { id: booking.dockSlotId })
      .getOne();

    if (!slot) {
      throw notFound('Associated dock slot not found');
    }
    if (slot.facilityId !== facilityId) {
      throw forbidden('You can only approve bookings for your own facility');
    }
    if (booking.status !== BookingStatus.REQUESTED) {
      throw badRequest(`Cannot approve booking in ${booking.status} status`);
    }
    if (slot.status !== DockSlotStatus.PUBLISHED) {
      throw badRequest('Cannot approve a booking on a non-published slot');
    }
    if (slot.bookedCount >= slot.capacity) {
      throw conflict('Slot capacity has already been reached');
    }

    slot.bookedCount += 1;
    await queryRunner.manager.getRepository(DockSlot).save(slot);

    booking.status = BookingStatus.APPROVED;
    booking.decidedById = managerId;
    booking.decidedAt = new Date();
    const saved = await queryRunner.manager.getRepository(Booking).save(booking);

    await queryRunner.commitTransaction();
    await invalidateSlotSearchCache();
    return saved;
  } catch (err) {
    await queryRunner.rollbackTransaction();
    throw err;
  } finally {
    await queryRunner.release();
  }
}

export async function rejectBooking(
  bookingId: string,
  managerId: string,
  facilityId: string,
): Promise<Booking> {
  const bookingRepo = AppDataSource.getRepository(Booking);
  const booking = await bookingRepo.findOne({
    where: { id: bookingId },
    relations: ['dockSlot'],
  });
  if (!booking) {
    throw notFound('Booking not found');
  }
  if (booking.dockSlot.facilityId !== facilityId) {
    throw forbidden('You can only reject bookings for your own facility');
  }
  if (booking.status !== BookingStatus.REQUESTED) {
    throw badRequest(`Cannot reject booking in ${booking.status} status`);
  }

  booking.status = BookingStatus.REJECTED;
  booking.decidedById = managerId;
  booking.decidedAt = new Date();
  return bookingRepo.save(booking);
}

export async function cancelBooking(
  bookingId: string,
  _actorUserId: string,
  carrierCompanyId: string | null,
  facilityId: string | null,
): Promise<Booking> {
  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const booking = await queryRunner.manager.getRepository(Booking).findOne({
      where: { id: bookingId },
    });
    if (!booking) {
      throw notFound('Booking not found');
    }

    const slot = await queryRunner.manager
      .getRepository(DockSlot)
      .createQueryBuilder('slot')
      .setLock('pessimistic_write')
      .where('slot.id = :id', { id: booking.dockSlotId })
      .getOne();

    if (!slot) {
      throw notFound('Associated dock slot not found');
    }

    const isOwningCarrier = carrierCompanyId !== null && booking.carrierCompanyId === carrierCompanyId;
    const isOwningManager = facilityId !== null && slot.facilityId === facilityId;

    if (!isOwningCarrier && !isOwningManager) {
      throw forbidden('You do not have permission to cancel this booking');
    }

    if (
      booking.status !== BookingStatus.REQUESTED &&
      booking.status !== BookingStatus.APPROVED
    ) {
      throw badRequest(`Cannot cancel booking in ${booking.status} status`);
    }

    const wasApproved = booking.status === BookingStatus.APPROVED;
    booking.status = BookingStatus.CANCELLED;
    booking.cancelledAt = new Date();

    if (wasApproved && slot.bookedCount > 0) {
      slot.bookedCount -= 1;
      await queryRunner.manager.getRepository(DockSlot).save(slot);
    }

    // Flag late carrier cancellations (less than 24h before slotStart) as affecting reliability
    if (isOwningCarrier && wasApproved) {
      const hoursUntilStart = (slot.slotStart.getTime() - Date.now()) / (1000 * 60 * 60);
      if (hoursUntilStart < 24) {
        booking.arrivalOutcome = ArrivalOutcome.NO_SHOW;
      }
    }

    const saved = await queryRunner.manager.getRepository(Booking).save(booking);

    if (booking.arrivalOutcome === ArrivalOutcome.NO_SHOW) {
      await recalculateCarrierReliabilityScore(booking.carrierCompanyId, queryRunner.manager);
    }

    await queryRunner.commitTransaction();
    await invalidateSlotSearchCache();
    return saved;
  } catch (err) {
    await queryRunner.rollbackTransaction();
    throw err;
  } finally {
    await queryRunner.release();
  }
}

export async function recordArrivalOutcome(
  bookingId: string,
  managerId: string,
  facilityId: string,
  input: RecordArrivalInput,
): Promise<Booking> {
  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const booking = await queryRunner.manager.getRepository(Booking).findOne({
      where: { id: bookingId },
      relations: ['dockSlot'],
    });
    if (!booking) {
      throw notFound('Booking not found');
    }
    if (booking.dockSlot.facilityId !== facilityId) {
      throw forbidden('You can only record arrivals for your own facility');
    }
    if (booking.status !== BookingStatus.APPROVED) {
      throw badRequest(`Arrival can only be recorded for APPROVED bookings (current: ${booking.status})`);
    }
    if (new Date() < booking.dockSlot.slotStart) {
      throw badRequest('Cannot record arrival before the dock slot has started');
    }

    booking.arrivalOutcome = input.arrivalOutcome;
    booking.actualArrivalAt = input.actualArrivalAt ? new Date(input.actualArrivalAt) : new Date();
    booking.status =
      input.arrivalOutcome === ArrivalOutcome.NO_SHOW
        ? BookingStatus.NO_SHOW
        : BookingStatus.COMPLETED;
    booking.decidedById = managerId;
    booking.decidedAt = new Date();

    const saved = await queryRunner.manager.getRepository(Booking).save(booking);
    await recalculateCarrierReliabilityScore(booking.carrierCompanyId, queryRunner.manager);

    await queryRunner.commitTransaction();
    return saved;
  } catch (err) {
    await queryRunner.rollbackTransaction();
    throw err;
  } finally {
    await queryRunner.release();
  }
}

export async function uploadProofOfDelivery(
  bookingId: string,
  carrierCompanyId: string,
  podDocumentUrl: string,
): Promise<Booking> {
  const bookingRepo = AppDataSource.getRepository(Booking);
  const booking = await bookingRepo.findOne({ where: { id: bookingId } });
  if (!booking) {
    throw notFound('Booking not found');
  }
  if (booking.carrierCompanyId !== carrierCompanyId) {
    throw forbidden('You can only upload proof of delivery for your own company bookings');
  }
  if (
    booking.status !== BookingStatus.COMPLETED &&
    booking.status !== BookingStatus.APPROVED
  ) {
    throw badRequest('Proof of delivery can only be uploaded for approved or completed bookings');
  }

  booking.podDocumentUrl = podDocumentUrl;
  return bookingRepo.save(booking);
}

export async function getCarrierBookings(carrierCompanyId: string): Promise<Booking[]> {
  return AppDataSource.getRepository(Booking)
    .createQueryBuilder('booking')
    .leftJoinAndSelect('booking.dockSlot', 'dockSlot')
    .leftJoinAndSelect('dockSlot.facility', 'facility')
    .leftJoinAndSelect('booking.carrierCompany', 'carrierCompany')
    .leftJoin('booking.requestedBy', 'requestedBy')
    .addSelect(['requestedBy.id', 'requestedBy.fullName', 'requestedBy.email'])
    .leftJoinAndSelect('booking.reviews', 'reviews')
    .where('booking.carrierCompanyId = :carrierCompanyId', { carrierCompanyId })
    .orderBy('booking.createdAt', 'DESC')
    .getMany();
}

export async function getFacilityBookings(facilityId: string): Promise<Booking[]> {
  return AppDataSource.getRepository(Booking)
    .createQueryBuilder('booking')
    .leftJoinAndSelect('booking.dockSlot', 'dockSlot')
    .leftJoinAndSelect('booking.carrierCompany', 'carrierCompany')
    .leftJoin('booking.requestedBy', 'requestedBy')
    .addSelect(['requestedBy.id', 'requestedBy.fullName', 'requestedBy.email'])
    .leftJoinAndSelect('booking.reviews', 'reviews')
    .where('dockSlot.facilityId = :facilityId', { facilityId })
    .orderBy('dockSlot.slotStart', 'ASC')
    .addOrderBy('booking.createdAt', 'DESC')
    .getMany();
}

export async function getBookingById(bookingId: string): Promise<Booking | null> {
  return AppDataSource.getRepository(Booking)
    .createQueryBuilder('booking')
    .leftJoinAndSelect('booking.dockSlot', 'dockSlot')
    .leftJoinAndSelect('dockSlot.facility', 'facility')
    .leftJoinAndSelect('booking.carrierCompany', 'carrierCompany')
    .leftJoin('booking.requestedBy', 'requestedBy')
    .addSelect(['requestedBy.id', 'requestedBy.fullName', 'requestedBy.email'])
    .leftJoinAndSelect('booking.reviews', 'reviews')
    .where('booking.id = :bookingId', { bookingId })
    .getOne();
}
