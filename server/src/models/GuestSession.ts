import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IGuestSession extends Document {
  sessionTokenHash: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const guestSessionSchema = new Schema<IGuestSession>(
  {
    sessionTokenHash: { type: String, required: true, unique: true, index: true },
    // Automatic TTL deletion after expiry
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

export const GuestSessionModel: Model<IGuestSession> =
  (mongoose.models.GuestSession as Model<IGuestSession>) ||
  mongoose.model<IGuestSession>('GuestSession', guestSessionSchema);
