import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface ISavedPlace extends Document {
  userId: Types.ObjectId;
  placeId: string;
  name: string;
  location: {
    formattedAddress?: string;
    country?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  category: 'destination' | 'attraction' | 'restaurant' | 'hotel';
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const savedPlaceSchema = new Schema<ISavedPlace>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    placeId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    location: {
      formattedAddress: { type: String, maxlength: 500 },
      country: { type: String, maxlength: 120 },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    category: {
      type: String,
      enum: ['destination', 'attraction', 'restaurant', 'hotel'],
      default: 'destination',
    },
    imageUrl: { type: String },
  },
  { timestamps: true },
);

savedPlaceSchema.index({ userId: 1, placeId: 1 }, { unique: true });

export const SavedPlaceModel: Model<ISavedPlace> =
  (mongoose.models.SavedPlace as Model<ISavedPlace>) ||
  mongoose.model<ISavedPlace>('SavedPlace', savedPlaceSchema);
