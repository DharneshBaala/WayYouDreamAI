import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Shareable itineraries & PDF routes', () => {
  const app = createApp();

  it('requires authentication to create or revoke share links', async () => {
    const postRes = await request(app).post('/api/trips/507f1f77bcf86cd799439011/share').send({});
    expect(postRes.status).toBe(401);

    const delRes = await request(app).delete('/api/trips/507f1f77bcf86cd799439011/share');
    expect(delRes.status).toBe(401);
  });

  it('rejects short/malformed share tokens cleanly', async () => {
    const res = await request(app).get('/api/shared/short');
    expect([404, 503]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });
});
