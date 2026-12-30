import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import type { PlaceReference } from '@wayyoudream/shared';
import { getDatabaseState } from '../config/database.js';
import { SavedPlaceModel, TripModel, type ITrip } from '../models/index.js';
import { findValidGuestSession } from '../services/auth/guestSession.service.js';
import { getPlacesProvider } from '../services/places/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function ensureDbConnected(): void {
  if (getDatabaseState() !== 'connected') {
    throw new ApiError(
      503,
      'DATABASE_UNAVAILABLE',
      'Database is currently unavailable. Please verify MongoDB Atlas IP allowlist.',
    );
  }
}

async function resolveOwnedTrip(req: Request, tripId: string): Promise<ITrip> {
  if (!Types.ObjectId.isValid(tripId)) throw ApiError.notFound('Trip not found.');
  const trip = await TripModel.findById(tripId);
  if (!trip) throw ApiError.notFound('Trip not found.');

  if (req.user && trip.ownerId && trip.ownerId.toString() === req.user.id) {
    return trip;
  }

  const guestSession = await findValidGuestSession(req);
  if (guestSession && trip.guestSessionId && trip.guestSessionId.toString() === guestSession.id) {
    return trip;
  }

  throw ApiError.forbidden('You do not have access to this trip.');
}

export async function getPlacesStatus(_req: Request, res: Response): Promise<void> {
  const provider = getPlacesProvider();
  sendSuccess(res, {
    provider: provider.name,
    configured: provider.isConfigured(),
  });
}

export async function searchPlaces(req: Request, res: Response): Promise<void> {
  const provider = getPlacesProvider();
  const { query, type, lat, lng, radiusMeters } = req.query as unknown as {
    query: string;
    type?: 'destination' | 'attraction' | 'restaurant' | 'hotel';
    lat?: number;
    lng?: number;
    radiusMeters?: number;
  };

  const places = await provider.searchPlaces({ query, type, lat, lng, radiusMeters });
  sendSuccess(res, {
    places,
    provider: provider.name,
    verified: true,
  });
}

export async function getPlaceDetails(req: Request, res: Response): Promise<void> {
  const placeId = typeof req.query.placeId === 'string' ? req.query.placeId.trim() : '';
  if (!placeId) {
    throw ApiError.badRequest('placeId query parameter is required.');
  }

  const provider = getPlacesProvider();
  const place = await provider.getPlaceDetails(placeId);
  if (!place) {
    throw ApiError.notFound('Place not found.');
  }

  sendSuccess(res, { place, provider: provider.name, verified: true });
}

export async function verifyTripPlaces(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const provider = getPlacesProvider();
  if (!provider.isConfigured()) {
    throw new ApiError(
      503,
      'PLACES_NOT_CONFIGURED',
      'Google Places API is not configured yet. Add GOOGLE_MAPS_API_KEY in server/.env to verify real venues.',
    );
  }

  const tripId = String(req.params.id ?? '');
  const trip = await resolveOwnedTrip(req, tripId);

  const accommodationHint = trip.preferences.accommodationTypes[0] || 'hotel';
  const dietaryHint =
    trip.preferences.dietaryPreferences[0] &&
    trip.preferences.dietaryPreferences[0] !== 'no-preference'
      ? `${trip.preferences.dietaryPreferences[0]} `
      : '';

  const [hotels, restaurants, attractions] = await Promise.all([
    provider.searchPlaces({
      query: `${accommodationHint} in ${trip.destination}`,
      type: 'hotel',
    }),
    provider.searchPlaces({
      query: `${dietaryHint}restaurants in ${trip.destination}`,
      type: 'restaurant',
    }),
    provider.searchPlaces({
      query: `top attractions in ${trip.destination}`,
      type: 'attraction',
    }),
  ]);

  // Ground existing AI-suggested itinerary activities where a close name match is found
  const allVerified: PlaceReference[] = [...attractions, ...restaurants, ...hotels];
  let matchedActivities = 0;

  const updatedDays = (trip.itinerary ?? []).map((day) => ({
    ...day,
    activities: day.activities.map((activity) => {
      if (activity.place?.source === 'provider_verified') return activity;
      const targetName = (activity.place?.name || activity.title).toLowerCase();
      const match = allVerified.find((vp) => {
        const candidate = vp.name.toLowerCase();
        return candidate.includes(targetName) || targetName.includes(candidate);
      });
      if (!match) return activity;
      matchedActivities += 1;
      return {
        ...activity,
        place: match,
        source: 'provider_verified' as const,
      };
    }),
  }));

  trip.hotels = hotels.slice(0, 6);
  trip.restaurants = restaurants.slice(0, 8);
  trip.attractions = attractions.slice(0, 8);
  trip.itinerary = updatedDays;
  trip.markModified('hotels');
  trip.markModified('restaurants');
  trip.markModified('attractions');
  trip.markModified('itinerary');
  await trip.save();

  sendSuccess(
    res,
    {
      hotels: trip.hotels,
      restaurants: trip.restaurants,
      attractions: trip.attractions,
      itinerary: trip.itinerary,
      matchedActivities,
    },
    200,
    `Fetched verified listings and matched ${matchedActivities} itinerary activities.`,
  );
}

export async function listSavedPlaces(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  ensureDbConnected();
  const saved = await SavedPlaceModel.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
  sendSuccess(res, { savedPlaces: saved });
}

export async function saveFavouritePlace(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  ensureDbConnected();

  const { placeId, name, location, category, imageUrl } = req.body as {
    placeId: string;
    name: string;
    location?: {
      formattedAddress?: string;
      country?: string;
      coordinates?: { lat: number; lng: number };
    };
    category?: 'destination' | 'attraction' | 'restaurant' | 'hotel';
    imageUrl?: string;
  };

  if (!placeId || !name) {
    throw ApiError.badRequest('placeId and name are required.');
  }

  const saved = await SavedPlaceModel.findOneAndUpdate(
    { userId: req.user.id, placeId },
    {
      $set: {
        name,
        location: location ?? {},
        category: category ?? 'destination',
        ...(imageUrl ? { imageUrl } : {}),
      },
    },
    { new: true, upsert: true },
  );

  sendSuccess(res, { savedPlace: saved }, 201, 'Saved to your favourites.');
}

export async function removeFavouritePlace(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  ensureDbConnected();

  const placeId = String(req.params.placeId ?? '');
  await SavedPlaceModel.deleteOne({ userId: req.user.id, placeId });
  sendSuccess(res, { removed: true }, 200, 'Removed from favourites.');
}
