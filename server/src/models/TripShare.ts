import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface ITripShare extends Document {
  tripId: Types.ObjectId;
  tokenHash: string;
  visibility: 'public' | 'unlisted' | 'private';
  expiresAt?: Date;
  revokedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const tripShareSchema = new Schema<ITripShare>(
  {
    tripId: { type: Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
    // Store only SHA-256 hash of share token, never plaintext
    tokenHash: { type: String, required: true, unique: true, index: true },
    visibility: { type: String, enum: ['public', 'unlisted', 'private'], default: 'unlisted' },
    expiresAt: { type: Date },
    revokedAt: { type: Date },
  },
  { timestamps: true },
);

export const TripShareModel: Model<ITripShare> =
  (mongoose.models.TripShare as Model<ITripShare>) ||
  mongoose.model<ITripShare>('TripShare', tripShareSchema);
