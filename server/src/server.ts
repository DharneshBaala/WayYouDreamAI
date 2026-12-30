import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

async function bootstrap(): Promise<void> {
  try {
    await connectDatabase();
  } catch (err) {
    if (env.NODE_ENV === 'production') {
      throw err;
    }
    logger.warn('Continuing server boot in dev mode despite database connection failure', {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info('WayYouDream AI server started', {
      port: env.PORT,
      environment: env.NODE_ENV,
      clientUrl: env.CLIENT_URL,
      aiConfigured: Boolean(env.GEMINI_API_KEY),
      mapsConfigured: Boolean(env.GOOGLE_MAPS_API_KEY),
    });
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`Received ${signal}, shutting down gracefully`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    setTimeout(() => {
      logger.error('Graceful shutdown timed out, forcing exit');
      process.exit(1);
    }, 10_000).unref();
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', {
    error: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});
