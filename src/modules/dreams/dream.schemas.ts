import { z } from 'zod';

export const dreamStyles = z.array(z.string()).max(5).default([]);

export const createDreamSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().min(10).max(2000),
  styles: dreamStyles.optional(),
  dreamDate: z.string().datetime().optional(),
  imagesCount: z.number().int().min(1).max(5).default(3),
});

export const updateDreamSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  description: z.string().min(10).max(2000).optional(),
  styles: dreamStyles.optional(),
  favoriteImageId: z.string().optional(),
});

export const regenerateDreamSchema = z.object({
  description: z.string().min(10).max(2000).optional(),
  styles: dreamStyles.optional(),
  imagesCount: z.number().int().min(1).max(5).default(3),
});

export const dreamIdParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/),
});

export const listDreamsQuerySchema = z.object({
  month: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
