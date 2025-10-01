import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import createHttpError from 'http-errors';
import ms from 'ms';
import { User } from '@modules/users/user.model.js';
import { RefreshToken } from './refreshToken.model.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  JwtPayload,
} from '@utils/jwt.js';
import { config } from '@config/index.js';

interface RegisterInput {
  email: string;
  password: string;
  displayName: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: ReturnType<typeof toSafeUser>;
  tokens: TokenPair;
}

function toSafeUser(user: InstanceType<typeof User>): {
  id: string;
  email: string;
  displayName?: string;
  subscriptionStatus: string;
  subscriptionExpiresAt?: Date;
  stylePresetPreferences: string[];
} {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    subscriptionStatus: user.subscriptionStatus,
    subscriptionExpiresAt: user.subscriptionExpiresAt,
    stylePresetPreferences: user.stylePresetPreferences,
  };
}

function createJwtPayload(user: InstanceType<typeof User>): JwtPayload {
  return {
    userId: user.id,
    subscriptionStatus: user.subscriptionStatus,
    stylePreset: user.stylePresetPreferences?.[0],
  };
}

function calculateExpiry(ttl: string): Date {
  const milliseconds = ms(ttl);
  if (!milliseconds) {
    throw createHttpError(500, 'Invalid token TTL configuration');
  }
  return new Date(Date.now() + milliseconds);
}

async function persistRefreshToken(
  userId: string,
  refreshToken: string,
  expiresAt: Date,
  tokenId: string
) {
  const tokenHash = await bcrypt.hash(refreshToken, 10);
  await RefreshToken.create({
    tokenId,
    tokenHash,
    userId,
    expiresAt,
  });
}

function buildTokenPair(user: InstanceType<typeof User>): { tokens: TokenPair; tokenId: string } {
  const payload = createJwtPayload(user);
  const accessToken = signAccessToken(payload);
  const tokenId = crypto.randomUUID();
  const refreshToken = signRefreshToken(payload, { jwtid: tokenId });
  return { tokens: { accessToken, refreshToken }, tokenId };
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  const existing = await User.findOne({ email: input.email.toLowerCase() });
  if (existing) {
    throw createHttpError(409, 'Email already registered');
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    email: input.email.toLowerCase(),
    passwordHash,
    displayName: input.displayName,
  });

  const { tokens, tokenId } = buildTokenPair(user);
  const expiresAt = calculateExpiry(config.jwt.refreshTtl);
  await persistRefreshToken(user.id, tokens.refreshToken, expiresAt, tokenId);

  return {
    user: toSafeUser(user),
    tokens,
  };
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const user = await User.findOne({ email: input.email.toLowerCase() });
  if (!user) {
    throw createHttpError(401, 'Invalid credentials');
  }

  const passwordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordValid) {
    throw createHttpError(401, 'Invalid credentials');
  }

  const { tokens, tokenId } = buildTokenPair(user);
  const expiresAt = calculateExpiry(config.jwt.refreshTtl);
  await persistRefreshToken(user.id, tokens.refreshToken, expiresAt, tokenId);

  return {
    user: toSafeUser(user),
    tokens,
  };
}

export async function refresh(refreshToken: string): Promise<TokenPair> {
  let payload: JwtPayload & { jti?: string };
  try {
    payload = verifyRefreshToken(refreshToken) as JwtPayload & { jti?: string };
  } catch (_error) {
    throw createHttpError(401, 'Invalid refresh token');
  }

  const tokenId = payload.jti;
  if (!tokenId) {
    throw createHttpError(401, 'Invalid refresh token');
  }

  const tokenRecord = await RefreshToken.findOne({ tokenId, revokedAt: null });
  if (!tokenRecord) {
    throw createHttpError(401, 'Refresh token revoked');
  }

  if (!(await bcrypt.compare(refreshToken, tokenRecord.tokenHash))) {
    throw createHttpError(401, 'Refresh token mismatch');
  }

  if (tokenRecord.expiresAt.getTime() <= Date.now()) {
    throw createHttpError(401, 'Refresh token expired');
  }

  const user = await User.findById(tokenRecord.userId);
  if (!user) {
    throw createHttpError(401, 'User not found');
  }

  tokenRecord.revokedAt = new Date();
  await tokenRecord.save();

  const { tokens, tokenId: newTokenId } = buildTokenPair(user);
  const expiresAt = calculateExpiry(config.jwt.refreshTtl);
  await persistRefreshToken(user.id, tokens.refreshToken, expiresAt, newTokenId);

  return tokens;
}

export async function logout(refreshToken: string): Promise<void> {
  try {
    const payload = verifyRefreshToken(refreshToken) as JwtPayload & { jti?: string };
    if (!payload.jti) {
      return;
    }

    const tokenRecord = await RefreshToken.findOne({ tokenId: payload.jti });
    if (!tokenRecord) {
      return;
    }

    tokenRecord.revokedAt = new Date();
    await tokenRecord.save();
  } catch (_error) {
    // noop
  }
}

export async function revokeAllUserTokens(userId: string): Promise<void> {
  await RefreshToken.updateMany({ userId, revokedAt: null }, { $set: { revokedAt: new Date() } });
}
