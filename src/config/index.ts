import dotenv from 'dotenv';
import path from 'path';

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: path.resolve(process.cwd(), envFile) });

function requireEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config = {
  env: process.env.NODE_ENV ?? 'development',
  isProduction: (process.env.NODE_ENV ?? 'development') === 'production',
  port: Number(process.env.PORT ?? 4000),
  mongoUri: requireEnv('MONGODB_URI'),
  jwt: {
    accessSecret: requireEnv('JWT_ACCESS_SECRET'),
    refreshSecret: requireEnv('JWT_REFRESH_SECRET'),
    accessTtl: requireEnv('JWT_ACCESS_TTL', '15m'),
    refreshTtl: requireEnv('JWT_REFRESH_TTL', '30d'),
  },
  firebase: {
    projectId: requireEnv('FIREBASE_PROJECT_ID'),
    clientEmail: requireEnv('FIREBASE_CLIENT_EMAIL'),
    privateKey: requireEnv('FIREBASE_PRIVATE_KEY').replace(/\\n/g, '\n'),
    storageBucket: requireEnv('FIREBASE_STORAGE_BUCKET'),
  },
  nanoBanana: {
    apiUrl: requireEnv('NANO_BANANA_API_URL'),
    apiKey: requireEnv('NANO_BANANA_API_KEY'),
  },
  revenueCat: {
    apiKey: requireEnv('REVENUECAT_API_KEY'),
    webhookSecret: requireEnv('REVENUECAT_WEBHOOK_SECRET'),
  },
  clientOrigins: (() => {
    const raw = process.env.CLIENT_ORIGINS ?? process.env.CLIENT_BASE_URL ?? '';
    const origins = raw
      .split(',')
      .map((value) => value.trim())
      .filter((value) => value.length > 0);

    if (!origins.length) {
      throw new Error('Missing required environment variable: CLIENT_BASE_URL or CLIENT_ORIGINS');
    }

    return origins;
  })(),
}; 

export type AppConfig = typeof config;
