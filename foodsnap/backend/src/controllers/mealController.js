import { Meal } from '../models/Meal.js';
import { DailyNutrition } from '../models/DailyNutrition.js';
import { NutritionTarget } from '../models/NutritionTarget.js';
import { NutritionService } from '../services/NutritionService.js';

export async function buildCalorieAlert(userId, dailySummary) {
  const target = await NutritionTarget.findOne({ user: userId });
  const calorieTarget = target ? target.dailyCalories : 2000;
  const consumed = dailySummary?.consumedCalories || 0;
  const exceededBy = Math.max(0, consumed - calorieTarget);

  if (consumed > calorieTarget) {
    return {
      type: 'exceeded',
      title: 'Daily calorie limit exceeded',
      message: `Warning: your meals total ${consumed} kcal, which is ${exceededBy} kcal over your daily limit of ${calorieTarget} kcal.`,
      consumedCalories: consumed,
      calorieTarget,
      exceededBy,
    };
  }

  if (consumed === calorieTarget && consumed > 0) {
    return {
      type: 'target_reached',
      title: 'Daily calorie goal reached',
      message: `You have reached your daily calorie limit of ${calorieTarget} kcal.`,
      consumedCalories: consumed,
      calorieTarget,
      exceededBy: 0,
    };
  }

  return {
    type: 'below',
    title: 'Below calorie goal',
    message: `You have ${calorieTarget - consumed} kcal remaining of your ${calorieTarget} kcal daily limit.`,
    consumedCalories: consumed,
    calorieTarget,
    exceededBy: 0,
  };
}

// Helper to recalculate daily nutrition totals for a user on a given date based on actual saved Meal documents
export const syncDailyNutrition = async (userId, date) => {
  const userMeals = await Meal.find({ user: userId, date });

  let consumedCalories = 0;
  let consumedProtein = 0;
  let consumedCarbs = 0;
  let consumedFat = 0;
  let consumedFiber = 0;

  for (const m of userMeals) {
    consumedCalories += Number(m.totalCalories) || 0;
    consumedProtein += Number(m.totalProtein) || 0;
    consumedCarbs += Number(m.totalCarbs) || 0;
    consumedFat += Number(m.totalFat) || 0;
    consumedFiber += Number(m.totalFiber) || 0;
  }

  consumedCalories = Math.round(consumedCalories);
  consumedProtein = Math.round(consumedProtein * 10) / 10;
  consumedCarbs = Math.round(consumedCarbs * 10) / 10;
  consumedFat = Math.round(consumedFat * 10) / 10;
  consumedFiber = Math.round(consumedFiber * 10) / 10;

  return await DailyNutrition.findOneAndUpdate(
    { user: userId, date },
    {
      consumedCalories,
      consumedProtein,
      consumedCarbs,
      consumedFat,
      consumedFiber,
      mealsCount: userMeals.length,
      updatedAt: Date.now(),
    },
    { upsert: true, new: true }
  );
};

/**
 * @desc    Save a new meal
 * @route   POST /api/meals
 */
export const addMeal = async (req, res, next) => {
  try {
    const { name, mealType, items, imageUrl, annotatedImageUrl, date, isAiDetected } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'A meal must contain at least one food item with portion details.',
      });
    }

    const mealDate = date || new Date().toISOString().split('T')[0];
    const category = (mealType || 'Meal 1').trim();

    // Standardize each item to ensure valid portionGrams, calories, and macros
    const normalizedItems = items.map((item) => {
      const grams = Number(item.portionGrams) || 100;
      const itemName = (item.name || 'Food Item').trim();

      // If macros were provided manually, use them, otherwise calculate via NutritionService
      let p = Number(item.protein);
      let c = Number(item.carbs);
      let f = Number(item.fat);
      let fiber = Number(item.fiber);
      let cal = Number(item.calories);

      if (isNaN(cal) || cal <= 0) {
        const calculated = NutritionService.calculateItemNutrition(itemName, grams);
        p = calculated.protein;
        c = calculated.carbs;
        f = calculated.fat;
        fiber = calculated.fiber;
        cal = calculated.calories;
      }

      return {
        name: itemName,
        portionGrams: grams,
        calories: Math.round(cal),
        protein: Math.round((p || 0) * 10) / 10,
        carbs: Math.round((c || 0) * 10) / 10,
        fat: Math.round((f || 0) * 10) / 10,
        fiber: Math.round((fiber || 0) * 10) / 10,
        confidence: item.confidence,
        box: item.box,
      };
    });

    // Compute exact totals
    const totals = NutritionService.calculateMealTotals(normalizedItems);

    // Prevent duplicate rapid submissions (within last 3 seconds)
    const recentDuplicate = await Meal.findOne({
      user: req.user._id,
      date: mealDate,
      mealType: category,
      totalCalories: totals.totalCalories,
      timestamp: { $gt: new Date(Date.now() - 3000) },
    });

    if (recentDuplicate) {
      const dailySummary = await syncDailyNutrition(req.user._id, mealDate);
      const calorieAlert = await buildCalorieAlert(req.user._id, dailySummary);
      return res.status(200).json({
        success: true,
        message: 'Meal already saved (duplicate request prevented).',
        meal: recentDuplicate,
        dailySummary,
        calorieAlert,
      });
    }

    const meal = await Meal.create({
      user: req.user._id,
      name: name?.trim() || `${category} (${normalizedItems.map((i) => i.name).slice(0, 2).join(', ')})`,
      mealType: category,
      date: mealDate,
      items: normalizedItems,
      totalCalories: totals.totalCalories,
      totalProtein: totals.totalProtein,
      totalCarbs: totals.totalCarbs,
      totalFat: totals.totalFat,
      totalFiber: totals.totalFiber,
      totalMassGrams: totals.totalMassGrams,
      imageUrl,
      annotatedImageUrl,
      isAiDetected: !!isAiDetected,
    });

    // Synchronize daily nutrition summary
    const dailySummary = await syncDailyNutrition(req.user._id, mealDate);
    const calorieAlert = await buildCalorieAlert(req.user._id, dailySummary);

    res.status(201).json({
      success: true,
      message: calorieAlert.type === 'exceeded'
        ? calorieAlert.message
        : 'Meal saved successfully.',
      meal,
      dailySummary,
      calorieAlert,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing meal record
 * @route   PUT /api/meals/:id
 */
export const updateMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.id);

    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal record not found.',
      });
    }

    // Authorization check
    if (meal.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this meal record.',
      });
    }

    const { name, mealType, items, date } = req.body;
    const oldDate = meal.date;

    if (name) meal.name = name.trim();
    if (mealType) meal.mealType = mealType.trim();
    if (date) meal.date = date;

    if (items && Array.isArray(items) && items.length > 0) {
      const normalizedItems = items.map((item) => {
        const grams = Number(item.portionGrams) || 100;
        const itemName = (item.name || 'Food Item').trim();

        let p = Number(item.protein);
        let c = Number(item.carbs);
        let f = Number(item.fat);
        let fiber = Number(item.fiber);
        let cal = Number(item.calories);

        if (isNaN(cal) || cal <= 0) {
          const calculated = NutritionService.calculateItemNutrition(itemName, grams);
          p = calculated.protein;
          c = calculated.carbs;
          f = calculated.fat;
          fiber = calculated.fiber;
          cal = calculated.calories;
        }

        return {
          name: itemName,
          portionGrams: grams,
          calories: Math.round(cal),
          protein: Math.round((p || 0) * 10) / 10,
          carbs: Math.round((c || 0) * 10) / 10,
          fat: Math.round((f || 0) * 10) / 10,
          fiber: Math.round((fiber || 0) * 10) / 10,
        };
      });

      const totals = NutritionService.calculateMealTotals(normalizedItems);
      meal.items = normalizedItems;
      meal.totalCalories = totals.totalCalories;
      meal.totalProtein = totals.totalProtein;
      meal.totalCarbs = totals.totalCarbs;
      meal.totalFat = totals.totalFat;
      meal.totalFiber = totals.totalFiber;
      meal.totalMassGrams = totals.totalMassGrams;
    }

    await meal.save();

    // Recalculate daily totals for new date and old date if changed
    const dailySummary = await syncDailyNutrition(req.user._id, meal.date);
    if (oldDate && oldDate !== meal.date) {
      await syncDailyNutrition(req.user._id, oldDate);
    }
    const calorieAlert = await buildCalorieAlert(req.user._id, dailySummary);

    res.status(200).json({
      success: true,
      message: calorieAlert.type === 'exceeded'
        ? calorieAlert.message
        : 'Meal updated successfully.',
      meal,
      dailySummary,
      calorieAlert,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get meals for a specific date (defaults to today)
 * @route   GET /api/meals
 */
export const getMeals = async (req, res, next) => {
  try {
    const targetDate = req.query.date || new Date().toISOString().split('T')[0];

    const meals = await Meal.find({
      user: req.user._id,
      date: targetDate,
    }).sort({ timestamp: 1 });

    res.status(200).json({
      success: true,
      date: targetDate,
      count: meals.length,
      meals,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a meal
 * @route   DELETE /api/meals/:id
 */
export const deleteMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.id);

    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal record not found.',
      });
    }

    // Authorization check: User can only delete their own meals
    if (meal.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this meal record.',
      });
    }

    const mealDate = meal.date;
    await meal.deleteOne();

    // Recalculate daily totals
    const dailySummary = await syncDailyNutrition(req.user._id, mealDate);

    res.status(200).json({
      success: true,
      message: 'Meal deleted successfully.',
      dailySummary,
    });
  } catch (error) {
    next(error);
  }
};
