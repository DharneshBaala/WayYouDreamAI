import { z } from 'zod';
import {
  ACCOMMODATION_TYPES,
  BUDGET_CATEGORIES,
  DATA_SOURCES,
  DIETARY_PREFERENCES,
  INTERESTS,
  TRANSPORTATION_MODES,
  TRAVEL_STYLES,
  TRIP_STATUSES,
} from '../constants/travel.js';
import { estimatedCostSchema, placeReferenceSchema } from './place.schema.js';

export const isoCurrencySchema = z
  .string()
  .trim()
  .length(3, 'Use a 3-letter ISO currency code')
  .toUpperCase();

export const travellersSchema = z.object({
  adults: z.number().int().min(1, 'At least 1 adult traveller is required').max(30),
  children: z.number().int().min(0).max(20).default(0),
});

export const tripPreferencesSchema = z.object({
  travelStyles: z.array(z.enum(TRAVEL_STYLES)).min(1, 'Select at least one travel style').max(5),
  interests: z.array(z.enum(INTERESTS)).max(11).default([]),
  accommodationTypes: z.array(z.enum(ACCOMMODATION_TYPES)).max(7).default([]),
  dietaryPreferences: z.array(z.enum(DIETARY_PREFERENCES)).max(8).default(['no-preference']),
  transportationModes: z.array(z.enum(TRANSPORTATION_MODES)).max(6).default(['mixed']),
  activityPreferences: z.array(z.string().trim().max(80)).max(15).optional(),
  additionalRequirements: z.string().trim().max(1000).optional(),
});

export const itineraryActivitySchema = z.object({
  id: z.string().min(1),
  slot: z.enum(['morning', 'afternoon', 'evening', 'night']),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1200),
  category: z.string().trim().min(1).max(60),
  suggestedStartTime: z.string().max(20).optional(),
  durationMinutes: z.number().int().min(15).max(720),
  estimatedCost: estimatedCostSchema.optional(),
  travelTimeFromPrevMinutes: z.number().int().min(0).max(600).optional(),
  place: placeReferenceSchema.optional(),
  imageUrl: z.string().url().optional(),
  notes: z.string().max(1000).optional(),
  source: z.enum(DATA_SOURCES),
});

export const itineraryDaySchema = z.object({
  dayNumber: z.number().int().min(1).max(30),
  date: z.string().optional(),
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().max(600),
  activities: z.array(itineraryActivitySchema).max(12),
  tips: z.array(z.string().max(400)).max(10).default([]),
});

export const tripPlanInputSchema = z
  .object({
    title: z.string().trim().max(140).optional(),
    startingLocation: z.string().trim().max(160).optional(),
    destination: z.string().trim().min(2, 'Please enter a destination').max(160),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
    travellers: travellersSchema,
    totalBudget: z.number().finite().positive('Budget must be greater than 0').max(10_000_000),
    currency: isoCurrencySchema.default('USD'),
    preferences: tripPreferencesSchema,
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: 'Return date must be on or after departure date',
    path: ['endDate'],
  })
  .refine(
    (data) => {
      const start = new Date(`${data.startDate}T00:00:00Z`).getTime();
      const end = new Date(`${data.endDate}T00:00:00Z`).getTime();
      const days = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
      return days >= 1 && days <= 30;
    },
    {
      message: 'Trips must be between 1 and 30 days',
      path: ['endDate'],
    },
  );

export const budgetBreakdownSchema = z.object({
  currency: isoCurrencySchema,
  totalBudget: z.number().finite().min(0),
  estimatedTotal: z.number().finite().min(0),
  perPerson: z.number().finite().min(0),
  dailyAverage: z.number().finite().min(0),
  remaining: z.number().finite(),
  isOverBudget: z.boolean(),
  isEstimate: z.boolean(),
  categories: z.array(
    z.object({
      category: z.enum(BUDGET_CATEGORIES),
      amount: z.number().finite().min(0),
    }),
  ),
});

export const tripStatusSchema = z.enum(TRIP_STATUSES);

export const updateTripDraftSchema = z
  .object({
    title: z.string().trim().min(2).max(140).optional(),
    startingLocation: z.string().trim().max(160).optional(),
    destination: z.string().trim().min(2).max(160).optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    travellers: travellersSchema.optional(),
    totalBudget: z.number().finite().positive().max(10_000_000).optional(),
    currency: isoCurrencySchema.optional(),
    preferences: tripPreferencesSchema.optional(),
    status: tripStatusSchema.optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) return data.endDate >= data.startDate;
      return true;
    },
    { message: 'Return date must be on or after departure date', path: ['endDate'] },
  );

export const updateBudgetSchema = z.object({
  totalBudget: z.number().finite().positive().max(10_000_000).optional(),
  currency: isoCurrencySchema.optional(),
  categoryOverrides: z
    .record(z.enum(BUDGET_CATEGORIES), z.number().finite().min(0).max(10_000_000))
    .optional(),
});

export type TripPlanInput = z.infer<typeof tripPlanInputSchema>;
export type UpdateTripDraftInput = z.infer<typeof updateTripDraftSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
