import createHttpError from 'http-errors';
import mongoose from 'mongoose';
import { Dream } from './dream.model.js';
import { requestDreamImages, DreamStyle } from '@services/nanoBanana.service.js';
import { uploadImageFromUrl } from '@services/storage.service.js';
import { logger } from '@config/logger.js';

interface CreateDreamInput {
  title: string;
  description: string;
  styles?: string[];
  dreamDate?: string;
  imagesCount?: number;
}

interface UpdateDreamInput {
  title?: string;
  description?: string;
  styles?: string[];
  favoriteImageId?: string;
}

export async function createDream(userId: string, input: CreateDreamInput) {
  const dreamDate = input.dreamDate ? new Date(input.dreamDate) : new Date();
  const styles = input.styles ?? [];
  const imagesCount = input.imagesCount ?? 3;

  const dream = await Dream.create({
    userId: new mongoose.Types.ObjectId(userId),
    title: input.title,
    description: input.description,
    styles,
    dreamDate,
    status: 'generating',
    generationLog: [
      { status: 'created', detail: 'Dream created by user', at: new Date() },
      { status: 'generating', detail: 'Queued for nano-banana', at: new Date() },
    ],
  });

  try {
    const result = await requestDreamImages({
      prompt: input.description,
      styles: styles as DreamStyle[],
      imagesCount,
    });

    const storedImages = await Promise.all(
      result.imageUrls.map(async (url) => uploadImageFromUrl(url, { dreamId: dream.id }))
    );

    dream.images = storedImages.map((image) => ({
      _id: new mongoose.Types.ObjectId(),
      storagePath: image.storagePath,
      url: image.url,
      isFavorite: false,
      createdAt: new Date(),
    }));

    dream.status = 'completed';
    dream.generationLog.push({
      status: 'completed',
      detail: `Received ${storedImages.length} images from nano-banana`,
      at: new Date(),
    });
  } catch (error) {
    logger.error({ error }, 'Dream generation failed');
    dream.status = 'failed';
    dream.generationLog.push({
      status: 'failed',
      detail: 'Image generation failed',
      at: new Date(),
    });
  }

  await dream.save();
  return dream.toJSON();
}

export async function listDreams(userId: string, params: { from?: string; to?: string; month?: string; limit?: number }) {
  const query: Record<string, unknown> = {
    userId: new mongoose.Types.ObjectId(userId),
    deletedAt: { $exists: false },
  };

  if (params.month) {
    const monthDate = new Date(params.month);
    const start = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
    const end = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0, 23, 59, 59, 999);
    query.dreamDate = { $gte: start, $lte: end };
  }

  if (params.from || params.to) {
    const dateQuery: Record<string, Date> = {};
    if (params.from) {
      dateQuery.$gte = new Date(params.from);
    }
    if (params.to) {
      dateQuery.$lte = new Date(params.to);
    }
    query.dreamDate = dateQuery;
  }

  const limit = params.limit ?? 20;

  const dreams = await Dream.find(query as never)
    .sort({ dreamDate: -1, createdAt: -1 })
    .limit(limit);

  return dreams.map((dream) => dream.toJSON());
}

export async function getDream(userId: string, dreamId: string) {
  const dream = await Dream.findOne({
    _id: new mongoose.Types.ObjectId(dreamId),
    userId: new mongoose.Types.ObjectId(userId),
    deletedAt: { $exists: false },
  });

  if (!dream) {
    throw createHttpError(404, 'Dream not found');
  }

  return dream.toJSON();
}

export async function updateDream(userId: string, dreamId: string, input: UpdateDreamInput) {
  const dream = await Dream.findOne({
    _id: new mongoose.Types.ObjectId(dreamId),
    userId: new mongoose.Types.ObjectId(userId),
    deletedAt: { $exists: false },
  });

  if (!dream) {
    throw createHttpError(404, 'Dream not found');
  }

  if (input.title) {
    dream.title = input.title;
  }
  if (input.description) {
    dream.description = input.description;
  }
  if (input.styles) {
    dream.styles = input.styles;
  }
  if (input.favoriteImageId) {
    dream.images = dream.images.map((image) => ({
      ...image,
      isFavorite: image._id.toString() === input.favoriteImageId,
    }));
  }

  await dream.save();
  return dream.toJSON();
}

export async function regenerateDream(
  userId: string,
  dreamId: string,
  input: { description?: string; styles?: string[]; imagesCount?: number }
) {
  const dream = await Dream.findOne({
    _id: new mongoose.Types.ObjectId(dreamId),
    userId: new mongoose.Types.ObjectId(userId),
    deletedAt: { $exists: false },
  });

  if (!dream) {
    throw createHttpError(404, 'Dream not found');
  }

  const description = input.description ?? dream.description;
  const styles = input.styles ?? dream.styles;
  const imagesCount = input.imagesCount ?? 3;

  dream.status = 'generating';
  dream.generationLog.push({
    status: 'generating',
    detail: 'Regeneration requested by user',
    at: new Date(),
  });

  try {
    const result = await requestDreamImages({
      prompt: description,
      styles: styles as DreamStyle[],
      imagesCount,
    });

    const storedImages = await Promise.all(
      result.imageUrls.map(async (url) => uploadImageFromUrl(url, { dreamId: dream.id }))
    );

    dream.description = description;
    dream.styles = styles;
    dream.promptVersion += 1;
    dream.images = storedImages.map((image) => ({
      _id: new mongoose.Types.ObjectId(),
      storagePath: image.storagePath,
      url: image.url,
      isFavorite: false,
      createdAt: new Date(),
    }));
    dream.status = 'completed';
    dream.generationLog.push({
      status: 'completed',
      detail: `Regeneration produced ${storedImages.length} images`,
      at: new Date(),
    });
  } catch (error) {
    logger.error({ error }, 'Dream regeneration failed');
    dream.status = 'failed';
    dream.generationLog.push({
      status: 'failed',
      detail: 'Regeneration failed',
      at: new Date(),
    });
  }

  await dream.save();
  return dream.toJSON();
}

export async function deleteDream(userId: string, dreamId: string) {
  const dream = await Dream.findOneAndUpdate(
    {
      _id: new mongoose.Types.ObjectId(dreamId),
      userId: new mongoose.Types.ObjectId(userId),
      deletedAt: { $exists: false },
    },
    { $set: { deletedAt: new Date() } },
    { new: true }
  );

  if (!dream) {
    throw createHttpError(404, 'Dream not found');
  }
}
