import mongoose, { Schema, Document, Model } from 'mongoose';

export interface RefreshTokenDocument extends Document {
  tokenId: string;
  tokenHash: string;
  userId: mongoose.Types.ObjectId;
  expiresAt: Date;
  revokedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const refreshTokenSchema = new Schema<RefreshTokenDocument>(
  {
    tokenId: { type: String, required: true, index: true, unique: true },
    tokenHash: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date },
  },
  { timestamps: true }
);

refreshTokenSchema.index({ userId: 1, expiresAt: -1 });

export const RefreshToken: Model<RefreshTokenDocument> =
  mongoose.models.RefreshToken ??
  mongoose.model<RefreshTokenDocument>('RefreshToken', refreshTokenSchema);
