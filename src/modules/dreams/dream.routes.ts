import { Router } from 'express';
import { requireAuth } from '@middleware/auth.js';
import { requireActiveSubscription } from '@middleware/subscriptionGuard.js';
import { validate } from '@middleware/validate.js';
import {
  createDreamSchema,
  dreamIdParamSchema,
  listDreamsQuerySchema,
  regenerateDreamSchema,
  updateDreamSchema,
} from './dream.schemas.js';
import {
  createDreamHandler,
  deleteDreamHandler,
  getDreamHandler,
  listDreamsHandler,
  regenerateDreamHandler,
  updateDreamHandler,
} from './dream.controller.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate({ query: listDreamsQuerySchema }), listDreamsHandler);
router.post('/', requireActiveSubscription, validate({ body: createDreamSchema }), createDreamHandler);
router.get('/:id', validate({ params: dreamIdParamSchema }), getDreamHandler);
router.patch(
  '/:id',
  requireActiveSubscription,
  validate({ params: dreamIdParamSchema, body: updateDreamSchema }),
  updateDreamHandler
);
router.post(
  '/:id/regenerate',
  requireActiveSubscription,
  validate({ params: dreamIdParamSchema, body: regenerateDreamSchema }),
  regenerateDreamHandler
);
router.delete('/:id', requireActiveSubscription, validate({ params: dreamIdParamSchema }), deleteDreamHandler);

export default router;
