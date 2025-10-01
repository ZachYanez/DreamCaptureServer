import { RequestHandler } from 'express';
import { HttpStatus } from '@utils/httpStatus.js';
import { asyncHandler } from '@utils/asyncHandler.js';
import { login, logout, refresh, register } from './auth.service.js';

export const registerHandler: RequestHandler = asyncHandler(async (req, res) => {
  const { user, tokens } = await register(req.body);
  res.status(HttpStatus.CREATED).json({ user, tokens });
});

export const loginHandler: RequestHandler = asyncHandler(async (req, res) => {
  const { user, tokens } = await login(req.body);
  res.status(HttpStatus.OK).json({ user, tokens });
});

export const refreshHandler: RequestHandler = asyncHandler(async (req, res) => {
  const tokens = await refresh(req.body.refreshToken);
  res.status(HttpStatus.OK).json(tokens);
});

export const logoutHandler: RequestHandler = asyncHandler(async (req, res) => {
  await logout(req.body.refreshToken);
  res.status(HttpStatus.NO_CONTENT).send();
});
