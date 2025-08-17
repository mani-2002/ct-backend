import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import * as authService from '../services/auth.service.js';

const router = Router();

const signupSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['user', 'admin']).optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

router.post('/signup', validate(signupSchema), async (req, res, next) => {
  try {
    const out = await authService.signup(req.body);
    res.json(out);
  } catch (e) {
    next(e);
  }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const out = await authService.login(req.body);
    res.json(out);
  } catch (e) {
    next(e);
  }
});

export default router;
