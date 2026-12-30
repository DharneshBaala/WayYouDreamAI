import { Router } from 'express';
import {
  aiChatRequestSchema,
  applyChangeRequestSchema,
  generateItineraryRequestSchema,
  regenerateDayRequestSchema,
} from '@wayyoudream/shared';
import {
  applyProposedChange,
  chatWithAssistant,
  generateItinerary,
  getConversation,
  regenerateDay,
} from '../controllers/ai.controller.js';
import { optionalAuth } from '../middleware/auth.js';
import { strictRateLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const aiRouter = Router();

aiRouter.get('/conversations', optionalAuth, asyncHandler(getConversation));

aiRouter.post(
  '/generate-itinerary',
  strictRateLimiter,
  optionalAuth,
  validate(generateItineraryRequestSchema),
  asyncHandler(generateItinerary),
);

aiRouter.post(
  '/regenerate-day',
  strictRateLimiter,
  optionalAuth,
  validate(regenerateDayRequestSchema),
  asyncHandler(regenerateDay),
);

aiRouter.post(
  '/chat',
  strictRateLimiter,
  optionalAuth,
  validate(aiChatRequestSchema),
  asyncHandler(chatWithAssistant),
);

aiRouter.post(
  '/apply-change',
  optionalAuth,
  validate(applyChangeRequestSchema),
  asyncHandler(applyProposedChange),
);
