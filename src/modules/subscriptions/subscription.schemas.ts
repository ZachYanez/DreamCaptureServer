import { z } from 'zod';

export const verifySubscriptionSchema = z.object({
  appUserId: z.string().min(1),
  receipt: z.string().min(1),
  platform: z.literal('ios').default('ios'),
});

export const revenueCatWebhookSchema = z.object({
  event: z.any(),
});
