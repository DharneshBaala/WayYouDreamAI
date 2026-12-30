import { Router } from 'express';
import { getSharedTripByToken } from '../controllers/share.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const shareRouter = Router();

shareRouter.get('/:token', asyncHandler(getSharedTripByToken));
