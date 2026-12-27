import { z } from 'zod';
import { CarrierApprovalStatus } from '../types/enums';

export const createFacilitySchema = z.object({
  name: z.string().min(1).max(150),
  address: z.string().max(255).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  timezone: z.string().min(1).max(64),
  operatingHoursStart: z.string().max(10).optional().nullable(),
  operatingHoursEnd: z.string().max(10).optional().nullable(),
});

export const updateFacilitySchema = createFacilitySchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const createCarrierCompanySchema = z.object({
  name: z.string().min(1).max(150),
  registrationNumber: z.string().max(100).optional().nullable(),
});

export const updateCarrierCompanySchema = createCarrierCompanySchema.partial();

export const updateCarrierApprovalSchema = z.object({
  approvalStatus: z.nativeEnum(CarrierApprovalStatus),
});

export type CreateFacilityInput = z.infer<typeof createFacilitySchema>;
export type UpdateFacilityInput = z.infer<typeof updateFacilitySchema>;
export type CreateCarrierCompanyInput = z.infer<typeof createCarrierCompanySchema>;
export type UpdateCarrierCompanyInput = z.infer<typeof updateCarrierCompanySchema>;
export type UpdateCarrierApprovalInput = z.infer<typeof updateCarrierApprovalSchema>;
