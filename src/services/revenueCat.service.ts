import axios from 'axios';
import { config } from '@config/index.js';
import { logger } from '@config/logger.js';

interface VerificationInput {
  appUserId: string;
  receipt: string;
  platform: 'ios';
}

export interface SubscriptionStatus {
  status: 'active' | 'inactive' | 'grace' | 'canceled';
  expirationDate?: Date;
  originalResponse?: unknown;
}

const revenueCatClient = axios.create({
  baseURL: 'https://api.revenuecat.com/v1',
  headers: {
    Authorization: `Bearer ${config.revenueCat.apiKey}`,
    'Content-Type': 'application/json',
  },
});

export async function verifySubscription(input: VerificationInput): Promise<SubscriptionStatus> {
  try {
    const response = await revenueCatClient.post('/receipts', {
      app_user_id: input.appUserId,
      fetch_token: input.receipt,
      platform: input.platform,
    });

    const subscriptions = response.data?.subscriber?.subscriptions ?? {};
    const activeSubscription = Object.values<any>(subscriptions).find(
      (sub) => sub.store === 'app_store' && sub.is_active
    );

    if (activeSubscription) {
      return {
        status: 'active',
        expirationDate: activeSubscription.expires_date ? new Date(activeSubscription.expires_date) : undefined,
        originalResponse: response.data,
      };
    }

    return {
      status: 'inactive',
      originalResponse: response.data,
    };
  } catch (error) {
    logger.error({ error }, 'RevenueCat verification failed');
    throw error;
  }
}

export function verifyWebhookSignature(signature: string, payload: string): boolean {
  if (!signature) {
    return false;
  }

  const expected = Buffer.from(config.revenueCat.webhookSecret);
  const provided = Buffer.from(signature);
  return expected.length && provided.length && expected.equals(provided);
}
