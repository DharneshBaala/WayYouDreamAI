import type { PlaceReference } from '@wayyoudream/shared';

export interface PlaceSearchParams {
  query: string;
  type?: 'destination' | 'attraction' | 'restaurant' | 'hotel';
  lat?: number;
  lng?: number;
  radiusMeters?: number;
}

/**
 * Provider-agnostic Places service contract.
 * Phase 7 implements Google Places verification so AI suggestions are grounded
 * in real-world businesses, coordinates, and opening hours.
 */
export interface PlacesProvider {
  readonly name: string;
  isConfigured(): boolean;
  searchPlaces(params: PlaceSearchParams): Promise<PlaceReference[]>;
  getPlaceDetails(placeId: string): Promise<PlaceReference | null>;
}
