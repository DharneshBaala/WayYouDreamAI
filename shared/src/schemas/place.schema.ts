import { z } from 'zod';
import {
  DATA_SOURCES,
  PRICE_CONFIDENCE,
} from '../constants/travel.js';

export const geoPointSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const placeReferenceSchema = z.object({
  providerPlaceId: z.string().max(255).optional(),
  name: z.string().trim().min(1).max(200),
  formattedAddress: z.string().max(500).optional(),
  country: z.string().max(120).optional(),
  timezone: z.string().max(100).optional(),
  coordinates: geoPointSchema.optional(),
  rating: z.number().min(0).max(5).optional(),
  userRatingsTotal: z.number().int().min(0).optional(),
  openingHoursText: z.array(z.string()).max(14).optional(),
  website: z.string().url().optional(),
  phoneNumber: z.string().max(50).optional(),
  photoRef: z.string().max(500).optional(),
  source: z.enum(DATA_SOURCES),
  verifiedAt: z.string().datetime().optional(),
});

export const estimatedCostSchema = z.object({
  amount: z.number().finite().min(0),
  currency: z.string().trim().length(3).toUpperCase(),
  confidence: z.enum(PRICE_CONFIDENCE),
  notes: z.string().max(300).optional(),
});

export const placeSearchQuerySchema = z.object({
  query: z.string().trim().min(2, 'Query must be at least 2 characters').max(200),
  type: z.enum(['destination', 'attraction', 'restaurant', 'hotel']).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusMeters: z.coerce.number().int().min(100).max(50000).optional(),
});
