import mongoose from 'mongoose';

const mealItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  portionGrams: {
    type: Number,
    required: true,
    default: 100,
  },
  calories: {
    type: Number,
    required: true,
  },
  protein: {
    type: Number,
    default: 0,
  },
  carbs: {
    type: Number,
    default: 0,
  },
  fat: {
    type: Number,
    default: 0,
  },
  fiber: {
    type: Number,
    default: 0,
  },
  confidence: Number,
  box: [Number],
});

const mealSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: {
    type: String,
    default: 'Meal',
    trim: true,
  },
  mealType: {
    type: String,
    default: 'Meal 1',
    trim: true,
    index: true,
  },
  date: {
    type: String, // YYYY-MM-DD format for fast indexing
    required: true,
    index: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  items: [mealItemSchema],
  totalCalories: {
    type: Number,
    required: true,
  },
  totalProtein: {
    type: Number,
    default: 0,
  },
  totalCarbs: {
    type: Number,
    default: 0,
  },
  totalFat: {
    type: Number,
    default: 0,
  },
  totalFiber: {
    type: Number,
    default: 0,
  },
  totalMassGrams: {
    type: Number,
    default: 0,
  },
  imageUrl: String,
  annotatedImageUrl: String,
  isAiDetected: {
    type: Boolean,
    default: false,
  },
});

export const Meal = mongoose.models.Meal || mongoose.model('Meal', mealSchema);
