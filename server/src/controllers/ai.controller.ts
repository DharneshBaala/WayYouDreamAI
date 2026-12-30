import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import type {
  ApplyChangeRequest,
  ConversationMessage,
  ProposedChange,
  TripDetailDTO,
  TripPlanInput,
} from '@wayyoudream/shared';
import { getDatabaseState } from '../config/database.js';
import { ConversationModel, TripModel, type IConversation, type ITrip } from '../models/index.js';
import {
  findValidGuestSession,
  getOrCreateGuestSession,
} from '../services/auth/guestSession.service.js';
import {
  applyChangeToTrip,
  getAIProvider,
  normalizeAIDay,
  normalizeAIItinerary,
} from '../services/ai/index.js';
import { calculateTripBudget } from '../services/trips/index.js';
import { computeTripDays } from './trips.controller.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function ensureDbConnected(): void {
  if (getDatabaseState() !== 'connected') {
    throw new ApiError(
      503,
      'DATABASE_UNAVAILABLE',
      'Database is currently unavailable. Please verify MongoDB Atlas IP allowlist and connectivity.',
    );
  }
}

function toTripInput(trip: ITrip): TripPlanInput {
  return {
    title: trip.title,
    startingLocation: trip.startingLocation,
    destination: trip.destination,
    startDate: trip.travelDates.startDate,
    endDate: trip.travelDates.endDate,
    travellers: trip.travellers,
    totalBudget: trip.budget,
    currency: trip.currency,
    preferences: trip.preferences,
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

async function resolveOwnedTrip(req: Request, tripId: string): Promise<ITrip> {
  if (!Types.ObjectId.isValid(tripId)) {
    throw ApiError.notFound('Trip not found.');
  }
  const trip = await TripModel.findById(tripId);
  if (!trip) {
    throw ApiError.notFound('Trip not found.');
  }

  if (req.user && trip.ownerId && trip.ownerId.toString() === req.user.id) {
    return trip;
  }

  const guestSession = await findValidGuestSession(req);
  if (guestSession && trip.guestSessionId && trip.guestSessionId.toString() === guestSession.id) {
    return trip;
  }

  throw ApiError.forbidden('You do not have access to this trip.');
}

export async function generateItinerary(req: Request, res: Response): Promise<void> {
  const provider = getAIProvider();
  if (!provider.isConfigured()) {
    throw new ApiError(
      503,
      'AI_NOT_CONFIGURED',
      'AI itinerary generation is not configured yet. Add GEMINI_API_KEY in server/.env.',
    );
  }

  const body = req.body as { tripId?: string; instructions?: string } & Partial<TripPlanInput>;

  if (body.tripId) {
    ensureDbConnected();
    const trip = await resolveOwnedTrip(req, body.tripId);
    const input = toTripInput(trip);

    const draft = await provider.generateItinerary(input, body.instructions);
    const normalized = normalizeAIItinerary(draft, input.startDate, input.currency);

    trip.title = trip.title.includes('-Day ') ? normalized.title : trip.title;
    trip.overview = normalized.overview;
    trip.itinerary = normalized.itinerary;
    trip.generalTips = normalized.generalTips;
    trip.budgetBreakdown = calculateTripBudget({
      currency: trip.currency,
      totalBudget: trip.budget,
      durationDays: computeTripDays(trip.travelDates.startDate, trip.travelDates.endDate),
      adults: trip.travellers.adults,
      children: trip.travellers.children,
      itinerary: normalized.itinerary,
    });
    trip.markModified('budgetBreakdown');
    trip.status = trip.status === 'draft' ? 'planned' : trip.status;
    await trip.save();

    sendSuccess(
      res,
      { trip: toTripDetailDTO(trip) },
      200,
      'Your AI-suggested itinerary is ready. Estimated costs and venues are marked clearly.',
    );
    return;
  }

  // Stateless direct generation mode (does not require DB save)
  const input = body as TripPlanInput;
  const draft = await provider.generateItinerary(input);
  const normalized = normalizeAIItinerary(draft, input.startDate, input.currency);

  sendSuccess(res, { generated: normalized }, 200, 'Itinerary generated successfully.');
}

export async function regenerateDay(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const provider = getAIProvider();
  if (!provider.isConfigured()) {
    throw new ApiError(
      503,
      'AI_NOT_CONFIGURED',
      'AI provider is not configured on the server.',
    );
  }

  const { tripId, dayNumber, instructions } = req.body as {
    tripId: string;
    dayNumber: number;
    instructions?: string;
  };

  const trip = await resolveOwnedTrip(req, tripId);
  const existingDays = trip.itinerary ?? [];
  const totalDays = computeTripDays(trip.travelDates.startDate, trip.travelDates.endDate);

  if (dayNumber < 1 || dayNumber > totalDays) {
    throw ApiError.badRequest(`Day number must be between 1 and ${totalDays}.`);
  }

  const draftDay = await provider.regenerateDay(
    toTripInput(trip),
    dayNumber,
    existingDays,
    instructions,
  );
  const normalizedDay = normalizeAIDay(
    { ...draftDay, dayNumber },
    trip.travelDates.startDate,
    trip.currency,
  );

  const nextDays = existingDays.some((d) => d.dayNumber === dayNumber)
    ? existingDays.map((d) => (d.dayNumber === dayNumber ? normalizedDay : d))
    : [...existingDays, normalizedDay].sort((a, b) => a.dayNumber - b.dayNumber);

  trip.itinerary = nextDays;
  trip.budgetBreakdown = calculateTripBudget({
    currency: trip.currency,
    totalBudget: trip.budget,
    durationDays: computeTripDays(trip.travelDates.startDate, trip.travelDates.endDate),
    adults: trip.travellers.adults,
    children: trip.travellers.children,
    itinerary: nextDays,
  });
  trip.markModified('itinerary');
  trip.markModified('budgetBreakdown');
  await trip.save();

  sendSuccess(
    res,
    { trip: toTripDetailDTO(trip) },
    200,
    `Day ${dayNumber} has been refreshed with new suggestions.`,
  );
}

async function findOrCreateConversation(
  req: Request,
  res: Response,
  tripId?: string,
): Promise<IConversation> {
  const tripObjectId = tripId && Types.ObjectId.isValid(tripId) ? new Types.ObjectId(tripId) : undefined;

  if (req.user) {
    const query: Record<string, unknown> = { userId: new Types.ObjectId(req.user.id) };
    if (tripObjectId) query.tripId = tripObjectId;
    else query.tripId = { $exists: false };

    let convo = await ConversationModel.findOne(query);
    if (!convo) {
      convo = await ConversationModel.create({
        userId: new Types.ObjectId(req.user.id),
        ...(tripObjectId ? { tripId: tripObjectId } : {}),
        messages: [],
      });
    }
    return convo;
  }

  const guestSession = await getOrCreateGuestSession(req, res);
  const query: Record<string, unknown> = { guestSessionId: new Types.ObjectId(guestSession.id) };
  if (tripObjectId) query.tripId = tripObjectId;
  else query.tripId = { $exists: false };

  let convo = await ConversationModel.findOne(query);
  if (!convo) {
    convo = await ConversationModel.create({
      guestSessionId: new Types.ObjectId(guestSession.id),
      expiresAt: guestSession.expiresAt,
      ...(tripObjectId ? { tripId: tripObjectId } : {}),
      messages: [],
    });
  }
  return convo;
}

export async function getConversation(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const tripId = typeof req.query.tripId === 'string' ? req.query.tripId.trim() : undefined;

  if (tripId) {
    await resolveOwnedTrip(req, tripId);
  }

  const filter: Record<string, unknown> = {};
  if (tripId && Types.ObjectId.isValid(tripId)) {
    filter.tripId = new Types.ObjectId(tripId);
  } else {
    filter.tripId = { $exists: false };
  }

  if (req.user) {
    filter.userId = new Types.ObjectId(req.user.id);
  } else {
    const guestSession = await findValidGuestSession(req);
    if (!guestSession) {
      sendSuccess(res, { messages: [] });
      return;
    }
    filter.guestSessionId = new Types.ObjectId(guestSession.id);
  }

  const convo = await ConversationModel.findOne(filter);
  sendSuccess(res, { messages: convo?.messages ?? [] });
}

export async function chatWithAssistant(req: Request, res: Response): Promise<void> {
  const provider = getAIProvider();
  if (!provider.isConfigured()) {
    throw new ApiError(
      503,
      'AI_NOT_CONFIGURED',
      'AI assistant is not configured yet. Add GEMINI_API_KEY in server/.env.',
    );
  }

  const { tripId, message } = req.body as { tripId?: string; message: string };
  ensureDbConnected();

  let trip: ITrip | null = null;
  if (tripId) {
    trip = await resolveOwnedTrip(req, tripId);
  }

  const convo = await findOrCreateConversation(req, res, tripId);
  const history = [...(convo.messages ?? [])];

  const userMsg: ConversationMessage = {
    id: crypto.randomUUID(),
    role: 'user',
    content: message,
    createdAt: new Date().toISOString(),
  };

  const draft = await provider.chatWithAssistant({
    userMessage: message,
    history,
    tripContext: trip
      ? {
          trip: toTripInput(trip),
          itinerary: trip.itinerary ?? [],
          overview: trip.overview,
        }
      : undefined,
  });

  const proposedChanges: ProposedChange[] = (draft.proposedChanges ?? []).reduce<ProposedChange[]>(
    (acc, item) => {
      try {
        const parsedPayload = JSON.parse(item.payloadJson || '{}') as unknown;
        if (!parsedPayload || typeof parsedPayload !== 'object' || Array.isArray(parsedPayload)) {
          return acc;
        }
        acc.push({
          id: crypto.randomUUID(),
          summary: item.summary,
          type: item.type,
          status: 'pending',
          payload: parsedPayload as Record<string, unknown>,
        });
      } catch {
        // Drop malformed proposal JSON rather than corrupting state
      }
      return acc;
    },
    [],
  );

  const assistantMsg: ConversationMessage = {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: draft.reply,
    ...(proposedChanges.length ? { proposedChanges } : {}),
    createdAt: new Date().toISOString(),
  };

  convo.messages = [...history, userMsg, assistantMsg].slice(-100);
  convo.markModified('messages');
  await convo.save();

  sendSuccess(res, {
    userMessage: userMsg,
    assistantMessage: assistantMsg,
    messages: convo.messages,
  });
}

export async function applyProposedChange(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const { tripId, messageId, changeId, decision } = req.body as ApplyChangeRequest;

  const trip = await resolveOwnedTrip(req, tripId);
  const convo = await findOrCreateConversation(req, res, tripId);

  const messages = [...(convo.messages ?? [])];
  const msg = messages.find((m) => m.id === messageId);
  const change = msg?.proposedChanges?.find((c) => c.id === changeId);

  if (!msg || !change) {
    throw ApiError.notFound('Proposed update not found.');
  }
  if (change.status !== 'pending') {
    throw ApiError.badRequest(`This proposal has already been ${change.status}.`);
  }

  if (decision === 'accepted') {
    applyChangeToTrip(trip, change);
    trip.budgetBreakdown = calculateTripBudget({
      currency: trip.currency,
      totalBudget: trip.budget,
      durationDays: computeTripDays(trip.travelDates.startDate, trip.travelDates.endDate),
      adults: trip.travellers.adults,
      children: trip.travellers.children,
      itinerary: trip.itinerary ?? [],
    });
    trip.markModified('budgetBreakdown');
    await trip.save();
  }

  change.status = decision;
  convo.messages = messages;
  convo.markModified('messages');
  await convo.save();

  sendSuccess(
    res,
    {
      trip: toTripDetailDTO(trip),
      messages: convo.messages,
    },
    200,
    decision === 'accepted' ? 'Proposed change applied to your itinerary.' : 'Proposal dismissed.',
  );
}
