import mongoose from 'mongoose';
import { config } from './index.js';
import { logger } from './logger.js';

export async function connectMongo(): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);
  try {
    const connection = await mongoose.connect(config.mongoUri);
    logger.info('Connected to MongoDB');
    return connection;
  } catch (error) {
    logger.error({ error }, 'MongoDB connection error');
    throw error;
  }
}
