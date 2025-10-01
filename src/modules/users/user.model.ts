import mongoose, { Schema, Document, Model } from 'mongoose';

export interface UserDocument extends Document {
  email: string;
  passwordHash: string;
  displayName?: string;
  onboardingCompleted: boolean;
  stylePresetPreferences: string[];
  subscriptionStatus: 'active' | 'inactive' | 'grace' | 'canceled';
  subscriptionExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String },
    onboardingCompleted: { type: Boolean, default: false },
    stylePresetPreferences: { type: [String], default: [] },
    subscriptionStatus: {
      type: String,
      enum: ['active', 'inactive', 'grace', 'canceled'],
      default: 'inactive',
    },
    subscriptionExpiresAt: { type: Date },
  },
  { timestamps: true }
);

export const User: Model<UserDocument> =
  mongoose.models.User ?? mongoose.model<UserDocument>('User', userSchema);
