import mongoose, { Schema, Document, Model } from 'mongoose';

export interface DreamImage {
  _id: mongoose.Types.ObjectId;
  storagePath: string;
  url: string;
  isFavorite: boolean;
  createdAt: Date;
}

export interface DreamDocument extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  styles: string[];
  promptVersion: number;
  status: 'pending' | 'generating' | 'completed' | 'failed';
  dreamDate: Date;
  images: DreamImage[];
  generationLog: Array<{ status: string; detail: string; at: Date }>;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const dreamImageSchema = new Schema<DreamImage>(
  {
    storagePath: { type: String, required: true },
    url: { type: String, required: true },
    isFavorite: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

dreamImageSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const dreamSchema = new Schema<DreamDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    styles: { type: [String], default: [] },
    promptVersion: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ['pending', 'generating', 'completed', 'failed'],
      default: 'pending',
    },
    dreamDate: { type: Date, required: true },
    images: { type: [dreamImageSchema], default: [] },
    generationLog: {
      type: [
        {
          status: { type: String },
          detail: { type: String },
          at: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

dreamSchema.index({ userId: 1, dreamDate: -1 });
dreamSchema.index({ userId: 1, createdAt: -1 });

dreamSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Dream: Model<DreamDocument> =
  mongoose.models.Dream ?? mongoose.model<DreamDocument>('Dream', dreamSchema);
