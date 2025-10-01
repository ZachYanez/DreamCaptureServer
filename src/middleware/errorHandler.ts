import type { ErrorRequestHandler } from 'express';
import { HttpStatus } from '@utils/httpStatus.js';
import { logger } from '@config/logger.js';

export const notFoundHandler: ErrorRequestHandler = (_req, res) => {
  res.status(HttpStatus.NOT_FOUND).json({
    error: 'Not Found',
  });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err.status ?? err.statusCode ?? HttpStatus.INTERNAL_SERVER_ERROR;
  const response = {
    error: err.message ?? 'Unexpected error',
    details: err.errors ?? undefined,
  };

  if (status >= 500) {
    logger.error({ err }, 'Unhandled error');
  }

  res.status(status).json(response);
};
