import createHttpError from 'http-errors';
import { asyncHandler } from '@utils/asyncHandler.js';
import { HttpStatus } from '@utils/httpStatus.js';
import { getMonthlySummary } from './calendar.service.js';

export const getMonthlySummaryHandler = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }

  const month = typeof req.query.month === 'string' ? req.query.month : undefined;
  const summary = await getMonthlySummary(req.user.id, month ?? new Date().toISOString());

  res.status(HttpStatus.OK).json({ month, days: summary });
});
