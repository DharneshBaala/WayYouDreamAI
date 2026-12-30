import { describe, expect, it } from 'vitest';
import { calculateTripBudget } from '../src/services/trips/index.js';

describe('Deterministic budget calculator', () => {
  it('categorizes activities accurately and computes per-person, daily avg, and remaining', () => {
    const result = calculateTripBudget({
      currency: 'eur',
      totalBudget: 2000,
      durationDays: 4,
      adults: 2,
      children: 0,
      itinerary: [
        {
          dayNumber: 1,
          title: 'Arrival',
          summary: 'Check in and dine',
          tips: [],
          activities: [
            {
              id: '1',
              slot: 'afternoon',
              title: 'Boutique Hotel Check-in',
              description: 'Settle in',
              category: 'stay',
              durationMinutes: 60,
              estimatedCost: { amount: 600, currency: 'EUR', confidence: 'estimated' },
              source: 'ai_suggestion',
            },
            {
              id: '2',
              slot: 'evening',
              title: 'Local Vegetarian Dinner',
              description: 'Dinner',
              category: 'dining',
              durationMinutes: 90,
              estimatedCost: { amount: 120, currency: 'EUR', confidence: 'estimated' },
              source: 'ai_suggestion',
            },
            {
              id: '3',
              slot: 'morning',
              title: 'Museum Entry',
              description: 'Art gallery',
              category: 'attraction',
              durationMinutes: 120,
              estimatedCost: { amount: 80, currency: 'EUR', confidence: 'estimated' },
              source: 'ai_suggestion',
            },
          ],
        },
      ],
    });

    expect(result.currency).toBe('EUR');
    expect(result.estimatedTotal).toBe(800);
    expect(result.perPerson).toBe(400);
    expect(result.dailyAverage).toBe(200);
    expect(result.remaining).toBe(1200);
    expect(result.isOverBudget).toBe(false);
    expect(result.isEstimate).toBe(true);
    expect(result.categories).toHaveLength(7);
    expect(result.categories.find((c) => c.category === 'accommodation')?.amount).toBe(600);
    expect(result.categories.find((c) => c.category === 'food')?.amount).toBe(120);
    expect(result.categories.find((c) => c.category === 'attractions')?.amount).toBe(80);
  });

  it('flags isOverBudget when overrides exceed totalBudget', () => {
    const result = calculateTripBudget({
      currency: 'JPY',
      totalBudget: 100000,
      durationDays: 5,
      adults: 1,
      children: 0,
      itinerary: [],
      categoryOverrides: {
        accommodation: 80000,
        food: 35000,
      },
    });

    expect(result.estimatedTotal).toBe(115000);
    expect(result.remaining).toBe(-15000);
    expect(result.isOverBudget).toBe(true);
  });
});
