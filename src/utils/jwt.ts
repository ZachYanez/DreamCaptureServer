import jwt from 'jsonwebtoken';
import { config } from '@config/index.js';

export interface JwtPayload {
  userId: string;
  subscriptionStatus: 'active' | 'inactive' | 'grace' | 'canceled';
  stylePreset?: string;
}

export function signAccessToken(payload: JwtPayload, options?: jwt.SignOptions) {
  return jwt.sign(payload, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessTtl,
    ...options,
  });
}

export function signRefreshToken(payload: JwtPayload, options?: jwt.SignOptions) {
  return jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshTtl,
    ...options,
  });
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, config.jwt.accessSecret) as JwtPayload;
}

export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, config.jwt.refreshSecret) as JwtPayload;
}
