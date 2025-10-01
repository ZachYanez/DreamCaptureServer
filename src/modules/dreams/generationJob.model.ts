import mongoose, { Schema, Document, Model } from 'mongoose';

export interface GenerationJobDocument extends Document {
  dreamId: mongoose.Types.ObjectId;
  nanoBananaJobId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const generationJobSchema = new Schema<GenerationJobDocument>(
  {
    dreamId: { type: Schema.Types.ObjectId, ref: 'Dream', required: true },
    nanoBananaJobId: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'failed'],
      default: 'pending',
    },
    error: { type: String },
  },
  { timestamps: true }
);

generationJobSchema.index({ dreamId: 1 });

type GenerationJobModel = Model<GenerationJobDocument>;

export const GenerationJob: GenerationJobModel =
  mongoose.models.GenerationJob ??
  mongoose.model<GenerationJobDocument>('GenerationJob', generationJobSchema);
