import { Router } from 'express';
import { requireAuth } from '@middleware/auth.js';
import { getMonthlySummaryHandler } from './calendar.controller.js';

const router = Router();

router.get('/month', requireAuth, getMonthlySummaryHandler);

export default router;
