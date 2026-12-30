import https from 'node:https';
import type { PlaceReference } from '@wayyoudream/shared';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { logger } from '../../utils/logger.js';
import type { PlaceSearchParams, PlacesProvider } from './places.provider.js';

const REQUEST_TIMEOUT_MS = 10_000;

interface GooglePlacePayload {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
  rating?: number;
  userRatingCount?: number;
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  websiteUri?: string;
  internationalPhoneNumber?: string;
  photos?: Array<{ name?: string }>;
  addressComponents?: Array<{
    longText?: string;
    types?: string[];
  }>;
}

const SEARCH_FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.rating',
  'places.userRatingCount',
  'places.regularOpeningHours.weekdayDescriptions',
  'places.websiteUri',
  'places.internationalPhoneNumber',
  'places.photos.name',
  'places.addressComponents',
].join(',');

const DETAILS_FIELD_MASK = [
  'id',
  'displayName',
  'formattedAddress',
  'location',
  'rating',
  'userRatingCount',
  'regularOpeningHours.weekdayDescriptions',
  'websiteUri',
  'internationalPhoneNumber',
  'photos.name',
  'addressComponents',
].join(',');

/**
 * Performs an HTTPS request to Google Places forcing IPv4 ONLY for this host
 * (without mutating global DNS order, so NAT64/IPv6 MongoDB Atlas stays connected).
 */
function placesHttpsRequest(params: {
  path: string;
  method: 'GET' | 'POST';
  headers: Record<string, string>;
  body?: string;
}): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: 'places.googleapis.com',
        port: 443,
        path: params.path,
        method: params.method,
        headers: params.headers,
        family: 4,
        timeout: REQUEST_TIMEOUT_MS,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 500,
            text: Buffer.concat(chunks).toString('utf8'),
          });
        });
      },
    );

    req.on('timeout', () => {
      req.destroy(new Error('PLACES_TIMEOUT'));
    });

    req.on('error', reject);

    if (params.body) {
      req.write(params.body);
    }
    req.end();
  });
}

function mapIncludedType(type?: PlaceSearchParams['type']): string | undefined {
  switch (type) {
    case 'restaurant':
      return 'restaurant';
    case 'hotel':
      return 'lodging';
    case 'attraction':
      return 'tourist_attraction';
    default:
      return undefined;
  }
}

export function mapGooglePlaceToReference(raw: GooglePlacePayload): PlaceReference {
  const countryComp = raw.addressComponents?.find((c) => c.types?.includes('country'));
  const hasCoords =
    typeof raw.location?.latitude === 'number' && typeof raw.location?.longitude === 'number';

  return {
    providerPlaceId: raw.id,
    name: raw.displayName?.text?.trim() || 'Unnamed Place',
    formattedAddress: raw.formattedAddress,
    country: countryComp?.longText,
    coordinates: hasCoords
      ? { lat: raw.location!.latitude!, lng: raw.location!.longitude! }
      : undefined,
    rating: typeof raw.rating === 'number' ? raw.rating : undefined,
    userRatingsTotal:
      typeof raw.userRatingCount === 'number' ? raw.userRatingCount : undefined,
    openingHoursText: raw.regularOpeningHours?.weekdayDescriptions,
    website: raw.websiteUri,
    phoneNumber: raw.internationalPhoneNumber,
    photoRef: raw.photos?.[0]?.name,
    source: 'provider_verified',
    verifiedAt: new Date().toISOString(),
  };
}

export class GooglePlacesProvider implements PlacesProvider {
  public readonly name = 'google-places-v1';

  public isConfigured(): boolean {
    return Boolean(env.GOOGLE_MAPS_API_KEY);
  }

  private assertConfigured(): string {
    if (!env.GOOGLE_MAPS_API_KEY) {
      throw new ApiError(
        503,
        'PLACES_NOT_CONFIGURED',
        'Google Places API is not configured yet. Add GOOGLE_MAPS_API_KEY in server/.env to enable live place verification.',
      );
    }
    return env.GOOGLE_MAPS_API_KEY;
  }

  public async searchPlaces(params: PlaceSearchParams): Promise<PlaceReference[]> {
    const apiKey = this.assertConfigured();
    const includedType = mapIncludedType(params.type);
    const bodyObj: Record<string, unknown> = {
      textQuery: params.query,
      maxResultCount: 10,
      ...(includedType ? { includedType } : {}),
    };

    if (typeof params.lat === 'number' && typeof params.lng === 'number') {
      bodyObj.locationBias = {
        circle: {
          center: { latitude: params.lat, longitude: params.lng },
          radius: params.radiusMeters ?? 15000,
        },
      };
    }

    const body = JSON.stringify(bodyObj);

    try {
      const response = await placesHttpsRequest({
        path: '/v1/places:searchText',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': String(Buffer.byteLength(body)),
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': SEARCH_FIELD_MASK,
        },
        body,
      });

      if (response.status < 200 || response.status >= 300) {
        logger.warn('Google Places searchText error', {
          status: response.status,
          body: response.text.slice(0, 300),
        });
        throw new ApiError(
          502,
          'PLACES_PROVIDER_ERROR',
          'Unable to fetch verified place listings right now.',
        );
      }

      const data = JSON.parse(response.text) as { places?: GooglePlacePayload[] };
      return (data.places ?? []).map(mapGooglePlaceToReference);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(
        504,
        'PLACES_TIMEOUT',
        'Location provider request timed out. Please try again.',
      );
    }
  }

  public async getPlaceDetails(placeId: string): Promise<PlaceReference | null> {
    const apiKey = this.assertConfigured();

    try {
      const response = await placesHttpsRequest({
        path: `/v1/places/${encodeURIComponent(placeId)}`,
        method: 'GET',
        headers: {
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': DETAILS_FIELD_MASK,
        },
      });

      if (response.status === 404) return null;
      if (response.status < 200 || response.status >= 300) {
        throw new ApiError(
          502,
          'PLACES_PROVIDER_ERROR',
          'Unable to fetch verified place details right now.',
        );
      }

      const data = JSON.parse(response.text) as GooglePlacePayload;
      return mapGooglePlaceToReference(data);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(504, 'PLACES_TIMEOUT', 'Place details request timed out.');
    }
  }
}
