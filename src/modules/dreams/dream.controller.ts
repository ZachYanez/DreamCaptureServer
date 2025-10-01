import createHttpError from 'http-errors';
import { asyncHandler } from '@utils/asyncHandler.js';
import { HttpStatus } from '@utils/httpStatus.js';
import {
  createDream,
  deleteDream,
  getDream,
  listDreams,
  regenerateDream,
  updateDream,
} from './dream.service.js';

export const createDreamHandler = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }
  const dream = await createDream(req.user.id, req.body);
  res.status(HttpStatus.CREATED).json(dream);
});

export const listDreamsHandler = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }
  const dreams = await listDreams(req.user.id, req.query as any);
  res.status(HttpStatus.OK).json(dreams);
});

export const getDreamHandler = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }
  const dream = await getDream(req.user.id, req.params.id);
  res.status(HttpStatus.OK).json(dream);
});

export const updateDreamHandler = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }
  const dream = await updateDream(req.user.id, req.params.id, req.body);
  res.status(HttpStatus.OK).json(dream);
});

export const regenerateDreamHandler = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }
  const dream = await regenerateDream(req.user.id, req.params.id, req.body);
  res.status(HttpStatus.OK).json(dream);
});

export const deleteDreamHandler = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }
  await deleteDream(req.user.id, req.params.id);
  res.status(HttpStatus.NO_CONTENT).send();
});
