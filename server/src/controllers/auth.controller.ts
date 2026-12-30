import type { Request, Response } from 'express';
import type {
  AuthSessionData,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdatePreferencesInput,
  UpdateProfileInput,
  UserDTO,
  UserPreferencesDTO,
} from '@wayyoudream/shared';
import { env } from '../config/env.js';
import { getDatabaseState } from '../config/database.js';
import {
  UserModel,
  UserPreferencesModel,
  type IUser,
  type IUserPreferences,
} from '../models/index.js';
import {
  REFRESH_COOKIE_NAME,
  clearAuthCookies,
  generateOpaqueToken,
  hashPassword,
  setAccessCookie,
  setAuthCookies,
  sha256,
  verifyPassword,
  verifyRefreshToken,
} from '../services/auth/token.service.js';
import { sendPasswordResetEmail } from '../services/email/email.service.js';
import { transferGuestSessionToUser } from '../services/auth/guestSession.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function ensureDbConnected(): void {
  if (getDatabaseState() !== 'connected') {
    throw new ApiError(
      503,
      'DATABASE_UNAVAILABLE',
      'Database is currently unavailable. Please verify MongoDB Atlas connectivity and try again.',
    );
  }
}

function toUserDTO(user: IUser): UserDTO {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    planTier: user.planTier,
    profile: {
      avatarUrl: user.profile?.avatarUrl,
      bio: user.profile?.bio,
      homeCity: user.profile?.homeCity,
      homeCountry: user.profile?.homeCountry,
    },
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

function toPreferencesDTO(prefs: IUserPreferences | null): UserPreferencesDTO {
  return {
    preferredCurrency: prefs?.preferredCurrency ?? 'USD',
    preferredLanguage: prefs?.preferredLanguage ?? 'en',
    theme: prefs?.theme ?? 'light',
    travelPreferences: {
      travelStyles: prefs?.travelPreferences?.travelStyles ?? [],
      interests: prefs?.travelPreferences?.interests ?? [],
      accommodationTypes: prefs?.travelPreferences?.accommodationTypes ?? [],
      dietaryPreferences: prefs?.travelPreferences?.dietaryPreferences ?? ['no-preference'],
      transportationModes: prefs?.travelPreferences?.transportationModes ?? ['mixed'],
    },
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const { name, email, password } = req.body as RegisterInput;

  const existing = await UserModel.findOne({ email }).lean();
  if (existing) {
    throw ApiError.conflict('An account with this email already exists.', 'EMAIL_IN_USE');
  }

  const passwordHash = await hashPassword(password);
  const user = await UserModel.create({
    name,
    email,
    passwordHash,
    role: 'user',
    planTier: 'free',
    profile: {},
  });

  const prefs = await UserPreferencesModel.create({
    userId: user._id,
  });

  setAuthCookies(res, {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    planTier: user.planTier,
  });

  const transferredTrips = await transferGuestSessionToUser(req, res, user._id.toString());

  const session: AuthSessionData = {
    user: toUserDTO(user),
    preferences: toPreferencesDTO(prefs),
  };

  sendSuccess(
    res,
    session,
    201,
    transferredTrips > 0
      ? `Account created and ${transferredTrips} guest trip(s) saved to your account.`
      : 'Account created successfully',
    transferredTrips > 0 ? { transferredTrips } : undefined,
  );
}

export async function login(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const { email, password } = req.body as LoginInput;

  const user = await UserModel.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    throw ApiError.unauthorized('Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const prefs = await UserPreferencesModel.findOne({ userId: user._id });

  setAuthCookies(res, {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    planTier: user.planTier,
  });

  const transferredTrips = await transferGuestSessionToUser(req, res, user._id.toString());

  const session: AuthSessionData = {
    user: toUserDTO(user),
    preferences: toPreferencesDTO(prefs),
  };

  sendSuccess(
    res,
    session,
    200,
    transferredTrips > 0
      ? `Signed in and saved ${transferredTrips} guest trip(s) to your account.`
      : 'Signed in successfully',
    transferredTrips > 0 ? { transferredTrips } : undefined,
  );
}

export async function logout(_req: Request, res: Response): Promise<void> {
  clearAuthCookies(res);
  sendSuccess(res, { loggedOut: true }, 200, 'Signed out successfully');
}

export async function refresh(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (!token) {
    throw ApiError.unauthorized('No active refresh session.', 'REFRESH_REQUIRED');
  }

  const payload = verifyRefreshToken(token);
  const user = await UserModel.findById(payload.id);
  if (!user) {
    clearAuthCookies(res);
    throw ApiError.unauthorized('Account no longer exists.', 'INVALID_REFRESH_TOKEN');
  }

  setAccessCookie(res, {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    planTier: user.planTier,
  });

  sendSuccess(res, { refreshed: true });
}

export async function getMe(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await UserModel.findById(req.user.id);
  if (!user) {
    clearAuthCookies(res);
    throw ApiError.unauthorized('Account not found.', 'AUTH_REQUIRED');
  }

  let prefs = await UserPreferencesModel.findOne({ userId: user._id });
  if (!prefs) {
    prefs = await UserPreferencesModel.create({ userId: user._id });
  }

  const session: AuthSessionData = {
    user: toUserDTO(user),
    preferences: toPreferencesDTO(prefs),
  };

  sendSuccess(res, session);
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  if (!req.user) throw ApiError.unauthorized();

  const { name, bio, homeCity, homeCountry } = req.body as UpdateProfileInput;

  const user = await UserModel.findByIdAndUpdate(
    req.user.id,
    {
      $set: {
        name,
        'profile.bio': bio,
        'profile.homeCity': homeCity,
        'profile.homeCountry': homeCountry,
      },
    },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw ApiError.notFound('User account not found');
  }

  sendSuccess(res, { user: toUserDTO(user) }, 200, 'Profile updated');
}

export async function updatePreferences(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  if (!req.user) throw ApiError.unauthorized();

  const input = req.body as UpdatePreferencesInput;

  const prefs = await UserPreferencesModel.findOneAndUpdate(
    { userId: req.user.id },
    {
      $set: {
        preferredCurrency: input.preferredCurrency,
        preferredLanguage: input.preferredLanguage,
        theme: input.theme,
        travelPreferences: input.travelPreferences,
      },
    },
    { new: true, upsert: true, runValidators: true },
  );

  sendSuccess(res, { preferences: toPreferencesDTO(prefs) }, 200, 'Preferences saved');
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const { email } = req.body as ForgotPasswordInput;

  const user = await UserModel.findOne({ email });
  if (user) {
    const rawToken = generateOpaqueToken(32);
    user.passwordResetTokenHash = sha256(rawToken);
    user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetUrl = `${env.CLIENT_URL.replace(/\/$/, '')}/reset-password?token=${rawToken}`;
    await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });
  }

  // Always return a generic success response to prevent account enumeration
  sendSuccess(
    res,
    { accepted: true },
    200,
    'If an account exists for that email, we have sent password reset instructions.',
  );
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  ensureDbConnected();
  const { token, password } = req.body as ResetPasswordInput;

  const tokenHash = sha256(token);
  const user = await UserModel.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw ApiError.badRequest(
      'This password reset link is invalid or has expired.',
      undefined,
      'INVALID_RESET_TOKEN',
    );
  }

  user.passwordHash = await hashPassword(password);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();

  clearAuthCookies(res);
  sendSuccess(res, { reset: true }, 200, 'Your password has been updated. Please sign in.');
}
