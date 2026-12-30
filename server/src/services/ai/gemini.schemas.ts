import { Type } from '@google/genai';

const activitySchema = {
  type: Type.OBJECT,
  properties: {
    slot: {
      type: Type.STRING,
      description: 'One of: morning, afternoon, evening, night',
    },
    title: { type: Type.STRING, description: 'Concise editorial activity title' },
    description: { type: Type.STRING, description: '2-3 practical sentences explaining the experience' },
    category: {
      type: Type.STRING,
      description: 'One short word such as attraction, dining, nature, culture, transit, leisure, shopping, adventure',
    },
    placeName: {
      type: Type.STRING,
      description: 'Well-known landmark, district, park, or dining concept (no fabricated ratings or street addresses)',
    },
    suggestedStartTime: { type: Type.STRING, description: 'Approximate local start time like 09:00 or 14:30' },
    durationMinutes: { type: Type.INTEGER, description: 'Suggested duration in minutes (15 to 720)' },
    estimatedCostAmount: {
      type: Type.NUMBER,
      description: 'Approximate cost for the whole group in the requested ISO currency; 0 if free',
    },
    estimatedCostNotes: {
      type: Type.STRING,
      description: 'Short qualifier such as Approximate entry estimate or Self-guided walk',
    },
    travelTimeFromPrevMinutes: {
      type: Type.INTEGER,
      description: 'Realistic travel time in minutes from the previous activity',
    },
    notes: { type: Type.STRING, description: 'Helpful pacing or practical tip' },
  },
  required: ['slot', 'title', 'description', 'category', 'placeName', 'durationMinutes'],
};

export const geminiDayResponseSchema = {
  type: Type.OBJECT,
  properties: {
    dayNumber: { type: Type.INTEGER },
    title: { type: Type.STRING },
    summary: { type: Type.STRING },
    activities: {
      type: Type.ARRAY,
      items: activitySchema,
    },
    tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ['dayNumber', 'title', 'summary', 'activities', 'tips'],
};

export const geminiItineraryResponseSchema = {
  type: Type.OBJECT,
  properties: {
    tripTitle: { type: Type.STRING },
    overview: { type: Type.STRING },
    destinationSummary: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        country: { type: Type.STRING },
        bestTimeToVisit: { type: Type.STRING },
        localTips: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        transportationGuidance: { type: Type.STRING },
      },
      required: ['name', 'localTips'],
    },
    days: {
      type: Type.ARRAY,
      items: geminiDayResponseSchema,
    },
    generalTips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ['tripTitle', 'overview', 'destinationSummary', 'days', 'generalTips'],
};

export const geminiChatResponseSchema = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: 'Warm, concise, actionable travel assistant response',
    },
    proposedChanges: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description: 'Short plain-English summary of the proposed update for review',
          },
          type: {
            type: Type.STRING,
            description:
              'One of: add_activity, remove_activity, update_activity, add_day, regenerate_day, update_preferences',
          },
          payloadJson: {
            type: Type.STRING,
            description: 'JSON-encoded object containing the change fields',
          },
        },
        required: ['summary', 'type', 'payloadJson'],
      },
    },
  },
  required: ['reply', 'proposedChanges'],
};
