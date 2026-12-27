import { z } from 'zod';
import { DockSlotStatus, DockType } from '../types/enums';

export const createSlotSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().optional().nullable(),
  slotStart: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'slotStart must be a valid date/time',
  }),
  slotEnd: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'slotEnd must be a valid date/time',
  }),
  dockType: z.nativeEnum(DockType),
  capacity: z.coerce.number().int().positive(),
  status: z.nativeEnum(DockSlotStatus).optional(),
});

export const updateSlotSchema = createSlotSchema.partial();

export const searchSlotsQuerySchema = z.object({
  facilityId: z.string().uuid().optional(),
  dockType: z.nativeEnum(DockType).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  onlyAvailable: z.string().optional(),
  keyword: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
  sortBy: z.string().optional(),
});

export type CreateSlotInput = z.infer<typeof createSlotSchema>;
export type UpdateSlotInput = z.infer<typeof updateSlotSchema>;
export type SearchSlotsQuery = z.infer<typeof searchSlotsQuerySchema>;
