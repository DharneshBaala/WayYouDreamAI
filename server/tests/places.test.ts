import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { mapGooglePlaceToReference } from '../src/services/places/index.js';

describe('Google Places adapter & API', () => {
  const app = createApp();

  it('maps Google Places v1 payload cleanly to provider_verified PlaceReference', () => {
    const mapped = mapGooglePlaceToReference({
      id: 'ChIJ-test-123',
      displayName: { text: 'Kiyomizu-dera' },
      formattedAddress: '1-294 Kiyomizu, Higashiyama Ward, Kyoto, Japan',
      location: { latitude: 34.9949, longitude: 135.785 },
      rating: 4.6,
      userRatingCount: 51200,
      regularOpeningHours: { weekdayDescriptions: ['Monday: 6:00 AM – 6:00 PM'] },
      websiteUri: 'https://www.kiyomizudera.or.jp',
      addressComponents: [{ longText: 'Japan', types: ['country', 'political'] }],
    });

    expect(mapped.providerPlaceId).toBe('ChIJ-test-123');
    expect(mapped.name).toBe('Kiyomizu-dera');
    expect(mapped.country).toBe('Japan');
    expect(mapped.coordinates).toEqual({ lat: 34.9949, lng: 135.785 });
    expect(mapped.source).toBe('provider_verified');
    expect(mapped.verifiedAt).toBeDefined();
  });

  it('exposes places provider status endpoint', async () => {
    const res = await request(app).get('/api/places/status');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.provider).toBe('google-places-v1');
  });

  it('validates search query length on GET /api/places/search', async () => {
    const res = await request(app).get('/api/places/search?query=a');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('protects saved favourite places endpoints with 401', async () => {
    const res = await request(app).get('/api/places/saved');
    expect(res.status).toBe(401);
  });
});
