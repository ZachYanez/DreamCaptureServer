import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '@middleware/auth.js';
import { requireActiveSubscription } from '@middleware/subscriptionGuard.js';
import { uploadDreamReferenceImage } from './upload.controller.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/images', requireAuth, requireActiveSubscription, upload.single('image'), uploadDreamReferenceImage);

export default router;
