import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { env } from '../config/env.js';
import { getDatabaseState } from '../config/database.js';
import { TripModel, TripShareModel, type ITrip } from '../models/index.js';
import { generateOpaqueToken, sha256 } from '../services/auth/token.service.js';
import { findValidGuestSession } from '../services/auth/guestSession.service.js';
import { streamTripPdf } from '../services/pdf/index.js';
import { computeTripDays } from './trips.controller.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function ensureDbConnected(): void {
  if (getDatabaseState() !== 'connected') {
    throw new ApiError(
      503,
      'DATABASE_UNAVAILABLE',
      'Database is currently unavailable. Please verify MongoDB Atlas connectivity.',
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

function toPublicSharedTrip(trip: ITrip) {
  // Never expose ownerId, guestSessionId, internal _id, or account info
  return {
    title: trip.title,
    destination: trip.destination,
    startDate: trip.travelDates.startDate,
    endDate: trip.travelDates.endDate,
    durationDays: computeTripDays(trip.travelDates.startDate, trip.travelDates.endDate),
    travellers: trip.travellers,
    totalBudget: trip.budget,
    currency: trip.currency,
    overview: trip.overview,
    itinerary: trip.itinerary ?? [],
    hotels: trip.hotels ?? [],
    restaurants: trip.restaurants ?? [],
    attractions: trip.attractions ?? [],
    generalTips: trip.generalTips ?? [],
    budgetBreakdown: trip.budgetBreakdown,
  };
}

export async function getTripShareStatus(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  ensureDbConnected();

  const trip = await resolveOwnedTrip(req, String(req.params.id ?? ''));
  const active = await TripShareModel.findOne({
    tripId: trip._id,
    revokedAt: { $exists: false },
    $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: new Date() } }],
  }).lean();

  sendSuccess(res, {
    active: Boolean(active),
    visibility: active?.visibility ?? null,
    expiresAt: active?.expiresAt ? new Date(active.expiresAt).toISOString() : null,
  });
}

export async function createOrRotateShareLink(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  ensureDbConnected();

  const trip = await resolveOwnedTrip(req, String(req.params.id ?? ''));
  const { visibility = 'unlisted', expiresInDays } = (req.body ?? {}) as {
    visibility?: 'public' | 'unlisted' | 'private';
    expiresInDays?: number | null;
  };

  // Revoke any previous active share link for this trip
  await TripShareModel.updateMany(
    { tripId: trip._id, revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date() } },
  );

  const rawToken = generateOpaqueToken(32);
  const expiresAt =
    typeof expiresInDays === 'number' && expiresInDays > 0
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : undefined;

  await TripShareModel.create({
    tripId: trip._id,
    tokenHash: sha256(rawToken),
    visibility,
    ...(expiresAt ? { expiresAt } : {}),
  });

  const shareUrl = `${env.CLIENT_URL.replace(/\/$/, '')}/shared/${rawToken}`;

  sendSuccess(
    res,
    {
      shareUrl,
      visibility,
      expiresAt: expiresAt?.toISOString() ?? null,
    },
    201,
    'Shareable link created. Save or copy it now—only its cryptographic hash is stored.',
  );
}

export async function revokeTripShare(req: Request, res: Response): Promise<void> {
  if (!req.user) throw ApiError.unauthorized();
  ensureDbConnected();

  const trip = await resolveOwnedTrip(req, String(req.params.id ?? ''));
  await TripShareModel.updateMany(
    { tripId: trip._id, revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date() } },
  );

  sendSuccess(res, { revoked: true }, 200, 'Share link revoked.');
}

export async function getSharedTripByToken(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const rawToken = String(req.params.token ?? '').trim();
  if (rawToken.length < 32) {
    throw ApiError.notFound('Shared itinerary link is invalid or expired.');
  }

  const share = await TripShareModel.findOne({
    tokenHash: sha256(rawToken),
    revokedAt: { $exists: false },
    $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: new Date() } }],
  });

  if (!share || share.visibility === 'private') {
    throw ApiError.notFound('Shared itinerary link is unavailable, private, or expired.');
  }

  const trip = await TripModel.findById(share.tripId);
  if (!trip) {
    throw ApiError.notFound('Shared itinerary no longer exists.');
  }

  sendSuccess(res, {
    visibility: share.visibility,
    expiresAt: share.expiresAt?.toISOString() ?? null,
    trip: toPublicSharedTrip(trip),
  });
}

export async function exportTripPdf(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const trip = await resolveOwnedTrip(req, String(req.params.id ?? ''));
  streamTripPdf(trip, res);
}
