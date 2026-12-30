import type { CookieOptions, Request, Response } from 'express';
import { Types } from 'mongoose';
import { env } from '../../config/env.js';
import { ConversationModel, GuestSessionModel, TripModel } from '../../models/index.js';
import type { GuestSessionInfo } from '../../types/express.js';
import { generateOpaqueToken, sha256 } from './token.service.js';
import { logger } from '../../utils/logger.js';

export const GUEST_COOKIE_NAME = 'wyd_guest';

export function getGuestCookieExpiry(): Date {
  return new Date(Date.now() + env.GUEST_SESSION_TTL_HOURS * 60 * 60 * 1000);
}

function getGuestCookieOptions(expiresAt: Date): CookieOptions {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    expires: expiresAt,
  };
}

export async function findValidGuestSession(req: Request): Promise<GuestSessionInfo | null> {
  const rawToken = req.cookies?.[GUEST_COOKIE_NAME] as string | undefined;
  if (!rawToken || rawToken.length < 32) {
    return null;
  }

  const tokenHash = sha256(rawToken);
  const session = await GuestSessionModel.findOne({
    sessionTokenHash: tokenHash,
    expiresAt: { $gt: new Date() },
  });

  if (!session) return null;

  return {
    id: session._id.toString(),
    expiresAt: session.expiresAt,
  };
}

export async function getOrCreateGuestSession(
  req: Request,
  res: Response,
): Promise<GuestSessionInfo> {
  const existing = await findValidGuestSession(req);
  if (existing) {
    return existing;
  }

  const rawToken = generateOpaqueToken(32);
  const expiresAt = getGuestCookieExpiry();

  const created = await GuestSessionModel.create({
    sessionTokenHash: sha256(rawToken),
    expiresAt,
  });

  res.cookie(GUEST_COOKIE_NAME, rawToken, getGuestCookieOptions(expiresAt));

  return {
    id: created._id.toString(),
    expiresAt: created.expiresAt,
  };
}

export function clearGuestCookie(res: Response): void {
  const isProd = env.NODE_ENV === 'production';
  res.clearCookie(GUEST_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  });
}

/**
 * Transfers all temporary trips and conversations from a verified server-side
 * guest session to an authenticated user account, clearing TTL expiry.
 */
export async function transferGuestSessionToUser(
  req: Request,
  res: Response,
  userId: string,
): Promise<number> {
  const rawToken = req.cookies?.[GUEST_COOKIE_NAME] as string | undefined;
  if (!rawToken || rawToken.length < 32) {
    return 0;
  }

  const session = await GuestSessionModel.findOne({
    sessionTokenHash: sha256(rawToken),
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    clearGuestCookie(res);
    return 0;
  }

  const ownerObjectId = new Types.ObjectId(userId);
  const tripUpdate = await TripModel.updateMany(
    { guestSessionId: session._id },
    {
      $set: { ownerId: ownerObjectId },
      $unset: { guestSessionId: '', expiresAt: '' },
    },
  );

  await ConversationModel.updateMany(
    { guestSessionId: session._id },
    {
      $set: { userId: ownerObjectId },
      $unset: { guestSessionId: '', expiresAt: '' },
    },
  );

  await GuestSessionModel.deleteOne({ _id: session._id });
  clearGuestCookie(res);

  const transferredCount = tripUpdate.modifiedCount ?? 0;
  if (transferredCount > 0) {
    logger.info('Transferred guest trips to user account', {
      userId,
      transferredCount,
    });
  }

  return transferredCount;
}
