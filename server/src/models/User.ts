import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { PLAN_TIERS, USER_ROLES, type PlanTier, type UserRole } from '@wayyoudream/shared';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  planTier: PlanTier;
  profile: {
    avatarUrl?: string;
    bio?: string;
    homeCity?: string;
    homeCountry?: string;
  };
  passwordResetTokenHash?: string;
  passwordResetExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: 'user' },
    planTier: { type: String, enum: PLAN_TIERS, default: 'free' },
    profile: {
      avatarUrl: { type: String },
      bio: { type: String, maxlength: 400 },
      homeCity: { type: String, maxlength: 120 },
      homeCountry: { type: String, maxlength: 120 },
    },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret.passwordHash;
        delete ret.passwordResetTokenHash;
        delete ret.passwordResetExpiresAt;
        return ret;
      },
    },
  },
);

export const UserModel: Model<IUser> =
  (mongoose.models.User as Model<IUser>) || mongoose.model<IUser>('User', userSchema);
