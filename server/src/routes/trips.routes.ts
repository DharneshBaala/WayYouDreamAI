import { Router } from 'express';
import {
  tripPlanInputSchema,
  updateBudgetSchema,
  updateItineraryDaysSchema,
  updateTripDraftSchema,
} from '@wayyoudream/shared';
import {
  claimGuestTrips,
  createTrip,
  deleteTrip,
  duplicateTrip,
  getTripById,
  listGuestTrips,
  listMyTrips,
  updateTrip,
  updateTripBudget,
  updateTripItinerary,
} from '../controllers/trips.controller.js';
import {
  createOrRotateShareLink,
  exportTripPdf,
  getTripShareStatus,
  revokeTripShare,
} from '../controllers/share.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const tripsRouter = Router();

// Authenticated dashboard listing
tripsRouter.get('/', requireAuth, asyncHandler(listMyTrips));

// Guest session draft listing (reads HTTP-only wyd_guest cookie)
tripsRouter.get('/guest', asyncHandler(listGuestTrips));

// Claim guest trips into authenticated account
tripsRouter.post('/claim-guest', requireAuth, asyncHandler(claimGuestTrips));

// Guest or authenticated trip draft creation & single-trip operations
tripsRouter.post('/', optionalAuth, validate(tripPlanInputSchema), asyncHandler(createTrip));
tripsRouter.get('/:id', optionalAuth, asyncHandler(getTripById));
tripsRouter.patch('/:id', optionalAuth, validate(updateTripDraftSchema), asyncHandler(updateTrip));
tripsRouter.patch(
  '/:id/itinerary',
  optionalAuth,
  validate(updateItineraryDaysSchema),
  asyncHandler(updateTripItinerary),
);
tripsRouter.patch(
  '/:id/budget',
  optionalAuth,
  validate(updateBudgetSchema),
  asyncHandler(updateTripBudget),
);
tripsRouter.post('/:id/duplicate', requireAuth, asyncHandler(duplicateTrip));
tripsRouter.get('/:id/export/pdf', optionalAuth, asyncHandler(exportTripPdf));
tripsRouter.get('/:id/share', requireAuth, asyncHandler(getTripShareStatus));
tripsRouter.post('/:id/share', requireAuth, asyncHandler(createOrRotateShareLink));
tripsRouter.delete('/:id/share', requireAuth, asyncHandler(revokeTripShare));
tripsRouter.delete('/:id', optionalAuth, asyncHandler(deleteTrip));
