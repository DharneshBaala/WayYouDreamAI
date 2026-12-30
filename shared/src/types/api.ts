export interface ApiResponse<T = unknown> {
  success: true;
  data: T;
  message?: string;
  meta?: Record<string, unknown>;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type DatabaseState = 'connected' | 'disconnected' | 'not_configured';

export interface HealthStatus {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  database: DatabaseState;
  providers: {
    ai: {
      provider: string;
      configured: boolean;
    };
    maps: {
      configured: boolean;
    };
  };
}
