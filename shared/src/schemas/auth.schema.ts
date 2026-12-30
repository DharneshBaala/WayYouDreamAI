import { z } from 'zod';
import {
  ACCOMMODATION_TYPES,
  DIETARY_PREFERENCES,
  INTERESTS,
  TRANSPORTATION_MODES,
  TRAVEL_STYLES,
} from '../constants/travel.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, 'Invalid reset token'),
  password: registerSchema.shape.password,
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  bio: z.string().trim().max(400).optional().default(''),
  homeCity: z.string().trim().max(120).optional().default(''),
  homeCountry: z.string().trim().max(120).optional().default(''),
});

export const updatePreferencesSchema = z.object({
  preferredCurrency: z.string().trim().length(3, 'Use a 3-letter ISO currency code').toUpperCase(),
  preferredLanguage: z.string().trim().min(2).max(10).default('en'),
  theme: z.enum(['light', 'dark', 'system']).default('light'),
  travelPreferences: z.object({
    travelStyles: z.array(z.enum(TRAVEL_STYLES)).max(5).default([]),
    interests: z.array(z.enum(INTERESTS)).max(11).default([]),
    accommodationTypes: z.array(z.enum(ACCOMMODATION_TYPES)).max(7).default([]),
    dietaryPreferences: z.array(z.enum(DIETARY_PREFERENCES)).max(8).default(['no-preference']),
    transportationModes: z.array(z.enum(TRANSPORTATION_MODES)).max(6).default(['mixed']),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
