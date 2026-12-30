import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import { corsOptions } from './config/cors.js';
import { env } from './config/env.js';
import { requestLogger } from './middleware/requestLogger.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRouter } from './routes/index.js';

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  // Strict CORS with credentials
  app.use(cors(corsOptions));

  // Request correlation & structured logging
  app.use(requestLogger);

  // Request body parsing with strict size limits
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Cookie parsing (signed when COOKIE_SECRET is provided)
  app.use(cookieParser(env.COOKIE_SECRET || undefined));

  // Prevent MongoDB operator injection ($gt, $ne, etc.)
  app.use(mongoSanitize());

  // Global API rate limiting
  app.use('/api', apiRateLimiter);

  // Root info endpoint
  app.get('/', (_req, res) => {
    res.json({
      success: true,
      data: {
        name: 'WayYouDream AI API',
        tagline: 'Dream it. Plan it. Live it.',
        health: '/api/health',
      },
    });
  });

  // Versioned / grouped API routes
  app.use('/api', apiRouter);

  // 404 & centralized error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
