import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import type {
  BudgetCategory,
  ItineraryDay,
  TripDetailDTO,
  TripPlanInput,
  TripSummaryDTO,
  UpdateBudgetInput,
  UpdateTripDraftInput,
} from '@wayyoudream/shared';
import { getDatabaseState } from '../config/database.js';
import { SavedPlaceModel, TripModel, type ITrip } from '../models/index.js';
import {
  findValidGuestSession,
  getOrCreateGuestSession,
  transferGuestSessionToUser,
} from '../services/auth/guestSession.service.js';
import { calculateTripBudget } from '../services/trips/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function ensureDbConnected(): void {
  if (getDatabaseState() !== 'connected') {
    throw new ApiError(
      503,
      'DATABASE_UNAVAILABLE',
      'Database is currently unavailable. Please verify MongoDB Atlas IP allowlist and connectivity, then try again.',
    );
  }
}

export function computeTripDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const end = new Date(`${endDate}T00:00:00Z`).getTime();
  return Math.max(1, Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1);
}

function toTripSummaryDTO(trip: ITrip): TripSummaryDTO {
  return {
    id: trip._id.toString(),
    title: trip.title,
    destination: trip.destination,
    startingLocation: trip.startingLocation,
    startDate: trip.travelDates.startDate,
    endDate: trip.travelDates.endDate,
    travellers: trip.travellers,
    totalBudget: trip.budget,
    currency: trip.currency,
    status: trip.status,
    coverImageUrl: trip.coverImageUrl,
    daysCount: computeTripDays(trip.travelDates.startDate, trip.travelDates.endDate),
    updatedAt: trip.updatedAt.toISOString(),
  };
}

function toTripDetailDTO(trip: ITrip): TripDetailDTO {
  return {
    id: trip._id.toString(),
    title: trip.title,
    destination: trip.destination,
    startingLocation: trip.startingLocation,
    startDate: trip.travelDates.startDate,
    endDate: trip.travelDates.endDate,
    durationDays: computeTripDays(trip.travelDates.startDate, trip.travelDates.endDate),
    travellers: trip.travellers,
    totalBudget: trip.budget,
    currency: trip.currency,
    preferences: trip.preferences,
    overview: trip.overview,
    itinerary: trip.itinerary ?? [],
    attractions: trip.attractions ?? [],
    restaurants: trip.restaurants ?? [],
    hotels: trip.hotels ?? [],
    generalTips: trip.generalTips ?? [],
    budgetBreakdown: trip.budgetBreakdown,
    coverImageUrl: trip.coverImageUrl,
    status: trip.status,
    isGuest: Boolean(trip.guestSessionId && !trip.ownerId),
    expiresAt: trip.expiresAt?.toISOString(),
    createdAt: trip.createdAt.toISOString(),
    updatedAt: trip.updatedAt.toISOString(),
  };
}

async function resolveTripWithOwnership(req: Request, tripId: string): Promise<ITrip> {
  if (!Types.ObjectId.isValid(tripId)) {
    throw ApiError.notFound('Trip not found.');
  }

  const trip = await TripModel.findById(tripId);
  if (!trip) {
    throw ApiError.notFound('Trip not found.');
  }

  // Authenticated owner match
  if (req.user && trip.ownerId && trip.ownerId.toString() === req.user.id) {
    return trip;
  }

  // Server-managed HTTP-only guest session owner match
  if (!req.user || !trip.ownerId) {
    const guestSession = await findValidGuestSession(req);
    if (
      guestSession &&
      trip.guestSessionId &&
      trip.guestSessionId.toString() === guestSession.id
    ) {
      return trip;
    }
  }

  throw ApiError.forbidden('You do not have access to this trip.');
}

export async function listMyTrips(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  ensureDbConnected();

  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';

  const filter: Record<string, unknown> = { ownerId: req.user.id };
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { destination: { $regex: escaped, $options: 'i' } },
    ];
  }

  const trips = await TripModel.find(filter).sort({ updatedAt: -1 });
  const summaries = trips.map(toTripSummaryDTO);
  const savedPlacesCount = await SavedPlaceModel.countDocuments({ userId: req.user.id });

  sendSuccess(res, {
    trips: summaries,
    stats: {
      totalTrips: summaries.length,
      upcomingTrips: summaries.filter((t) => t.status === 'upcoming' || t.status === 'planned').length,
      completedTrips: summaries.filter((t) => t.status === 'completed').length,
      savedPlaces: savedPlacesCount,
    },
  });
}

export async function listGuestTrips(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const guestSession = await findValidGuestSession(req);
  if (!guestSession) {
    sendSuccess(res, { trips: [], expiresAt: null });
    return;
  }

  const trips = await TripModel.find({
    guestSessionId: new Types.ObjectId(guestSession.id),
  }).sort({ updatedAt: -1 });

  sendSuccess(res, {
    trips: trips.map(toTripSummaryDTO),
    expiresAt: guestSession.expiresAt.toISOString(),
  });
}

export async function createTrip(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const input = req.body as TripPlanInput;
  const days = computeTripDays(input.startDate, input.endDate);
  const generatedTitle = input.title?.trim() || `${days}-Day ${input.destination} Trip`;

  let ownerFields: Record<string, unknown>;
  if (req.user) {
    ownerFields = { ownerId: new Types.ObjectId(req.user.id) };
  } else {
    const guestSession = await getOrCreateGuestSession(req, res);
    ownerFields = {
      guestSessionId: new Types.ObjectId(guestSession.id),
      expiresAt: guestSession.expiresAt,
    };
  }

  const trip = await TripModel.create({
    ...ownerFields,
    title: generatedTitle,
    destination: input.destination,
    startingLocation: input.startingLocation,
    travelDates: {
      startDate: input.startDate,
      endDate: input.endDate,
    },
    travellers: input.travellers,
    budget: input.totalBudget,
    currency: input.currency,
    preferences: input.preferences,
    status: 'draft',
  });

  sendSuccess(
    res,
    { trip: toTripDetailDTO(trip) },
    201,
    req.user
      ? 'Trip draft saved to your account.'
      : 'Guest trip draft saved. Sign in anytime to keep it permanently.',
  );
}

export async function getTripById(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const tripId = String(req.params.id ?? '');
  const trip = await resolveTripWithOwnership(req, tripId);
  sendSuccess(res, { trip: toTripDetailDTO(trip) });
}

export async function updateTrip(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const tripId = String(req.params.id ?? '');
  const trip = await resolveTripWithOwnership(req, tripId);
  const updates = req.body as UpdateTripDraftInput;

  if (updates.title !== undefined) trip.title = updates.title;
  if (updates.destination !== undefined) trip.destination = updates.destination;
  if (updates.startingLocation !== undefined) trip.startingLocation = updates.startingLocation;
  if (updates.startDate !== undefined) trip.travelDates.startDate = updates.startDate;
  if (updates.endDate !== undefined) trip.travelDates.endDate = updates.endDate;
  if (updates.travellers !== undefined) trip.travellers = updates.travellers;
  if (updates.totalBudget !== undefined) trip.budget = updates.totalBudget;
  if (updates.currency !== undefined) trip.currency = updates.currency;
  if (updates.preferences !== undefined) trip.preferences = updates.preferences;
  if (updates.status !== undefined) trip.status = updates.status;

  if (trip.travelDates.endDate < trip.travelDates.startDate) {
    throw ApiError.badRequest('Return date must be on or after departure date.');
  }

  await trip.save();
  sendSuccess(res, { trip: toTripDetailDTO(trip) }, 200, 'Trip updated successfully.');
}

export async function deleteTrip(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const tripId = String(req.params.id ?? '');
  const trip = await resolveTripWithOwnership(req, tripId);
  await TripModel.deleteOne({ _id: trip._id });
  sendSuccess(res, { deleted: true }, 200, 'Trip deleted.');
}

export async function duplicateTrip(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  ensureDbConnected();

  const tripId = String(req.params.id ?? '');
  const source = await resolveTripWithOwnership(req, tripId);

  const copyTitle = `${source.title.replace(/ \(Copy\)$/, '')} (Copy)`.slice(0, 160);
  const cloned = await TripModel.create({
    ownerId: new Types.ObjectId(req.user.id),
    title: copyTitle,
    destination: source.destination,
    startingLocation: source.startingLocation,
    travelDates: { ...source.travelDates },
    travellers: { ...source.travellers },
    budget: source.budget,
    currency: source.currency,
    preferences: source.preferences,
    overview: source.overview,
    itinerary: source.itinerary ?? [],
    attractions: source.attractions ?? [],
    restaurants: source.restaurants ?? [],
    hotels: source.hotels ?? [],
    generalTips: source.generalTips ?? [],
    budgetBreakdown: source.budgetBreakdown,
    coverImageUrl: source.coverImageUrl,
    status: 'draft',
  });

  sendSuccess(res, { trip: toTripDetailDTO(cloned) }, 201, 'Trip duplicated as a new draft.');
}

export async function claimGuestTrips(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  ensureDbConnected();

  const transferredCount = await transferGuestSessionToUser(req, res, req.user.id);
  sendSuccess(
    res,
    { transferredCount },
    200,
    transferredCount > 0
      ? `Saved ${transferredCount} guest trip(s) to your account.`
      : 'No guest trips to transfer.',
  );
}

export async function updateTripItinerary(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const tripId = String(req.params.id ?? '');
  const trip = await resolveTripWithOwnership(req, tripId);
  const { itinerary } = req.body as { itinerary: ItineraryDay[] };

  trip.itinerary = itinerary;
  trip.budgetBreakdown = calculateTripBudget({
    currency: trip.currency,
    totalBudget: trip.budget,
    durationDays: computeTripDays(trip.travelDates.startDate, trip.travelDates.endDate),
    adults: trip.travellers.adults,
    children: trip.travellers.children,
    itinerary,
  });
  trip.markModified('itinerary');
  trip.markModified('budgetBreakdown');
  await trip.save();

  sendSuccess(res, { trip: toTripDetailDTO(trip) }, 200, 'Itinerary changes saved.');
}

export async function updateTripBudget(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const tripId = String(req.params.id ?? '');
  const trip = await resolveTripWithOwnership(req, tripId);
  const input = req.body as UpdateBudgetInput;

  if (input.totalBudget !== undefined) trip.budget = input.totalBudget;
  if (input.currency !== undefined) trip.currency = input.currency;

  trip.budgetBreakdown = calculateTripBudget({
    currency: trip.currency,
    totalBudget: trip.budget,
    durationDays: computeTripDays(trip.travelDates.startDate, trip.travelDates.endDate),
    adults: trip.travellers.adults,
    children: trip.travellers.children,
    itinerary: trip.itinerary ?? [],
    categoryOverrides: input.categoryOverrides as Partial<Record<BudgetCategory, number>> | undefined,
  });
  trip.markModified('budgetBreakdown');
  await trip.save();

  sendSuccess(res, { trip: toTripDetailDTO(trip) }, 200, 'Budget recalculated and saved.');
}
