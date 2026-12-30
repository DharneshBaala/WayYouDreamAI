import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const rawEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  CORS_ORIGINS: z.string().default('http://localhost:5173'),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),

  MONGODB_URI: z.string().optional().default(''),

  JWT_SECRET: z.string().optional().default(''),
  JWT_REFRESH_SECRET: z.string().optional().default(''),
  COOKIE_SECRET: z.string().optional().default(''),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  GUEST_SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(24),

  AI_PROVIDER: z.enum(['gemini']).default('gemini'),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().default('gemini-3.5-flash-lite'),

  GOOGLE_MAPS_API_KEY: z.string().optional().default(''),

  EMAIL_PROVIDER: z.enum(['console', 'smtp']).default('console'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  EMAIL_FROM: z.string().email().default('noreply@wayyoudream.ai'),

  EXCHANGE_RATE_API_KEY: z.string().optional().default(''),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(15 * 60 * 1000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(1).default(100),
});

export type AppEnv = z.infer<typeof rawEnvSchema>;

export function parseEnv(source: Record<string, string | undefined>): AppEnv {
  const parsed = rawEnvSchema.safeParse(source);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${formatted}`);
  }

  const data = parsed.data;

  // Enforce strict security & database requirements in production
  if (data.NODE_ENV === 'production') {
    const productionErrors: string[] = [];

    if (!data.MONGODB_URI) {
      productionErrors.push('MONGODB_URI is required in production');
    }
    if (data.JWT_SECRET.length < 32) {
      productionErrors.push('JWT_SECRET must be at least 32 characters in production');
    }
    if (data.JWT_REFRESH_SECRET.length < 32) {
      productionErrors.push('JWT_REFRESH_SECRET must be at least 32 characters in production');
    }
    if (data.COOKIE_SECRET.length < 32) {
      productionErrors.push('COOKIE_SECRET must be at least 32 characters in production');
    }

    if (productionErrors.length > 0) {
      throw new Error(
        `Missing required production environment variables:\n${productionErrors.map((e) => `  - ${e}`).join('\n')}`,
      );
    }
  }

  return data;
}

export const env: AppEnv = parseEnv(process.env);
