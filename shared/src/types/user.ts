import type { PlanTier, UserRole } from '../constants/travel.js';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface UserProfile {
  avatarUrl?: string;
  bio?: string;
  homeCity?: string;
  homeCountry?: string;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  planTier: PlanTier;
  profile: UserProfile;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferencesDTO {
  preferredCurrency: string;
  preferredLanguage: string;
  theme: ThemePreference;
  travelPreferences: {
    travelStyles: string[];
    interests: string[];
    accommodationTypes: string[];
    dietaryPreferences: string[];
    transportationModes: string[];
  };
}

export interface AuthSessionData {
  user: UserDTO;
  preferences: UserPreferencesDTO;
}
