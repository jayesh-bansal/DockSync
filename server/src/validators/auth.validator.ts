import { z } from 'zod';
import { UserRole } from '../types/enums';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2).max(150),
  role: z.nativeEnum(UserRole),
  facilityId: z.string().uuid().optional().nullable(),
  carrierCompanyId: z.string().uuid().optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
