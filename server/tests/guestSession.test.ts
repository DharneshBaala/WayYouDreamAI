import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import * as database from '../src/config/database.js';
import { computeTripDays } from '../src/controllers/trips.controller.js';
import { getGuestCookieExpiry } from '../src/services/auth/guestSession.service.js';

describe('Guest session & trip planning API', () => {
  const app = createApp();

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('computes inclusive trip days accurately', () => {
    expect(computeTripDays('2027-05-01', '2027-05-01')).toBe(1);
    expect(computeTripDays('2027-05-01', '2027-05-07')).toBe(7);
  });

  it('sets guest session expiry in the future based on config TTL', () => {
    const before = Date.now();
    const expiry = getGuestCookieExpiry().getTime();
    expect(expiry).toBeGreaterThan(before + 60 * 60 * 1000);
  });

  it('rejects invalid trip payloads with structured 400 validation errors', async () => {
    const res = await request(app).post('/api/trips').send({
      destination: 'A',
      startDate: '2027-06-10',
      endDate: '2027-06-01',
      travellers: { adults: 0, children: 0 },
      totalBudget: -100,
      currency: 'USD',
      preferences: { travelStyles: [] },
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 503 cleanly when creating a guest trip while database is disconnected', async () => {
    vi.spyOn(database, 'getDatabaseState').mockReturnValue('disconnected');

    const res = await request(app).post('/api/trips').send({
      destination: 'Lisbon, Portugal',
      startDate: '2027-06-01',
      endDate: '2027-06-05',
      travellers: { adults: 2, children: 0 },
      totalBudget: 2400,
      currency: 'EUR',
      preferences: {
        travelStyles: ['cultural', 'food-exploration'],
        interests: ['historical-places', 'local-food'],
      },
    });

    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('DATABASE_UNAVAILABLE');
  });

  it('rejects trips longer than 30 days', async () => {
    const res = await request(app).post('/api/trips').send({
      destination: 'Japan',
      startDate: '2027-03-01',
      endDate: '2027-04-15',
      travellers: { adults: 1, children: 0 },
      totalBudget: 5000,
      currency: 'USD',
      preferences: {
        travelStyles: ['adventure'],
      },
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
