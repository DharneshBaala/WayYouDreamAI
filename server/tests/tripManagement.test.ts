import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Trip management routes', () => {
  const app = createApp();

  it('requires authentication for POST /api/trips/:id/duplicate', async () => {
    const res = await request(app).post('/api/trips/507f1f77bcf86cd799439011/duplicate');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });

  it('validates PATCH /api/trips/:id date ordering cleanly', async () => {
    const res = await request(app)
      .patch('/api/trips/507f1f77bcf86cd799439011')
      .send({
        startDate: '2027-07-10',
        endDate: '2027-07-02',
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
