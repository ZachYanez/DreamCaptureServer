import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from '@config/index.js';
import { logger } from '@config/logger.js';
import authRoutes from '@modules/auth/auth.routes.js';
import userRoutes from '@modules/users/user.routes.js';
import dreamRoutes from '@modules/dreams/dream.routes.js';
import subscriptionRoutes from '@modules/subscriptions/subscription.routes.js';
import calendarRoutes from '@modules/calendar/calendar.routes.js';
import uploadRoutes from '@modules/uploads/upload.routes.js';
import { errorHandler, notFoundHandler } from '@middleware/errorHandler.js';

export function createApp() {
  const app = express();

  const allowedOrigins = config.clientOrigins;

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    })
  );

  app.use(helmet());

  app.use(
    morgan('dev', {
      stream: {
        write: (message) => logger.info(message.trim()),
      },
    })
  );

  app.use(
    express.json({
      limit: '5mb',
      verify: (req, _res, buf) => {
        if (req.originalUrl.startsWith('/api/subscriptions/webhook')) {
          (req as any).rawBody = buf.toString();
        }
      },
    })
  );
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/dreams', dreamRoutes);
  app.use('/api/uploads', uploadRoutes);
  app.use('/api/subscriptions', subscriptionRoutes);
  app.use('/api/calendar', calendarRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
