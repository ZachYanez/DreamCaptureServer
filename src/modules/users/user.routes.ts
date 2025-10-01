import { Router } from 'express';
import { requireAuth } from '@middleware/auth.js';
import { validate } from '@middleware/validate.js';
import { updateUserSchema } from './user.schemas.js';
import { getCurrentUser, updateCurrentUser } from './user.controller.js';

const router = Router();

router.get('/me', requireAuth, getCurrentUser);
router.patch('/me', requireAuth, validate({ body: updateUserSchema }), updateCurrentUser);

export default router;
