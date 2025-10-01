import axios from 'axios';
import { v4 as uuid } from 'uuid';
import { getFirebaseStorage } from '@config/firebase.js';
import { logger } from '@config/logger.js';

interface UploadOptions {
  dreamId: string;
}

export interface StoredImage {
  storagePath: string;
  url: string;
}

export async function uploadImageFromUrl(imageUrl: string, options: UploadOptions): Promise<StoredImage> {
  const bucket = getFirebaseStorage();
  const fileExtension = imageUrl.split('?')[0].split('.').pop() ?? 'jpg';
  const storagePath = `dreams/${options.dreamId}/${uuid()}.${fileExtension}`;

  try {
    const response = await axios.get<ArrayBuffer>(imageUrl, { responseType: 'arraybuffer' });
    const file = bucket.file(storagePath);
    await file.save(Buffer.from(response.data), {
      metadata: {
        contentType: `image/${fileExtension}`,
      },
      public: false,
    });

    const [signedUrl] = await file.getSignedUrl({
      version: 'v4',
      action: 'read',
      expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });

    return { storagePath, url: signedUrl };
  } catch (error) {
    logger.error({ error }, 'Failed to upload dream image to Firebase');
    throw error;
  }
}

export async function uploadImageBuffer(
  buffer: Buffer,
  mimeType: string,
  options: { userId: string; folder?: string }
): Promise<StoredImage> {
  const bucket = getFirebaseStorage();
  const extension = mimeType.split('/')[1] ?? 'jpg';
  const folder = options.folder ?? 'uploads';
  const storagePath = `${folder}/${options.userId}/${uuid()}.${extension}`;

  try {
    const file = bucket.file(storagePath);
    await file.save(buffer, {
      metadata: { contentType: mimeType },
      public: false,
    });

    const [signedUrl] = await file.getSignedUrl({
      version: 'v4',
      action: 'read',
      expires: Date.now() + 1000 * 60 * 60 * 24,
    });

    return { storagePath, url: signedUrl };
  } catch (error) {
    logger.error({ error }, 'Failed to upload buffer to Firebase');
    throw error;
  }
}
