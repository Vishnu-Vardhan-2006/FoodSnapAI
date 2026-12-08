import mongoose from 'mongoose';

const nutritionTargetSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  dailyCalories: {
    type: Number,
    required: true,
  },
  proteinGrams: {
    type: Number,
    required: true,
  },
  carbsGrams: {
    type: Number,
    required: true,
  },
  fatGrams: {
    type: Number,
    required: true,
  },
  fiberGrams: {
    type: Number,
    default: 30,
  },
  waterLiters: {
    type: Number,
    default: 2.5,
  },
  targetSteps: {
    type: Number,
    default: 8000,
  },
  bmr: Number,
  tdee: Number,
  isEstimated: {
    type: Boolean,
    default: true,
  },
  calculatedAt: {
    type: Date,
    default: Date.now,
  },
});

export const NutritionTarget = mongoose.models.NutritionTarget || mongoose.model('NutritionTarget', nutritionTargetSchema);
