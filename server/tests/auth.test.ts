import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import * as database from '../src/config/database.js';
import {
  ACCESS_COOKIE_NAME,
  hashPassword,
  sha256,
  signAccessToken,
  verifyAccessToken,
  verifyPassword,
} from '../src/services/auth/token.service.js';

describe('Auth token & password helpers', () => {
  it('hashes and verifies passwords with bcrypt', async () => {
    const hash = await hashPassword('TravelSafe2027');
    expect(hash).not.toBe('TravelSafe2027');
    expect(await verifyPassword('TravelSafe2027', hash)).toBe(true);
    expect(await verifyPassword('WrongPass123', hash)).toBe(false);
  });

  it('signs and verifies access JWTs cleanly', () => {
    const payload = {
      id: 'user-123',
      email: 'traveller@wayyoudream.ai',
      role: 'user' as const,
      planTier: 'free' as const,
    };
    const token = signAccessToken(payload);
    const decoded = verifyAccessToken(token);
    expect(decoded).toEqual(payload);
  });

  it('produces deterministic SHA-256 hashes for opaque tokens', () => {
    expect(sha256('sample-token')).toBe(sha256('sample-token'));
    expect(sha256('sample-token')).not.toBe('sample-token');
  });
});

describe('Auth route protection & validation', () => {
  const app = createApp();

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects unauthenticated GET /api/auth/me with 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });

  it('rejects unauthenticated GET /api/trips with 401', async () => {
    const res = await request(app).get('/api/trips');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('validates registration payload before hitting database', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'weak',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 503 cleanly when login runs while database is disconnected', async () => {
    vi.spyOn(database, 'getDatabaseState').mockReturnValue('disconnected');

    const res = await request(app).post('/api/auth/login').send({
      email: 'traveller@example.com',
      password: 'StrongPassword1',
    });
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('DATABASE_UNAVAILABLE');
  });

  it('clears auth cookies on POST /api/auth/logout', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const setCookieHeader = res.headers['set-cookie'];
    expect(Array.isArray(setCookieHeader) ? setCookieHeader.join(';') : String(setCookieHeader)).toContain(
      ACCESS_COOKIE_NAME,
    );
  });
});
