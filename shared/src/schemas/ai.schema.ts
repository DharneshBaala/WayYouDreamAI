import { z } from 'zod';
import { itineraryDaySchema, tripPlanInputSchema } from './trip.schema.js';

export const generateItineraryRequestSchema = z.union([
  z.object({
    tripId: z.string().trim().min(1, 'Trip ID is required'),
    instructions: z.string().trim().max(800).optional(),
  }),
  tripPlanInputSchema,
]);

export const aiActivityDraftSchema = z.object({
  slot: z.enum(['morning', 'afternoon', 'evening', 'night']),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(1200),
  category: z.string().trim().min(1).max(60),
  placeName: z.string().trim().min(1).max(200),
  suggestedStartTime: z.string().max(20).optional(),
  durationMinutes: z.number().int().min(15).max(720),
  estimatedCostAmount: z.number().finite().min(0).optional(),
  estimatedCostNotes: z.string().max(240).optional(),
  travelTimeFromPrevMinutes: z.number().int().min(0).max(600).optional(),
  notes: z.string().max(500).optional(),
});

export const aiDayDraftSchema = z.object({
  dayNumber: z.number().int().min(1).max(30),
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().min(1).max(600),
  activities: z.array(aiActivityDraftSchema).min(1).max(10),
  tips: z.array(z.string().max(400)).max(8).default([]),
});

export const aiItineraryDraftSchema = z.object({
  tripTitle: z.string().trim().min(1).max(160),
  overview: z.string().trim().min(1).max(1500),
  destinationSummary: z.object({
    name: z.string().trim().min(1).max(160),
    country: z.string().trim().max(120).optional(),
    bestTimeToVisit: z.string().max(240).optional(),
    localTips: z.array(z.string().max(400)).max(10).default([]),
    transportationGuidance: z.string().max(800).optional(),
  }),
  days: z.array(aiDayDraftSchema).min(1).max(30),
  generalTips: z.array(z.string().max(400)).max(12).default([]),
});

export const aiProposedChangeSchema = z.object({
  id: z.string().min(1),
  summary: z.string().trim().min(1).max(300),
  type: z.enum([
    'add_activity',
    'remove_activity',
    'update_activity',
    'reorder_day',
    'update_preferences',
    'add_day',
    'regenerate_day',
  ]),
  status: z.enum(['pending', 'accepted', 'rejected']).default('pending'),
  payload: z.record(z.unknown()),
});

export const aiChatDraftSchema = z.object({
  reply: z.string().trim().min(1).max(3000),
  proposedChanges: z
    .array(
      z.object({
        summary: z.string().trim().min(1).max(300),
        type: z.enum([
          'add_activity',
          'remove_activity',
          'update_activity',
          'add_day',
          'regenerate_day',
          'update_preferences',
        ]),
        payloadJson: z.string().default('{}'),
      }),
    )
    .max(5)
    .default([]),
});

export const aiChatRequestSchema = z.object({
  tripId: z.string().trim().min(1).optional(),
  message: z.string().trim().min(1, 'Message cannot be empty').max(2000),
});

export const applyChangeRequestSchema = z.object({
  tripId: z.string().trim().min(1),
  messageId: z.string().trim().min(1),
  changeId: z.string().trim().min(1),
  decision: z.enum(['accepted', 'rejected']),
});

export const regenerateDayRequestSchema = z.object({
  tripId: z.string().trim().min(1),
  dayNumber: z.number().int().min(1).max(30),
  instructions: z.string().trim().max(600).optional(),
});

export const updateItineraryDaysSchema = z.object({
  itinerary: z.array(itineraryDaySchema).min(1).max(30),
});

export type AIItineraryDraft = z.infer<typeof aiItineraryDraftSchema>;
export type AIDayDraft = z.infer<typeof aiDayDraftSchema>;
export type AIChatDraft = z.infer<typeof aiChatDraftSchema>;
export type AIChatRequest = z.infer<typeof aiChatRequestSchema>;
export type ApplyChangeRequest = z.infer<typeof applyChangeRequestSchema>;
export type UpdateItineraryDaysInput = z.infer<typeof updateItineraryDaysSchema>;
