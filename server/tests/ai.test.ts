import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import * as aiModule from '../src/services/ai/index.js';
import {
  buildGenerateItineraryPrompt,
  buildRegenerateDayPrompt,
  normalizeAIItinerary,
} from '../src/services/ai/index.js';

describe('AI prompts & output normalization', () => {
  it('builds a structured itinerary prompt respecting user currency and dietary needs', () => {
    const prompt = buildGenerateItineraryPrompt({
      destination: 'Tokyo, Japan',
      startDate: '2027-05-01',
      endDate: '2027-05-04',
      travellers: { adults: 2, children: 1 },
      totalBudget: 3000,
      currency: 'EUR',
      preferences: {
        travelStyles: ['cultural', 'family-friendly'],
        interests: ['museums', 'local-food'],
        accommodationTypes: ['hotel'],
        dietaryPreferences: ['vegetarian'],
        transportationModes: ['public-transit'],
      },
    });

    expect(prompt).toContain('Tokyo, Japan');
    expect(prompt).toContain('4-day');
    expect(prompt).toContain('3000 EUR');
    expect(prompt).toContain('vegetarian');
    expect(prompt).toContain('public-transit');
  });

  it('builds a day regeneration prompt listing other days to avoid duplicates', () => {
    const prompt = buildRegenerateDayPrompt(
      {
        destination: 'Lisbon, Portugal',
        startDate: '2027-06-01',
        endDate: '2027-06-03',
        travellers: { adults: 2, children: 0 },
        totalBudget: 1500,
        currency: 'EUR',
        preferences: {
          travelStyles: ['relaxation'],
          interests: [],
          accommodationTypes: [],
          dietaryPreferences: ['no-preference'],
          transportationModes: ['walking'],
        },
      },
      2,
      [
        {
          dayNumber: 1,
          title: 'Alfama & Riverfront',
          summary: 'Historic walk',
          activities: [
            {
              id: 'a1',
              slot: 'morning',
              title: 'Tram 28 Ride',
              description: 'Scenic tram route',
              category: 'culture',
              durationMinutes: 60,
              source: 'ai_suggestion',
            },
          ],
          tips: [],
        },
      ],
      'Add a relaxing coastal afternoon',
    );

    expect(prompt).toContain('Day 2');
    expect(prompt).toContain('Tram 28 Ride');
    expect(prompt).toContain('Add a relaxing coastal afternoon');
  });

  it('normalizes AI drafts with provenance tags, estimated cost confidence, IDs, and dates', () => {
    const normalized = normalizeAIItinerary(
      {
        tripTitle: 'Four Days in Lisbon',
        overview: 'A relaxed coastal and cultural break.',
        destinationSummary: {
          name: 'Lisbon',
          country: 'Portugal',
          localTips: ['Wear comfortable shoes for tiled hills.'],
          transportationGuidance: 'Use metro and trams.',
        },
        days: [
          {
            dayNumber: 1,
            title: 'Old Quarter',
            summary: 'Explore hills and viewpoints.',
            activities: [
              {
                slot: 'morning',
                title: 'Miradouro Walk',
                description: 'Catch morning light over rooftops.',
                category: 'culture',
                placeName: 'Alfama',
                durationMinutes: 90,
                estimatedCostAmount: 0,
              },
            ],
            tips: ['Carry water.'],
          },
        ],
        generalTips: ['Book intercity rail early if travelling further.'],
      },
      '2027-06-01',
      'eur',
    );

    expect(normalized.itinerary[0]?.date).toBe('2027-06-01');
    const act = normalized.itinerary[0]?.activities[0];
    expect(act?.id).toBeTruthy();
    expect(act?.source).toBe('ai_suggestion');
    expect(act?.place?.source).toBe('ai_suggestion');
    expect(act?.estimatedCost?.currency).toBe('EUR');
    expect(act?.estimatedCost?.confidence).toBe('estimated');
  });
});

describe('AI API validation & error handling', () => {
  const app = createApp();

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects empty generate-itinerary payload with 400 validation error', async () => {
    const res = await request(app).post('/api/ai/generate-itinerary').send({});
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 503 AI_NOT_CONFIGURED when provider key is missing', async () => {
    vi.spyOn(aiModule, 'getAIProvider').mockReturnValue({
      name: 'gemini',
      isConfigured: () => false,
      generateItinerary: vi.fn(),
      regenerateDay: vi.fn(),
    });

    const res = await request(app).post('/api/ai/generate-itinerary').send({
      tripId: '507f1f77bcf86cd799439011',
    });

    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('AI_NOT_CONFIGURED');
  });
});
