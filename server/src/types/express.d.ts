import type { PlanTier, UserRole } from '@wayyoudream/shared';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  planTier: PlanTier;
}

export interface GuestSessionInfo {
  id: string;
  expiresAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      guestSession?: GuestSessionInfo;
    }
  }
}

export {};
