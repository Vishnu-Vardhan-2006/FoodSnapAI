import mongoose from 'mongoose';

const dailyNutritionSchema = new mongoose.Schema({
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
  consumedCalories: {
    type: Number,
    default: 0,
  },
  consumedProtein: {
    type: Number,
    default: 0,
  },
  consumedCarbs: {
    type: Number,
    default: 0,
  },
  consumedFat: {
    type: Number,
    default: 0,
  },
  consumedFiber: {
    type: Number,
    default: 0,
  },
  waterMl: {
    type: Number,
    default: 0,
  },
  mealsCount: {
    type: Number,
    default: 0,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

dailyNutritionSchema.index({ user: 1, date: 1 }, { unique: true });

export const DailyNutrition = mongoose.models.DailyNutrition || mongoose.model('DailyNutrition', dailyNutritionSchema);
