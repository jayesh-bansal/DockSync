import { z } from 'zod';
import { ArrivalOutcome } from '../types/enums';

export const createBookingSchema = z.object({
  dockSlotId: z.string().uuid(),
  referenceNumber: z.string().min(1).max(100),
  vehicleRegistration: z.string().max(50).optional().nullable(),
});

export const recordArrivalSchema = z.object({
  arrivalOutcome: z.nativeEnum(ArrivalOutcome),
  actualArrivalAt: z.string().datetime().optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type RecordArrivalInput = z.infer<typeof recordArrivalSchema>;
