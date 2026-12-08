import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [12, 'Age must be at least 12'],
    max: [120, 'Age cannot exceed 120'],
  },
  gender: {
    type: String,
    required: [true, 'Gender is required'],
    enum: ['male', 'female', 'other'],
  },
  heightCm: {
    type: Number,
    required: [true, 'Height in cm is required'],
    min: [50, 'Height must be at least 50 cm'],
    max: [280, 'Height cannot exceed 280 cm'],
  },
  weightKg: {
    type: Number,
    required: [true, 'Weight in kg is required'],
    min: [25, 'Weight must be at least 25 kg'],
    max: [350, 'Weight cannot exceed 350 kg'],
  },
  activityLevel: {
    type: String,
    required: [true, 'Activity level is required'],
    enum: ['sedentary', 'light', 'moderate', 'very_active'],
    default: 'moderate',
  },
  goal: {
    type: String,
    required: [true, 'Dietary goal is required'],
    enum: ['lose_weight', 'maintain_weight', 'gain_weight'],
    default: 'maintain_weight',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export const Profile = mongoose.models.Profile || mongoose.model('Profile', profileSchema);
