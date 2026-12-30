import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { applyChangeToTrip, buildChatPrompt } from '../src/services/ai/index.js';
import type { ITrip } from '../src/models/index.js';

function createMockTrip(): ITrip {
  const trip = {
    destination: 'Kyoto, Japan',
    currency: 'USD',
    budget: 2000,
    travelDates: { startDate: '2027-04-10', endDate: '2027-04-11' },
    preferences: {
      travelStyles: ['cultural'],
      interests: ['historical-places'],
      accommodationTypes: ['hotel'],
      dietaryPreferences: ['vegetarian'],
      transportationModes: ['public-transit'],
    },
    itinerary: [
      {
        dayNumber: 1,
        date: '2027-04-10',
        title: 'Gion & Temples',
        summary: 'Historic walk',
        activities: [
          {
            id: 'act-1',
            slot: 'morning',
            title: 'Kiyomizu-dera Visit',
            description: 'Morning temple stroll',
            category: 'culture',
            durationMinutes: 90,
            estimatedCost: { amount: 15, currency: 'USD', confidence: 'estimated' },
            source: 'ai_suggestion',
          },
        ],
        tips: [],
      },
    ],
    markModified: () => undefined,
  };
  return trip as unknown as ITrip;
}

describe('Conversational AI change applier & prompts', () => {
  it('includes existing activity IDs in chat context prompt', () => {
    const prompt = buildChatPrompt({
      userMessage: 'Make Day 1 cheaper and add a park walk',
      history: [],
      tripContext: {
        trip: {
          destination: 'Kyoto, Japan',
          startDate: '2027-04-10',
          endDate: '2027-04-11',
          travellers: { adults: 2, children: 0 },
          totalBudget: 2000,
          currency: 'USD',
          preferences: {
            travelStyles: ['cultural'],
            interests: [],
            accommodationTypes: [],
            dietaryPreferences: ['vegetarian'],
            transportationModes: ['public-transit'],
          },
        },
        itinerary: createMockTrip().itinerary,
      },
    });

    expect(prompt).toContain('[id=act-1]');
    expect(prompt).toContain('Kiyomizu-dera Visit');
    expect(prompt).toContain('vegetarian');
  });

  it('adds a proposed activity with provenance set to ai_suggestion', () => {
    const trip = createMockTrip();
    applyChangeToTrip(trip, {
      id: 'chg-1',
      type: 'add_activity',
      summary: 'Add Maruyama Park stroll',
      status: 'pending',
      payload: {
        dayNumber: 1,
        activity: {
          slot: 'afternoon',
          title: 'Maruyama Park Stroll',
          description: 'Relaxing free garden walk.',
          category: 'nature',
          placeName: 'Maruyama Park',
          durationMinutes: 60,
          estimatedCostAmount: 0,
        },
      },
    });

    expect(trip.itinerary[0]?.activities).toHaveLength(2);
    expect(trip.itinerary[0]?.activities[1]?.source).toBe('ai_suggestion');
    expect(trip.itinerary[0]?.activities[1]?.estimatedCost?.confidence).toBe('estimated');
  });

  it('removes an activity by exact ID', () => {
    const trip = createMockTrip();
    applyChangeToTrip(trip, {
      id: 'chg-2',
      type: 'remove_activity',
      summary: 'Remove expensive stop',
      status: 'pending',
      payload: { dayNumber: 1, activityId: 'act-1' },
    });

    expect(trip.itinerary[0]?.activities).toHaveLength(0);
  });

  it('appends a new day and extends trip endDate', () => {
    const trip = createMockTrip();
    applyChangeToTrip(trip, {
      id: 'chg-3',
      type: 'add_day',
      summary: 'Add a bonus tea-country day',
      status: 'pending',
      payload: {
        day: {
          title: 'Uji Tea Day',
          summary: 'Relaxed riverside tea visit.',
          activities: [],
          tips: ['Take the JR Nara Line.'],
        },
      },
    });

    expect(trip.itinerary).toHaveLength(2);
    expect(trip.itinerary[1]?.dayNumber).toBe(2);
    expect(trip.travelDates.endDate).toBe('2027-04-11');
  });

  it('validates chat request payloads cleanly', async () => {
    const app = createApp();
    const res = await request(app).post('/api/ai/chat').send({ message: '' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
