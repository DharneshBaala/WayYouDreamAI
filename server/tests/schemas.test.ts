import { describe, expect, it } from 'vitest';
import { tripPlanInputSchema, registerSchema } from '@wayyoudream/shared';

describe('Shared Zod schemas', () => {
  it('validates a valid global trip plan request', () => {
    const result = tripPlanInputSchema.safeParse({
      destination: 'Kyoto, Japan',
      startingLocation: 'London, UK',
      startDate: '2027-04-10',
      endDate: '2027-04-16',
      travellers: { adults: 2, children: 0 },
      totalBudget: 3200,
      currency: 'usd',
      preferences: {
        travelStyles: ['cultural', 'food-exploration'],
        interests: ['historical-places', 'local-food'],
      },
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.currency).toBe('USD');
    }
  });

  it('rejects return dates before departure dates', () => {
    const result = tripPlanInputSchema.safeParse({
      destination: 'Lisbon, Portugal',
      startDate: '2027-06-10',
      endDate: '2027-06-05',
      travellers: { adults: 1, children: 0 },
      totalBudget: 1500,
      currency: 'EUR',
      preferences: {
        travelStyles: ['relaxation'],
      },
    });

    expect(result.success).toBe(false);
  });

  it('enforces password strength in registration schema', () => {
    expect(
      registerSchema.safeParse({
        name: 'Alex',
        email: 'alex@example.com',
        password: 'weak',
      }).success,
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        name: 'Alex Rivera',
        email: 'ALEX@EXAMPLE.COM',
        password: 'StrongPassword1',
      }).success,
    ).toBe(true);
  });
});
