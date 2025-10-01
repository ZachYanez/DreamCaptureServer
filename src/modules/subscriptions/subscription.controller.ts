import createHttpError from 'http-errors';
import { asyncHandler } from '@utils/asyncHandler.js';
import { HttpStatus } from '@utils/httpStatus.js';
import { verifyWebhookSignature } from '@services/revenueCat.service.js';
import { verifyAndUpdateSubscription, processRevenueCatWebhook } from './subscription.service.js';

export const verifySubscriptionHandler = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }

  const result = await verifyAndUpdateSubscription(req.user.id, req.body);
  res.status(HttpStatus.OK).json(result);
});

export const revenueCatWebhookHandler = asyncHandler(async (req, res) => {
  const signature = req.headers['x-revenuecat-signature'];
  const rawBody = (req as any).rawBody ?? JSON.stringify(req.body);
  if (typeof signature !== 'string' || !verifyWebhookSignature(signature, rawBody)) {
    throw createHttpError(401, 'Invalid webhook signature');
  }

  await processRevenueCatWebhook(req.body);
  res.status(HttpStatus.OK).json({ received: true });
});
