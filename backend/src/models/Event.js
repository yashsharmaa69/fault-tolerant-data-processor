import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    eventHash: { type: String, unique: true, sparse: true },
    clientId: { type: String, trim: true, index: true },
    metric: { type: String, trim: true },
    amount: Number,
    timestamp: { type: Date, index: true },
    rawData: { type: mongoose.Schema.Types.Mixed, required: true },
    status: { type: String, enum: ['processed', 'failed', 'rejected'], required: true, index: true },
    error: String
  },
  { timestamps: true, versionKey: false }
);

eventSchema.index({ status: 1, clientId: 1, timestamp: 1 });

export const Event = mongoose.model('Event', eventSchema);
