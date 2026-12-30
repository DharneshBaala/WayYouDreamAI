export const TRAVEL_STYLES = [
  'adventure',
  'relaxation',
  'luxury',
  'budget',
  'cultural',
  'romantic',
  'family-friendly',
  'backpacking',
  'business',
  'nature',
  'food-exploration',
] as const;

export type TravelStyle = (typeof TRAVEL_STYLES)[number];

export const INTERESTS = [
  'historical-places',
  'beaches',
  'mountains',
  'shopping',
  'museums',
  'nightlife',
  'local-food',
  'photography',
  'wildlife',
  'religious-cultural',
  'theme-parks',
] as const;

export type Interest = (typeof INTERESTS)[number];

export const ACCOMMODATION_TYPES = [
  'hotel',
  'resort',
  'hostel',
  'apartment',
  'homestay',
  'luxury-stay',
  'budget-stay',
] as const;

export type AccommodationType = (typeof ACCOMMODATION_TYPES)[number];

export const DIETARY_PREFERENCES = [
  'no-preference',
  'vegetarian',
  'vegan',
  'non-vegetarian',
  'halal',
  'kosher',
  'gluten-free',
  'dairy-free',
] as const;

export type DietaryPreference = (typeof DIETARY_PREFERENCES)[number];

export const TRANSPORTATION_MODES = [
  'walking',
  'public-transit',
  'taxi-rideshare',
  'rental-car',
  'train',
  'mixed',
] as const;

export type TransportationMode = (typeof TRANSPORTATION_MODES)[number];

export const BUDGET_CATEGORIES = [
  'accommodation',
  'food',
  'transportation',
  'attractions',
  'activities',
  'shopping',
  'miscellaneous',
] as const;

export type BudgetCategory = (typeof BUDGET_CATEGORIES)[number];

export const DATA_SOURCES = [
  'ai_suggestion',
  'provider_verified',
  'user_added',
] as const;

export type DataSource = (typeof DATA_SOURCES)[number];

export const PRICE_CONFIDENCE = [
  'estimated',
  'provider_estimate',
  'live_verified',
  'unavailable',
] as const;

export type PriceConfidence = (typeof PRICE_CONFIDENCE)[number];

export const TRIP_STATUSES = [
  'draft',
  'planned',
  'upcoming',
  'ongoing',
  'completed',
  'archived',
] as const;

export type TripStatus = (typeof TRIP_STATUSES)[number];

export const USER_ROLES = ['user', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];
export const PLAN_TIERS = ['free', 'pro', 'enterprise'] as const;
export type PlanTier = (typeof PLAN_TIERS)[number];
