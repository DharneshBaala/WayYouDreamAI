import type { PlacesProvider } from './places.provider.js';
import { GooglePlacesProvider } from './googlePlaces.provider.js';

let cachedProvider: PlacesProvider | null = null;

export function getPlacesProvider(): PlacesProvider {
  if (!cachedProvider) {
    cachedProvider = new GooglePlacesProvider();
  }
  return cachedProvider;
}

export type { PlacesProvider, PlaceSearchParams } from './places.provider.js';
export { mapGooglePlaceToReference } from './googlePlaces.provider.js';
