import mongoose, { Schema, Document, Model } from 'mongoose';

export interface SubscriptionEventDocument extends Document {
  revenueCatEventId: string;
  appUserId?: string;
  payload: Record<string, unknown>;
  processedAt?: Date;
  createdAt: Date;
}

const subscriptionEventSchema = new Schema<SubscriptionEventDocument>(
  {
    revenueCatEventId: { type: String, required: true, unique: true },
    appUserId: { type: String },
    payload: { type: Schema.Types.Mixed, required: true },
    processedAt: { type: Date },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const SubscriptionEvent: Model<SubscriptionEventDocument> =
  mongoose.models.SubscriptionEvent ??
  mongoose.model<SubscriptionEventDocument>('SubscriptionEvent', subscriptionEventSchema);
