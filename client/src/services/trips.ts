import type {
  TripDetailDTO,
  TripPlanInput,
  TripSummaryDTO,
  UpdateBudgetInput,
  UpdateTripDraftInput,
} from '@wayyoudream/shared';
import { apiRequest } from '@/services/api';

export interface GuestTripsResponse {
  trips: TripSummaryDTO[];
  expiresAt: string | null;
}

export async function createTripDraft(input: TripPlanInput): Promise<{ trip: TripDetailDTO; message?: string }> {
  const res = await apiRequest<{ trip: TripDetailDTO }>('/trips', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return { trip: res.data.trip, message: res.message };
}

export async function fetchTripById(tripId: string): Promise<TripDetailDTO> {
  const res = await apiRequest<{ trip: TripDetailDTO }>(`/trips/${tripId}`);
  return res.data.trip;
}

export async function updateTripDraft(
  tripId: string,
  updates: UpdateTripDraftInput,
): Promise<TripDetailDTO> {
  const res = await apiRequest<{ trip: TripDetailDTO }>(`/trips/${tripId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return res.data.trip;
}

export async function saveTripBudget(
  tripId: string,
  input: UpdateBudgetInput,
): Promise<TripDetailDTO> {
  const res = await apiRequest<{ trip: TripDetailDTO }>(`/trips/${tripId}/budget`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return res.data.trip;
}

export async function deleteTripById(tripId: string): Promise<void> {
  await apiRequest(`/trips/${tripId}`, { method: 'DELETE' });
}

export async function duplicateTripById(tripId: string): Promise<TripDetailDTO> {
  const res = await apiRequest<{ trip: TripDetailDTO }>(`/trips/${tripId}/duplicate`, {
    method: 'POST',
  });
  return res.data.trip;
}

export async function fetchGuestTrips(): Promise<GuestTripsResponse> {
  const res = await apiRequest<GuestTripsResponse>('/trips/guest');
  return res.data;
}

export async function claimGuestTripsToAccount(): Promise<number> {
  const res = await apiRequest<{ transferredCount: number }>('/trips/claim-guest', {
    method: 'POST',
  });
  return res.data.transferredCount;
}
