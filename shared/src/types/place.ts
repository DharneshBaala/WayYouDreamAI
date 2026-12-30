import type { DataSource, PriceConfidence } from '../constants/travel.js';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface PlaceReference {
  providerPlaceId?: string;
  name: string;
  formattedAddress?: string;
  country?: string;
  timezone?: string;
  coordinates?: GeoPoint;
  rating?: number;
  userRatingsTotal?: number;
  openingHoursText?: string[];
  website?: string;
  phoneNumber?: string;
  photoRef?: string;
  source: DataSource;
  verifiedAt?: string;
}

export interface EstimatedCost {
  amount: number;
  currency: string;
  confidence: PriceConfidence;
  notes?: string;
}
