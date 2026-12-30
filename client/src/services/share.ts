import type { BudgetBreakdown, ItineraryDay, PlaceReference, TravellersInfo } from '@wayyoudream/shared';
import { apiRequest } from '@/services/api';

export interface ShareStatus {
  active: boolean;
  visibility: 'public' | 'unlisted' | 'private' | null;
  expiresAt: string | null;
}

export interface SharedTripData {
  visibility: 'public' | 'unlisted' | 'private';
  expiresAt: string | null;
  trip: {
    title: string;
    destination: string;
    startDate: string;
    endDate: string;
    durationDays: number;
    travellers: TravellersInfo;
    totalBudget: number;
    currency: string;
    overview?: string;
    itinerary: ItineraryDay[];
    hotels: PlaceReference[];
    restaurants: PlaceReference[];
    attractions: PlaceReference[];
    generalTips: string[];
    budgetBreakdown?: BudgetBreakdown;
  };
}

export async function fetchShareStatus(tripId: string): Promise<ShareStatus> {
  const res = await apiRequest<ShareStatus>(`/trips/${tripId}/share`);
  return res.data;
}

export async function createShareLink(
  tripId: string,
  params: { visibility: 'public' | 'unlisted' | 'private'; expiresInDays: number | null },
): Promise<{ shareUrl: string; visibility: string; expiresAt: string | null }> {
  const res = await apiRequest<{ shareUrl: string; visibility: string; expiresAt: string | null }>(
    `/trips/${tripId}/share`,
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
  );
  return res.data;
}

export async function revokeShareLink(tripId: string): Promise<void> {
  await apiRequest(`/trips/${tripId}/share`, { method: 'DELETE' });
}

export async function fetchSharedTrip(token: string): Promise<SharedTripData> {
  const res = await apiRequest<SharedTripData>(`/shared/${encodeURIComponent(token)}`);
  return res.data;
}

export function getTripPdfDownloadUrl(tripId: string): string {
  const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
  return `${base}/trips/${tripId}/export/pdf`;
}
