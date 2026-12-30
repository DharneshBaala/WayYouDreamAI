import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface IUserPreferences extends Document {
  userId: Types.ObjectId;
  preferredCurrency: string;
  preferredLanguage: string;
  travelPreferences: {
    travelStyles: string[];
    interests: string[];
    accommodationTypes: string[];
    dietaryPreferences: string[];
    transportationModes: string[];
  };
  theme: 'light' | 'dark' | 'system';
  createdAt: Date;
  updatedAt: Date;
}

const userPreferencesSchema = new Schema<IUserPreferences>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    preferredCurrency: { type: String, default: 'USD', uppercase: true, minlength: 3, maxlength: 3 },
    preferredLanguage: { type: String, default: 'en', maxlength: 10 },
    travelPreferences: {
      travelStyles: { type: [String], default: [] },
      interests: { type: [String], default: [] },
      accommodationTypes: { type: [String], default: [] },
      dietaryPreferences: { type: [String], default: ['no-preference'] },
      transportationModes: { type: [String], default: ['mixed'] },
    },
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
  },
  { timestamps: true },
);

export const UserPreferencesModel: Model<IUserPreferences> =
  (mongoose.models.UserPreferences as Model<IUserPreferences>) ||
  mongoose.model<IUserPreferences>('UserPreferences', userPreferencesSchema);
