import type {
  AccommodationType,
  BudgetCategory,
  DataSource,
  DietaryPreference,
  Interest,
  TransportationMode,
  TravelStyle,
  TripStatus,
} from '../constants/travel.js';
import type { EstimatedCost, PlaceReference } from './place.js';

export interface TravellersInfo {
  adults: number;
  children: number;
}

export interface TripPreferences {
  travelStyles: TravelStyle[];
  interests: Interest[];
  accommodationTypes: AccommodationType[];
  dietaryPreferences: DietaryPreference[];
  transportationModes: TransportationMode[];
  activityPreferences?: string[];
  additionalRequirements?: string;
}

export interface ItineraryActivity {
  id: string;
  slot: 'morning' | 'afternoon' | 'evening' | 'night';
  title: string;
  description: string;
  category: string;
  suggestedStartTime?: string;
  durationMinutes: number;
  estimatedCost?: EstimatedCost;
  travelTimeFromPrevMinutes?: number;
  place?: PlaceReference;
  imageUrl?: string;
  notes?: string;
  source: DataSource;
}

export interface ItineraryDay {
  dayNumber: number;
  date?: string;
  title: string;
  summary: string;
  activities: ItineraryActivity[];
  tips: string[];
}

export interface CategoryBudgetTotal {
  category: BudgetCategory;
  amount: number;
}

export interface BudgetBreakdown {
  currency: string;
  totalBudget: number;
  estimatedTotal: number;
  perPerson: number;
  dailyAverage: number;
  remaining: number;
  isOverBudget: boolean;
  isEstimate: boolean;
  categories: CategoryBudgetTotal[];
}

export interface TripSummaryDTO {
  id: string;
  title: string;
  destination: string;
  startingLocation?: string;
  startDate: string;
  endDate: string;
  travellers: TravellersInfo;
  totalBudget: number;
  currency: string;
  status: TripStatus;
  coverImageUrl?: string;
  daysCount: number;
  updatedAt: string;
}

export interface TripDetailDTO {
  id: string;
  title: string;
  destination: string;
  startingLocation?: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  travellers: TravellersInfo;
  totalBudget: number;
  currency: string;
  preferences: TripPreferences;
  overview?: string;
  itinerary: ItineraryDay[];
  attractions: PlaceReference[];
  restaurants: PlaceReference[];
  hotels: PlaceReference[];
  generalTips: string[];
  budgetBreakdown?: BudgetBreakdown;
  coverImageUrl?: string;
  status: TripStatus;
  isGuest: boolean;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}
