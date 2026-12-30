import type { Request, Response, NextFunction } from 'express';
import type { UserRole } from '@wayyoudream/shared';
import {
  ACCESS_COOKIE_NAME,
  verifyAccessToken,
} from '../services/auth/token.service.js';
import { ApiError } from '../utils/ApiError.js';

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined;

  if (!token) {
    next(ApiError.unauthorized('Please sign in to access this resource.', 'AUTH_REQUIRED'));
    return;
  }

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch (err) {
    next(err);
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined;
  if (!token) {
    next();
    return;
  }

  try {
    req.user = verifyAccessToken(token);
  } catch {
    req.user = undefined;
  }
  next();
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized('Authentication required', 'AUTH_REQUIRED'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(ApiError.forbidden('Insufficient permissions'));
      return;
    }
    next();
  };
}
