import 'express';

declare global {
  namespace Express {
    interface UserContext {
      id: string;
      subscriptionStatus: 'active' | 'inactive' | 'grace' | 'canceled';
      stylePreset?: string;
      token: string;
    }

    interface Request {
      user?: UserContext;
      rawBody?: string;
      file?: Express.Multer.File;
      files?: Express.Multer.File[];
    }
  }
}

export {};
