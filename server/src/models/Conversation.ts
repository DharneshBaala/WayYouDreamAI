import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';
import type { ConversationMessage } from '@wayyoudream/shared';

export interface IConversation extends Document {
  userId?: Types.ObjectId;
  guestSessionId?: Types.ObjectId;
  tripId?: Types.ObjectId;
  messages: ConversationMessage[];
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    guestSessionId: { type: Schema.Types.ObjectId, ref: 'GuestSession', index: true },
    tripId: { type: Schema.Types.ObjectId, ref: 'Trip', index: true },
    messages: { type: Schema.Types.Mixed, default: [] },
    expiresAt: { type: Date, index: { expires: 0 } },
  },
  { timestamps: true },
);

conversationSchema.index({ userId: 1, tripId: 1 });

export const ConversationModel: Model<IConversation> =
  (mongoose.models.Conversation as Model<IConversation>) ||
  mongoose.model<IConversation>('Conversation', conversationSchema);
