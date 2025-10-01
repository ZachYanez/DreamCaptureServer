import { z } from 'zod';

export const updateUserSchema = z.object({
  displayName: z.string().min(1).max(50).optional(),
  stylePresetPreferences: z.array(z.string()).max(10).optional(),
});
