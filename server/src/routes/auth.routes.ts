import { Router } from 'express';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updatePreferencesSchema,
  updateProfileSchema,
} from '@wayyoudream/shared';
import {
  forgotPassword,
  getMe,
  login,
  logout,
  refresh,
  register,
  resetPassword,
  updatePreferences,
  updateProfile,
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { strictRateLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authRouter = Router();

authRouter.post('/register', strictRateLimiter, validate(registerSchema), asyncHandler(register));
authRouter.post('/login', strictRateLimiter, validate(loginSchema), asyncHandler(login));
authRouter.post('/logout', asyncHandler(logout));
authRouter.post('/refresh', asyncHandler(refresh));
authRouter.post(
  '/forgot-password',
  strictRateLimiter,
  validate(forgotPasswordSchema),
  asyncHandler(forgotPassword),
);
authRouter.post(
  '/reset-password',
  strictRateLimiter,
  validate(resetPasswordSchema),
  asyncHandler(resetPassword),
);

authRouter.get('/me', requireAuth, asyncHandler(getMe));
authRouter.patch('/profile', requireAuth, validate(updateProfileSchema), asyncHandler(updateProfile));
authRouter.patch(
  '/preferences',
  requireAuth,
  validate(updatePreferencesSchema),
  asyncHandler(updatePreferences),
);
