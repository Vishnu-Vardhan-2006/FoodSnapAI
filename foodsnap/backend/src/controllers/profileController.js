import { Profile } from '../models/Profile.js';
import { NutritionTarget } from '../models/NutritionTarget.js';
import { User } from '../models/User.js';
import { BmrTdeeCalculator } from '../services/BmrTdeeCalculator.js';

/**
 * @desc    Get user profile and personalized nutrition targets
 * @route   GET /api/profile
 */
export const getProfile = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    const target = await NutritionTarget.findOne({ user: req.user._id });

    res.status(200).json({
      success: true,
      hasProfile: !!profile,
      profile: profile || null,
      nutritionTarget: target || null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create or update user profile and calculate personalized nutrition plan
 * @route   PUT /api/profile
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { age, gender, heightCm, weightKg, activityLevel, goal } = req.body;

    if (!age || !gender || !heightCm || !weightKg) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required profile fields: age, gender, height, and weight.',
      });
    }

    // 1. Calculate Mifflin-St Jeor BMR/TDEE and macro plan
    const calculatedPlan = BmrTdeeCalculator.calculateTargets({
      age: Number(age),
      gender,
      heightCm: Number(heightCm),
      weightKg: Number(weightKg),
      activityLevel: activityLevel || 'moderate',
      goal: goal || 'maintain_weight',
    });

    // 2. Save or update Profile
    let profile = await Profile.findOne({ user: req.user._id });
    if (profile) {
      profile.age = Number(age);
      profile.gender = gender;
      profile.heightCm = Number(heightCm);
      profile.weightKg = Number(weightKg);
      profile.activityLevel = activityLevel || profile.activityLevel;
      profile.goal = goal || profile.goal;
      profile.updatedAt = Date.now();
      await profile.save();
    } else {
      profile = await Profile.create({
        user: req.user._id,
        age: Number(age),
        gender,
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        activityLevel: activityLevel || 'moderate',
        goal: goal || 'maintain_weight',
      });
    }

    // 3. Save or update NutritionTarget
    let nutritionTarget = await NutritionTarget.findOne({ user: req.user._id });
    if (nutritionTarget) {
      Object.assign(nutritionTarget, calculatedPlan);
      nutritionTarget.calculatedAt = Date.now();
      await nutritionTarget.save();
    } else {
      nutritionTarget = await NutritionTarget.create({
        user: req.user._id,
        ...calculatedPlan,
      });
    }

    // 4. Mark user as profile completed
    await User.findByIdAndUpdate(req.user._id, { hasCompletedProfile: true });

    res.status(200).json({
      success: true,
      message: 'Profile updated and personalized nutrition plan calculated successfully.',
      profile,
      nutritionTarget,
    });
  } catch (error) {
    next(error);
  }
};
