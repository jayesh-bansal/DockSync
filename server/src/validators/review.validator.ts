import { z } from 'zod';
import { ReviewDirection } from '../types/enums';

export const createReviewSchema = z.object({
  bookingId: z.string().uuid(),
  direction: z.nativeEnum(ReviewDirection),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional().nullable(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
