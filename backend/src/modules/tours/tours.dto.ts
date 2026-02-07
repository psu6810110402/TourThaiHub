import { z } from 'zod';

export const createTourSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  price: z.number().positive(),
  duration: z.number().int().positive(),
  location: z.string(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
});

export const updateTourSchema = createTourSchema.partial();

export type CreateTourInput = z.infer<typeof createTourSchema>;
export type UpdateTourInput = z.infer<typeof updateTourSchema>;
