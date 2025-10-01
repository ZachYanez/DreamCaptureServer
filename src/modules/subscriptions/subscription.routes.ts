import { Router } from 'express';
import { requireAuth } from '@middleware/auth.js';
import { validate } from '@middleware/validate.js';
import { verifySubscriptionSchema } from './subscription.schemas.js';
import { revenueCatWebhookHandler, verifySubscriptionHandler } from './subscription.controller.js';

const router = Router();

router.post('/verify', requireAuth, validate({ body: verifySubscriptionSchema }), verifySubscriptionHandler);
router.post('/webhook', revenueCatWebhookHandler);

export default router;
