import { describe, expect, it } from 'vitest';
import { parseEnv } from '../src/config/env.js';

describe('Environment validation', () => {
  it('allows minimal configuration in development mode', () => {
    const config = parseEnv({ NODE_ENV: 'development', PORT: '5000' });
    expect(config.PORT).toBe(5000);
    expect(config.AI_PROVIDER).toBe('gemini');
    expect(config.GUEST_SESSION_TTL_HOURS).toBe(24);
  });

  it('throws when required secrets or MONGODB_URI are missing in production', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        PORT: '5000',
      }),
    ).toThrow(/Missing required production environment variables/);
  });

  it('accepts complete production configuration', () => {
    const strongSecret = 'a'.repeat(40);
    const config = parseEnv({
      NODE_ENV: 'production',
      PORT: '10000',
      MONGODB_URI: 'mongodb+srv://user:pass@cluster.mongodb.net/wayyoudream',
      JWT_SECRET: strongSecret,
      JWT_REFRESH_SECRET: strongSecret,
      COOKIE_SECRET: strongSecret,
    });
    expect(config.PORT).toBe(10000);
    expect(config.NODE_ENV).toBe('production');
  });
});
