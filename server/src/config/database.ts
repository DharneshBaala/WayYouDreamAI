import mongoose from 'mongoose';
import type { DatabaseState } from '@wayyoudream/shared';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let isConfigured = false;
let listenersAttached = false;
let reconnectTimer: NodeJS.Timeout | null = null;

function scheduleReconnect(): void {
  if (reconnectTimer || !env.MONGODB_URI) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) return;
    logger.info('Retrying MongoDB connection...');
    void mongoose.connect(env.MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    }).catch((err) => {
      logger.warn('MongoDB reconnect attempt failed', {
        error: err instanceof Error ? err.message : String(err),
      });
      scheduleReconnect();
    });
  }, 15_000);
  reconnectTimer.unref();
}

export async function connectDatabase(): Promise<void> {
  if (!env.MONGODB_URI) {
    logger.warn('MONGODB_URI is not configured — running without database connection');
    return;
  }

  isConfigured = true;
  mongoose.set('strictQuery', true);

  if (!listenersAttached) {
    listenersAttached = true;

    mongoose.connection.on('connected', () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      logger.info('MongoDB connected successfully');
    });

    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error', {
        error: err instanceof Error ? err.message : String(err),
      });
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
      scheduleReconnect();
    });
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
  } catch (err) {
    scheduleReconnect();
    throw err;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDatabaseState(): DatabaseState {
  if (!isConfigured && !env.MONGODB_URI) {
    return 'not_configured';
  }
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}
