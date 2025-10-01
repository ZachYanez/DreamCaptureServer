import axios from 'axios';
import crypto from 'node:crypto';
import { config } from '@config/index.js';
import { logger } from '@config/logger.js';

export type DreamStyle =
  | 'Anime'
  | 'Hyper-Realistic'
  | 'Surrealist'
  | 'Painting'
  | 'Comic Book'
  | 'Photographic'
  | 'Animated Movie'
  | 'Watercolor'
  | 'Noir';

export interface GenerationRequest {
  prompt: string;
  styles: DreamStyle[];
  imagesCount: number;
}

export interface GenerationResult {
  jobId: string;
  status: 'completed' | 'queued';
  imageUrls: string[];
}

function buildPrompt(prompt: string, styles: DreamStyle[]): string {
  const styleText = styles.length
    ? `Style: ${styles.join(', ')}.`
    : 'Style: user default aesthetic.';
  return `${prompt}\n${styleText}\nRender the dream with vibrant purples, oranges, and deep blacks.`;
}

export async function requestDreamImages({ prompt, styles, imagesCount }: GenerationRequest): Promise<GenerationResult> {
  const body = {
    prompt: buildPrompt(prompt, styles),
    images: imagesCount,
  };

  try {
    const response = await axios.post(
      config.nanoBanana.apiUrl,
      body,
      {
        headers: {
          Authorization: `Bearer ${config.nanoBanana.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data?.jobId && Array.isArray(response.data?.images)) {
      return {
        jobId: response.data.jobId,
        status: response.data.status ?? 'completed',
        imageUrls: response.data.images,
      };
    }

    if (Array.isArray(response.data)) {
      return {
        jobId: crypto.randomUUID(),
        status: 'completed',
        imageUrls: response.data,
      };
    }
  } catch (error) {
    logger.error({ error }, 'nano-banana generation error');
    throw error;
  }

  return {
    jobId: 'placeholder-job',
    status: 'completed',
    imageUrls: [
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80',
    ],
  };
}
