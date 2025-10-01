import createHttpError from 'http-errors';
import type { RequestHandler } from 'express';

export const requireActiveSubscription: RequestHandler = (_req, _res, next) => {
  const user = _req.user;
  if (!user) {
    return next(createHttpError(401, 'Unauthorized'));
  }

  const allowedStatuses = new Set(['active', 'grace']);
  if (!allowedStatuses.has(user.subscriptionStatus)) {
    return next(createHttpError(402, 'Subscription required'));
  }

  return next();
};
