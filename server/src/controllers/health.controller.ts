import type { Request, Response } from 'express';
import type { HealthStatus } from '@wayyoudream/shared';
import { env } from '../config/env.js';
import { getDatabaseState } from '../config/database.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function getHealth(_req: Request, res: Response): void {
  const database = getDatabaseState();
  const isHealthy = database === 'connected' || database === 'not_configured';

  const status: HealthStatus = {
    status: isHealthy ? 'ok' : 'degraded',
    service: 'wayyoudream-ai-api',
    version: '0.1.0',
    environment: env.NODE_ENV,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database,
    providers: {
      ai: {
        provider: env.AI_PROVIDER,
        configured: Boolean(env.GEMINI_API_KEY),
      },
      maps: {
        configured: Boolean(env.GOOGLE_MAPS_API_KEY),
      },
    },
  };

  sendSuccess(res, status, isHealthy ? 200 : 503);
}
