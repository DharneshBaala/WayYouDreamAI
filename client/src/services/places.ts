import type { ItineraryDay, PlaceReference } from '@wayyoudream/shared';
import { apiRequest } from '@/services/api';

export interface SavedPlaceRecord {
  _id: string;
  placeId: string;
  name: string;
  category: 'destination' | 'attraction' | 'restaurant' | 'hotel';
  location?: {
    formattedAddress?: string;
    country?: string;
  };
  imageUrl?: string;
}

export async function fetchPlacesStatus(): Promise<{ provider: string; configured: boolean }> {
  const res = await apiRequest<{ provider: string; configured: boolean }>('/places/status');
  return res.data;
}

export async function searchLivePlaces(params: {
  query: string;
  type?: 'destination' | 'attraction' | 'restaurant' | 'hotel';
}): Promise<PlaceReference[]> {
  const qs = new URLSearchParams({ query: params.query });
  if (params.type) qs.set('type', params.type);
  const res = await apiRequest<{ places: PlaceReference[] }>(`/places/search?${qs.toString()}`);
  return res.data.places;
}

export async function verifyTripPlaces(tripId: string): Promise<{
  hotels: PlaceReference[];
  restaurants: PlaceReference[];
  attractions: PlaceReference[];
  itinerary: ItineraryDay[];
  matchedActivities: number;
  message?: string;
}> {
  const res = await apiRequest<{
    hotels: PlaceReference[];
    restaurants: PlaceReference[];
    attractions: PlaceReference[];
    itinerary: ItineraryDay[];
    matchedActivities: number;
  }>(`/places/verify-trip/${tripId}`, {
    method: 'POST',
  });
  return { ...res.data, message: res.message };
}

export async function fetchSavedPlaces(): Promise<SavedPlaceRecord[]> {
  const res = await apiRequest<{ savedPlaces: SavedPlaceRecord[] }>('/places/saved');
  return res.data.savedPlaces;
}

export async function addSavedPlace(input: {
  placeId: string;
  name: string;
  category: 'destination' | 'attraction' | 'restaurant' | 'hotel';
  location?: { formattedAddress?: string; country?: string };
  imageUrl?: string;
}): Promise<void> {
  await apiRequest('/places/saved', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function removeSavedPlace(placeId: string): Promise<void> {
  await apiRequest(`/places/saved/${encodeURIComponent(placeId)}`, {
    method: 'DELETE',
  });
}
