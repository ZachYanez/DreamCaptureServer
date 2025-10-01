import createHttpError from 'http-errors';
import { asyncHandler } from '@utils/asyncHandler.js';
import { HttpStatus } from '@utils/httpStatus.js';
import { uploadImageBuffer } from '@services/storage.service.js';

export const uploadDreamReferenceImage = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw createHttpError(401, 'Unauthorized');
  }

  const file = req.file;
  if (!file) {
    throw createHttpError(400, 'No file uploaded');
  }

  const stored = await uploadImageBuffer(file.buffer, file.mimetype, {
    userId: req.user.id,
    folder: 'references',
  });

  res.status(HttpStatus.CREATED).json(stored);
});
