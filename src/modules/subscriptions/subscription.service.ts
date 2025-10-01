import createHttpError from 'http-errors';
import { verifySubscription as verifyWithRevenueCat } from '@services/revenueCat.service.js';
import { User } from '@modules/users/user.model.js';
import { SubscriptionEvent } from './subscriptionEvent.model.js';

interface VerifyInput {
  appUserId: string;
  receipt: string;
  platform: 'ios';
}

export async function verifyAndUpdateSubscription(userId: string, input: VerifyInput) {
  if (userId !== input.appUserId) {
    throw createHttpError(403, 'Mismatch between user and receipt');
  }

  const status = await verifyWithRevenueCat({
    appUserId: input.appUserId,
    receipt: input.receipt,
    platform: input.platform,
  });

  const user = await User.findById(userId);
  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  user.subscriptionStatus = status.status;
  user.subscriptionExpiresAt = status.expirationDate;
  await user.save();

  return {
    status: status.status,
    subscriptionExpiresAt: status.expirationDate,
  };
}

export async function processRevenueCatWebhook(payload: any) {
  const eventId = payload?.event?.id ?? payload?.event?.event_id;
  if (!eventId) {
    throw createHttpError(400, 'Invalid webhook payload');
  }

  const existing = await SubscriptionEvent.findOne({ revenueCatEventId: eventId });
  if (existing) {
    return existing;
  }

  const event = await SubscriptionEvent.create({
    revenueCatEventId: eventId,
    appUserId: payload?.event?.app_user_id,
    payload,
  });

  // TODO: apply business logic from webhook event (e.g., update subscription states)

  return event;
}
