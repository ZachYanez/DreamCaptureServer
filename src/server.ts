import { createApp } from './app.js';
import { config } from '@config/index.js';
import { connectMongo } from '@config/mongo.js';
import { logger } from '@config/logger.js';

async function bootstrap() {
  try {
    await connectMongo();
    const app = createApp();
    app.listen(config.port, () => {
      logger.info(`API listening on port ${config.port}`);
    });
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
}

bootstrap();
