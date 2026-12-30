import { Router } from 'express';
import { placeSearchQuerySchema } from '@wayyoudream/shared';
import {
  getPlaceDetails,
  getPlacesStatus,
  listSavedPlaces,
  removeFavouritePlace,
  saveFavouritePlace,
  searchPlaces,
  verifyTripPlaces,
} from '../controllers/places.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const placesRouter = Router();

placesRouter.get('/status', getPlacesStatus);
placesRouter.get('/search', validate(placeSearchQuerySchema, 'query'), asyncHandler(searchPlaces));
placesRouter.get('/details', asyncHandler(getPlaceDetails));
placesRouter.post('/verify-trip/:id', optionalAuth, asyncHandler(verifyTripPlaces));

// Authenticated favourites
placesRouter.get('/saved', requireAuth, asyncHandler(listSavedPlaces));
placesRouter.post('/saved', requireAuth, asyncHandler(saveFavouritePlace));
placesRouter.delete('/saved/:placeId', requireAuth, asyncHandler(removeFavouritePlace));
