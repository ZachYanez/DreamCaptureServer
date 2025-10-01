import createHttpError from 'http-errors';
import { asyncHandler } from '@utils/asyncHandler.js';
import { HttpStatus } from '@utils/httpStatus.js';
import { User } from './user.model.js';

function mapUser(user: InstanceType<typeof User>) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    subscriptionStatus: user.subscriptionStatus,
    subscriptionExpiresAt: user.subscriptionExpiresAt,
    stylePresetPreferences: user.stylePresetPreferences,
    onboardingCompleted: user.onboardingCompleted,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export const getCurrentUser = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  res.status(HttpStatus.OK).json(mapUser(user));
});

export const updateCurrentUser = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  if (typeof req.body.displayName === 'string') {
    user.displayName = req.body.displayName;
  }

  if (Array.isArray(req.body.stylePresetPreferences)) {
    user.stylePresetPreferences = req.body.stylePresetPreferences;
  }

  await user.save();

  res.status(HttpStatus.OK).json(mapUser(user));
});
