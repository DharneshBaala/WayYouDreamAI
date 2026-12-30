import type {
  AuthSessionData,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  TripSummaryDTO,
  UpdatePreferencesInput,
  UpdateProfileInput,
  UserDTO,
  UserPreferencesDTO,
} from '@wayyoudream/shared';
import { apiRequest } from '@/services/api';

export interface TripsOverviewResponse {
  trips: TripSummaryDTO[];
  stats: {
    totalTrips: number;
    upcomingTrips: number;
    completedTrips: number;
    savedPlaces: number;
  };
}

export async function fetchSession(): Promise<AuthSessionData> {
  const res = await apiRequest<AuthSessionData>('/auth/me');
  return res.data;
}

export async function registerUser(input: RegisterInput): Promise<AuthSessionData> {
  const res = await apiRequest<AuthSessionData>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function loginUser(input: LoginInput): Promise<AuthSessionData> {
  const res = await apiRequest<AuthSessionData>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function logoutUser(): Promise<void> {
  await apiRequest('/auth/logout', { method: 'POST' });
}

export async function requestPasswordReset(input: ForgotPasswordInput): Promise<string> {
  const res = await apiRequest<{ accepted: boolean }>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.message ?? 'If an account exists for that email, reset instructions have been sent.';
}

export async function submitPasswordReset(input: ResetPasswordInput): Promise<string> {
  const res = await apiRequest<{ reset: boolean }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.message ?? 'Your password has been updated.';
}

export async function updateUserProfile(input: UpdateProfileInput): Promise<UserDTO> {
  const res = await apiRequest<{ user: UserDTO }>('/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return res.data.user;
}

export async function updateUserPreferences(
  input: UpdatePreferencesInput,
): Promise<UserPreferencesDTO> {
  const res = await apiRequest<{ preferences: UserPreferencesDTO }>('/auth/preferences', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return res.data.preferences;
}

export async function fetchMyTripsOverview(params?: {
  search?: string;
  status?: string;
}): Promise<TripsOverviewResponse> {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.status) query.set('status', params.status);
  const qs = query.toString();
  const res = await apiRequest<TripsOverviewResponse>(`/trips${qs ? `?${qs}` : ''}`);
  return res.data;
}
