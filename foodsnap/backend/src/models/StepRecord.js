import mongoose from 'mongoose';

const stepRecordSchema = new mongoose.Schema({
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
  steps: {
    type: Number,
    default: 0,
    min: [0, 'Steps cannot be negative'],
  },
  targetSteps: {
    type: Number,
    default: 8000,
  },
  source: {
    type: String,
    enum: ['manual', 'google_fit', 'apple_health', 'mock_tracker'],
    default: 'manual',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

stepRecordSchema.index({ user: 1, date: 1 }, { unique: true });

export const StepRecord = mongoose.models.StepRecord || mongoose.model('StepRecord', stepRecordSchema);
