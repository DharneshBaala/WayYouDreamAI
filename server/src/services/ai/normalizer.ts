import crypto from 'node:crypto';
import type { AIDayDraft, AIItineraryDraft, ItineraryActivity, ItineraryDay } from '@wayyoudream/shared';

function addDaysIso(startDate: string, offsetDays: number): string {
  const date = new Date(`${startDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

/**
 * Converts a validated AI day draft into persisted ItineraryDay shape.
 * Always enforces provenance (`source: 'ai_suggestion'`) and marks costs as `estimated`.
 */
export function normalizeAIDay(
  draft: AIDayDraft,
  startDate: string,
  currency: string,
): ItineraryDay {
  const isoCurrency = currency.toUpperCase();
  const activities: ItineraryActivity[] = draft.activities.map((item) => ({
    id: crypto.randomUUID(),
    slot: item.slot,
    title: item.title,
    description: item.description,
    category: item.category,
    suggestedStartTime: item.suggestedStartTime,
    durationMinutes: item.durationMinutes,
    travelTimeFromPrevMinutes: item.travelTimeFromPrevMinutes,
    estimatedCost:
      typeof item.estimatedCostAmount === 'number'
        ? {
            amount: Math.max(0, Math.round(item.estimatedCostAmount)),
            currency: isoCurrency,
            confidence: 'estimated',
            notes: item.estimatedCostNotes || 'AI approximate estimate — verify locally',
          }
        : undefined,
    place: {
      name: item.placeName,
      source: 'ai_suggestion',
    },
    notes: item.notes,
    source: 'ai_suggestion',
  }));

  return {
    dayNumber: draft.dayNumber,
    date: addDaysIso(startDate, draft.dayNumber - 1),
    title: draft.title,
    summary: draft.summary,
    activities,
    tips: draft.tips ?? [],
  };
}

export function normalizeAIItinerary(
  draft: AIItineraryDraft,
  startDate: string,
  currency: string,
): {
  title: string;
  overview: string;
  itinerary: ItineraryDay[];
  generalTips: string[];
} {
  const sortedDays = [...draft.days].sort((a, b) => a.dayNumber - b.dayNumber);
  const itinerary = sortedDays.map((day, idx) =>
    normalizeAIDay({ ...day, dayNumber: idx + 1 }, startDate, currency),
  );

  const combinedTips = [
    ...(draft.destinationSummary.transportationGuidance
      ? [`Transport: ${draft.destinationSummary.transportationGuidance}`]
      : []),
    ...(draft.destinationSummary.bestTimeToVisit
      ? [`Best time to visit: ${draft.destinationSummary.bestTimeToVisit}`]
      : []),
    ...(draft.destinationSummary.localTips ?? []),
    ...(draft.generalTips ?? []),
  ];

  return {
    title: draft.tripTitle,
    overview: draft.overview,
    itinerary,
    generalTips: Array.from(new Set(combinedTips)).slice(0, 12),
  };
}
