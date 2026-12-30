import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { Response, CookieOptions } from 'express';
import type { AuthenticatedUser } from '../../types/express.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

export const ACCESS_COOKIE_NAME = 'wyd_access';
export const REFRESH_COOKIE_NAME = 'wyd_refresh';

const DEV_FALLBACK_SECRET = crypto
  .createHash('sha256')
  .update(`wayyoudream-dev-only-${env.CLIENT_URL}`)
  .digest('hex');

function getAccessSecret(): string {
  if (env.JWT_SECRET) return env.JWT_SECRET;
  if (env.NODE_ENV === 'production') {
    throw ApiError.internal('JWT_SECRET is not configured');
  }
  return `access-${DEV_FALLBACK_SECRET}`;
}

function getRefreshSecret(): string {
  if (env.JWT_REFRESH_SECRET) return env.JWT_REFRESH_SECRET;
  if (env.NODE_ENV === 'production') {
    throw ApiError.internal('JWT_REFRESH_SECRET is not configured');
  }
  return `refresh-${DEV_FALLBACK_SECRET}`;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

interface JwtPayloadShape extends AuthenticatedUser {
  tokenType: 'access' | 'refresh';
}

export function signAccessToken(user: AuthenticatedUser): string {
  const payload: JwtPayloadShape = { ...user, tokenType: 'access' };
  const options: SignOptions = {
    expiresIn: env.ACCESS_TOKEN_TTL as SignOptions['expiresIn'],
    issuer: 'wayyoudream-ai',
  };
  return jwt.sign(payload, getAccessSecret(), options);
}

export function signRefreshToken(user: AuthenticatedUser): string {
  const payload: JwtPayloadShape = { ...user, tokenType: 'refresh' };
  const options: SignOptions = {
    expiresIn: `${env.REFRESH_TOKEN_TTL_DAYS}d`,
    issuer: 'wayyoudream-ai',
  };
  return jwt.sign(payload, getRefreshSecret(), options);
}

export function verifyAccessToken(token: string): AuthenticatedUser {
  try {
    const decoded = jwt.verify(token, getAccessSecret(), {
      issuer: 'wayyoudream-ai',
    }) as JwtPayloadShape;
    if (decoded.tokenType !== 'access') {
      throw new Error('Invalid token type');
    }
    return {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      planTier: decoded.planTier,
    };
  } catch {
    throw ApiError.unauthorized('Session expired or invalid. Please sign in again.', 'INVALID_TOKEN');
  }
}

export function verifyRefreshToken(token: string): AuthenticatedUser {
  try {
    const decoded = jwt.verify(token, getRefreshSecret(), {
      issuer: 'wayyoudream-ai',
    }) as JwtPayloadShape;
    if (decoded.tokenType !== 'refresh') {
      throw new Error('Invalid token type');
    }
    return {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      planTier: decoded.planTier,
    };
  } catch {
    throw ApiError.unauthorized('Refresh session expired. Please sign in again.', 'INVALID_REFRESH_TOKEN');
  }
}

function getBaseCookieOptions(): CookieOptions {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
}

export function setAuthCookies(res: Response, user: AuthenticatedUser): void {
  const base = getBaseCookieOptions();
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...base,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...base,
    maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  });
}

export function setAccessCookie(res: Response, user: AuthenticatedUser): void {
  const base = getBaseCookieOptions();
  res.cookie(ACCESS_COOKIE_NAME, signAccessToken(user), {
    ...base,
    maxAge: 15 * 60 * 1000,
  });
}

export function clearAuthCookies(res: Response): void {
  const base = getBaseCookieOptions();
  res.clearCookie(ACCESS_COOKIE_NAME, base);
  res.clearCookie(REFRESH_COOKIE_NAME, base);
}
