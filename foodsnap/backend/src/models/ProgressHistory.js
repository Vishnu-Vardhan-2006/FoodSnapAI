import mongoose from 'mongoose';

const progressHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  date: {
    type: String, // YYYY-MM-DD
    required: true,
    index: true,
  },
  weightKg: Number,
  caloriesConsumed: Number,
  calorieTarget: Number,
  steps: Number,
  waterMl: Number,
  notes: String,
  recordedAt: {
    type: Date,
    default: Date.now,
  },
});

progressHistorySchema.index({ user: 1, date: 1 }, { unique: true });

export const ProgressHistory = mongoose.models.ProgressHistory || mongoose.model('ProgressHistory', progressHistorySchema);
