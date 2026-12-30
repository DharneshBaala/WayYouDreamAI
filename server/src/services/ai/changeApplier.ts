import crypto from 'node:crypto';
import type { ItineraryActivity, ProposedChange } from '@wayyoudream/shared';
import type { ITrip } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { normalizeAIDay } from './normalizer.js';

function addDaysIso(startDate: string, offsetDays: number): string {
  const date = new Date(`${startDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

/**
 * Safely applies a validated AI-proposed change to a Trip document after the
 * user explicitly accepts it. Always enforces provenance (`source: 'ai_suggestion'`).
 */
export function applyChangeToTrip(trip: ITrip, change: ProposedChange): void {
  const payload = change.payload ?? {};
  const days = [...(trip.itinerary ?? [])];

  switch (change.type) {
    case 'add_activity': {
      const dayNumber = Number(payload.dayNumber) || 1;
      const rawAct = (payload.activity as Record<string, unknown>) ?? {};
      const title = String(rawAct.title ?? '').trim();
      if (!title) throw ApiError.badRequest('Proposed activity is missing a title.');

      const targetDay = days.find((d) => d.dayNumber === dayNumber);
      if (!targetDay) {
        throw ApiError.badRequest(`Day ${dayNumber} does not exist in this itinerary.`);
      }

      const validSlots = ['morning', 'afternoon', 'evening', 'night'] as const;
      const slotRaw = String(rawAct.slot ?? 'afternoon');
      const slot = validSlots.includes(slotRaw as (typeof validSlots)[number])
        ? (slotRaw as ItineraryActivity['slot'])
        : 'afternoon';

      const costAmount =
        typeof rawAct.estimatedCostAmount === 'number'
          ? Math.max(0, Math.round(rawAct.estimatedCostAmount))
          : 0;

      const newActivity: ItineraryActivity = {
        id: crypto.randomUUID(),
        slot,
        title,
        description: String(rawAct.description ?? 'Suggested by WayYouDream AI assistant.'),
        category: String(rawAct.category ?? 'activity'),
        suggestedStartTime: rawAct.suggestedStartTime ? String(rawAct.suggestedStartTime) : undefined,
        durationMinutes: Math.max(15, Math.min(720, Number(rawAct.durationMinutes) || 90)),
        estimatedCost: {
          amount: costAmount,
          currency: trip.currency,
          confidence: 'estimated',
          notes: 'AI approximate estimate — verify locally',
        },
        place: rawAct.placeName
          ? { name: String(rawAct.placeName), source: 'ai_suggestion' }
          : undefined,
        source: 'ai_suggestion',
      };

      targetDay.activities = [...targetDay.activities, newActivity];
      trip.itinerary = days;
      trip.markModified('itinerary');
      break;
    }

    case 'remove_activity': {
      const dayNumber = Number(payload.dayNumber);
      const activityId = String(payload.activityId ?? '');
      if (!activityId) throw ApiError.badRequest('Missing activityId to remove.');

      trip.itinerary = days.map((d) => {
        if (dayNumber && d.dayNumber !== dayNumber) return d;
        return {
          ...d,
          activities: d.activities.filter((a) => a.id !== activityId),
        };
      });
      trip.markModified('itinerary');
      break;
    }

    case 'update_activity': {
      const dayNumber = Number(payload.dayNumber);
      const activityId = String(payload.activityId ?? '');
      const updates = (payload.updates as Record<string, unknown>) ?? {};
      if (!activityId) throw ApiError.badRequest('Missing activityId to update.');

      trip.itinerary = days.map((d) => {
        if (dayNumber && d.dayNumber !== dayNumber) return d;
        return {
          ...d,
          activities: d.activities.map((a) => {
            if (a.id !== activityId) return a;
            return {
              ...a,
              ...(updates.title ? { title: String(updates.title) } : {}),
              ...(updates.description ? { description: String(updates.description) } : {}),
              ...(updates.slot ? { slot: String(updates.slot) as ItineraryActivity['slot'] } : {}),
              ...(updates.category ? { category: String(updates.category) } : {}),
              ...(updates.notes ? { notes: String(updates.notes) } : {}),
              ...(typeof updates.durationMinutes === 'number'
                ? { durationMinutes: Math.max(15, Math.min(720, updates.durationMinutes)) }
                : {}),
              ...(typeof updates.estimatedCostAmount === 'number'
                ? {
                    estimatedCost: {
                      amount: Math.max(0, Math.round(updates.estimatedCostAmount)),
                      currency: trip.currency,
                      confidence: 'estimated',
                      notes: 'Updated AI estimate',
                    },
                  }
                : {}),
            };
          }),
        };
      });
      trip.markModified('itinerary');
      break;
    }

    case 'add_day': {
      if (days.length >= 30) {
        throw ApiError.badRequest('Trips cannot exceed 30 days.');
      }
      const nextDayNumber = days.length + 1;
      const rawDay = (payload.day as Record<string, unknown>) ?? {};
      const rawActivities = Array.isArray(rawDay.activities) ? rawDay.activities : [];

      const normalized = normalizeAIDay(
        {
          dayNumber: nextDayNumber,
          title: String(rawDay.title ?? `Extra Day in ${trip.destination}`),
          summary: String(rawDay.summary ?? 'Additional day suggested by AI assistant.'),
          activities: rawActivities.length
            ? rawActivities.map((item) => {
                const a = (item as Record<string, unknown>) ?? {};
                return {
                  slot: (['morning', 'afternoon', 'evening', 'night'].includes(String(a.slot))
                    ? String(a.slot)
                    : 'morning') as 'morning' | 'afternoon' | 'evening' | 'night',
                  title: String(a.title ?? 'Flexible exploration'),
                  description: String(a.description ?? 'Relaxed time to explore locally.'),
                  category: String(a.category ?? 'leisure'),
                  placeName: String(a.placeName ?? trip.destination),
                  durationMinutes: Math.max(15, Math.min(720, Number(a.durationMinutes) || 120)),
                  estimatedCostAmount:
                    typeof a.estimatedCostAmount === 'number' ? a.estimatedCostAmount : 0,
                };
              })
            : [
                {
                  slot: 'morning',
                  title: `Flexible Morning in ${trip.destination}`,
                  description: 'Enjoy a calm extra morning exploring a favorite neighborhood.',
                  category: 'leisure',
                  placeName: trip.destination,
                  durationMinutes: 120,
                  estimatedCostAmount: 0,
                },
              ],
          tips: Array.isArray(rawDay.tips) ? rawDay.tips.map(String) : [],
        },
        trip.travelDates.startDate,
        trip.currency,
      );

      trip.itinerary = [...days, normalized];
      trip.travelDates.endDate = addDaysIso(trip.travelDates.startDate, nextDayNumber - 1);
      trip.markModified('itinerary');
      trip.markModified('travelDates');
      break;
    }

    case 'update_preferences': {
      if (typeof payload.totalBudget === 'number' && payload.totalBudget > 0) {
        trip.budget = Math.round(payload.totalBudget);
      }
      if (typeof payload.additionalRequirements === 'string') {
        trip.preferences = {
          ...trip.preferences,
          additionalRequirements: payload.additionalRequirements,
        };
        trip.markModified('preferences');
      }
      break;
    }

    default:
      throw ApiError.badRequest(`Unsupported proposed change type: ${change.type}`);
  }
}
