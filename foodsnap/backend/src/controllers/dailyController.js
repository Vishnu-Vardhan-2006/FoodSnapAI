import { DailyNutrition } from '../models/DailyNutrition.js';
import { NutritionTarget } from '../models/NutritionTarget.js';
import { Profile } from '../models/Profile.js';
import { Meal } from '../models/Meal.js';
import { syncDailyNutrition } from './mealController.js';

/**
 * @desc    Get complete daily nutrition summary and intelligent calorie alerts
 * @route   GET /api/daily
 */
export const getDailySummary = async (req, res, next) => {
  try {
    const targetDate = req.query.date || new Date().toISOString().split('T')[0];

    // Guarantee that DailyNutrition is synchronized with actual saved meals in MongoDB
    await syncDailyNutrition(req.user._id, targetDate);

    // Fetch user targets, profile, and daily records
    const target = await NutritionTarget.findOne({ user: req.user._id });
    const profile = await Profile.findOne({ user: req.user._id });
    let daily = await DailyNutrition.findOne({ user: req.user._id, date: targetDate });
    const meals = await Meal.find({ user: req.user._id, date: targetDate }).sort({ timestamp: 1 });

    if (!daily) {
      daily = {
        date: targetDate,
        consumedCalories: 0,
        consumedProtein: 0,
        consumedCarbs: 0,
        consumedFat: 0,
        consumedFiber: 0,
        waterMl: 0,
        mealsCount: 0,
      };
    }

    const calorieTarget = target ? target.dailyCalories : 2000;
    const proteinTarget = target ? target.proteinGrams : 120;
    const carbsTarget = target ? target.carbsGrams : 250;
    const fatTarget = target ? target.fatGrams : 65;
    const fiberTarget = target ? target.fiberGrams : 28;
    const waterTargetLiters = target ? target.waterLiters : 2.5;

    const consumed = daily.consumedCalories || 0;
    const remainingCalories = calorieTarget - consumed;
    const caloriePct = Math.round((consumed / (calorieTarget || 1)) * 100);

    // Intelligent Calorie Alert calculation
    let alertType = 'below'; // 'below' | 'exceeded' | 'target_reached'
    let alertTitle = '';
    let alertMessage = '';
    let exceededBy = 0;

    if (consumed > calorieTarget) {
      exceededBy = consumed - calorieTarget;
      alertType = 'exceeded';
      alertTitle = 'Calorie Goal Exceeded';
      alertMessage = `Your total calorie intake (${consumed} kcal) exceeds your daily calorie goal of ${calorieTarget} kcal by ${exceededBy} kcal.`;
    } else if (consumed === calorieTarget && consumed > 0) {
      alertType = 'target_reached';
      alertTitle = 'Calorie Goal Reached';
      alertMessage = `You have reached your daily calorie goal of ${calorieTarget} kcal!`;
    } else {
      alertType = 'below';
      alertTitle = 'Below Calorie Goal';
      alertMessage = `Your total calorie intake (${consumed} kcal) is below your daily calorie goal of ${calorieTarget} kcal. You have ${remainingCalories} kcal remaining.`;
    }

    // Goal-specific feedback
    const userGoal = profile ? profile.goal : 'maintain_weight';
    let feedback = '';
    if (consumed === 0) {
      feedback = 'Ready to fuel your day! Scan or log your first meal to begin tracking.';
    } else if (alertType === 'below') {
      if (userGoal === 'lose_weight') {
        feedback = `You are approximately ${remainingCalories} kcal under your daily target. Excellent pacing for your weight loss deficit!`;
      } else if (userGoal === 'gain_weight') {
        feedback = `You have approximately ${remainingCalories} kcal left to reach today's muscle-building surplus. Consider a protein-rich snack.`;
      } else {
        feedback = `You are approximately ${remainingCalories} kcal under your daily maintenance target. Steady energy throughout the day!`;
      }
    } else if (alertType === 'target_reached') {
      feedback = `Spot on! You are right around your target calories today. Outstanding macro consistency.`;
    } else {
      feedback = `You are approximately ${exceededBy} kcal above today's target. Balanced nutrition across the week is key.`;
    }

    res.status(200).json({
      success: true,
      date: targetDate,
      hasTarget: !!target,
      summary: {
        consumedCalories: consumed,
        calorieTarget,
        remainingCalories: remainingCalories > 0 ? remainingCalories : 0,
        exceededBy,
        caloriePct,
        consumedProtein: daily.consumedProtein,
        proteinTarget,
        proteinPct: Math.min(100, Math.round((daily.consumedProtein / (proteinTarget || 1)) * 100)),
        consumedCarbs: daily.consumedCarbs,
        carbsTarget,
        carbsPct: Math.min(100, Math.round((daily.consumedCarbs / (carbsTarget || 1)) * 100)),
        consumedFat: daily.consumedFat,
        fatTarget,
        fatPct: Math.min(100, Math.round((daily.consumedFat / (fatTarget || 1)) * 100)),
        consumedFiber: daily.consumedFiber,
        fiberTarget,
        waterMl: daily.waterMl || 0,
        waterTargetMl: Math.round(waterTargetLiters * 1000),
        waterPct: Math.min(100, Math.round(((daily.waterMl || 0) / (waterTargetLiters * 1000)) * 100)),
        mealsCount: meals.length,
      },
      alert: {
        type: alertType,
        title: alertTitle,
        message: alertMessage,
        remainingCalories: remainingCalories > 0 ? remainingCalories : 0,
        exceededBy,
        isApproximate: true,
        disclaimer: 'Calorie and nutritional values are scientific approximations to guide your healthy lifestyle.',
      },
      feedback,
      recentMeals: meals,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log water intake (+250ml, +500ml, etc.)
 * @route   POST /api/daily/water
 */
export const logWater = async (req, res, next) => {
  try {
    const { amountMl, date } = req.body;
    const targetDate = date || new Date().toISOString().split('T')[0];
    const addMl = Number(amountMl) || 250;

    let daily = await DailyNutrition.findOne({ user: req.user._id, date: targetDate });

    if (daily) {
      daily.waterMl = Math.max(0, (daily.waterMl || 0) + addMl);
      daily.updatedAt = Date.now();
      await daily.save();
    } else {
      daily = await DailyNutrition.create({
        user: req.user._id,
        date: targetDate,
        waterMl: Math.max(0, addMl),
      });
    }

    res.status(200).json({
      success: true,
      message: `Added ${addMl} ml of water.`,
      waterMl: daily.waterMl,
    });
  } catch (error) {
    next(error);
  }
};
