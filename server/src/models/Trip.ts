import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';
import {
  TRIP_STATUSES,
  type BudgetBreakdown,
  type ItineraryDay,
  type PlaceReference,
  type TripPreferences,
  type TripStatus,
} from '@wayyoudream/shared';

export interface ITrip extends Document {
  ownerId?: Types.ObjectId;
  guestSessionId?: Types.ObjectId;
  title: string;
  destination: string;
  startingLocation?: string;
  travelDates: {
    startDate: string;
    endDate: string;
  };
  travellers: {
    adults: number;
    children: number;
  };
  budget: number;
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
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const tripSchema = new Schema<ITrip>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    guestSessionId: { type: Schema.Types.ObjectId, ref: 'GuestSession', index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    destination: { type: String, required: true, trim: true, maxlength: 160 },
    startingLocation: { type: String, trim: true, maxlength: 160 },
    travelDates: {
      startDate: { type: String, required: true },
      endDate: { type: String, required: true },
    },
    travellers: {
      adults: { type: Number, required: true, min: 1 },
      children: { type: Number, default: 0, min: 0 },
    },
    budget: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, uppercase: true, minlength: 3, maxlength: 3 },
    preferences: { type: Schema.Types.Mixed, required: true },
    overview: { type: String, maxlength: 2000 },
    itinerary: { type: Schema.Types.Mixed, default: [] },
    attractions: { type: Schema.Types.Mixed, default: [] },
    restaurants: { type: Schema.Types.Mixed, default: [] },
    hotels: { type: Schema.Types.Mixed, default: [] },
    generalTips: { type: [String], default: [] },
    budgetBreakdown: { type: Schema.Types.Mixed },
    coverImageUrl: { type: String },
    status: { type: String, enum: TRIP_STATUSES, default: 'draft', index: true },
    // Set only on guest trips so MongoDB TTL cleans them up automatically
    expiresAt: { type: Date, index: { expires: 0 } },
  },
  { timestamps: true },
);

tripSchema.index({ ownerId: 1, updatedAt: -1 });
tripSchema.index({ guestSessionId: 1, updatedAt: -1 });
tripSchema.index({ title: 'text', destination: 'text' });

export const TripModel: Model<ITrip> =
  (mongoose.models.Trip as Model<ITrip>) || mongoose.model<ITrip>('Trip', tripSchema);
