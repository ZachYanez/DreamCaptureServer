import { Router } from 'express';
import { validate } from '@middleware/validate.js';
import { loginSchema, logoutSchema, refreshSchema, registerSchema } from './auth.schemas.js';
import { loginHandler, logoutHandler, refreshHandler, registerHandler } from './auth.controller.js';

const router = Router();

router.post('/register', validate({ body: registerSchema }), registerHandler);
router.post('/login', validate({ body: loginSchema }), loginHandler);
router.post('/token', validate({ body: refreshSchema }), refreshHandler);
router.post('/logout', validate({ body: logoutSchema }), logoutHandler);

export default router;
