import createHttpError from 'http-errors';
import type { RequestHandler } from 'express';
import { verifyAccessToken } from '@utils/jwt.js';

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    return next(createHttpError(401, 'Authorization header missing'));
  }

  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(createHttpError(401, 'Invalid authorization header'));
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.userId,
      subscriptionStatus: payload.subscriptionStatus,
      stylePreset: payload.stylePreset,
      token,
    };
    return next();
  } catch (error) {
    return next(createHttpError(401, 'Invalid or expired token'));
  }
};
