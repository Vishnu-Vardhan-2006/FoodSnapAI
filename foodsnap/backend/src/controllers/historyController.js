import { DailyNutrition } from '../models/DailyNutrition.js';
import { Meal } from '../models/Meal.js';
import { StepRecord } from '../models/StepRecord.js';
import { NutritionTarget } from '../models/NutritionTarget.js';

/**
 * @desc    Get detailed history filtered by timeframe (daily, weekly, monthly)
 * @route   GET /api/history
 */
export const getHistory = async (req, res, next) => {
  try {
    const timeframe = req.query.timeframe || 'weekly'; // 'weekly' (7 days) | 'monthly' (30 days) | 'daily'
    const target = await NutritionTarget.findOne({ user: req.user._id });
    const targetCalories = target?.dailyCalories || 2000;

    let numDays = 7;
    if (timeframe === 'monthly') numDays = 30;
    if (timeframe === 'daily') numDays = 1;

    const days = [];
    const now = new Date();
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }

    const [dailyRecords, meals, stepRecords] = await Promise.all([
      DailyNutrition.find({ user: req.user._id, date: { $in: days } }),
      Meal.find({ user: req.user._id, date: { $in: days } }).sort({ timestamp: -1 }),
      StepRecord.find({ user: req.user._id, date: { $in: days } }),
    ]);

    const dailyMap = {};
    dailyRecords.forEach((r) => (dailyMap[r.date] = r));

    const stepMap = {};
    stepRecords.forEach((r) => (stepMap[r.date] = r.steps));

    const mealGroupMap = {};
    meals.forEach((m) => {
      if (!mealGroupMap[m.date]) mealGroupMap[m.date] = [];
      mealGroupMap[m.date].push(m);
    });

    const timeline = days.map((dateStr) => {
      const dRecord = dailyMap[dateStr];
      const dObj = new Date(dateStr + 'T00:00:00');
      const dayName = dObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

      return {
        date: dateStr,
        dayName,
        calories: dRecord?.consumedCalories || 0,
        targetCalories,
        protein: dRecord?.consumedProtein || 0,
        carbs: dRecord?.consumedCarbs || 0,
        fat: dRecord?.consumedFat || 0,
        waterMl: dRecord?.waterMl || 0,
        steps: stepMap[dateStr] || 0,
        meals: mealGroupMap[dateStr] || [],
      };
    });

    const activeDays = timeline.filter((d) => d.calories > 0);
    const avgCalories = activeDays.length > 0
      ? Math.round(activeDays.reduce((acc, d) => acc + d.calories, 0) / activeDays.length)
      : 0;

    const highestDay = timeline.reduce(
      (max, d) => (d.calories > (max?.calories || 0) ? d : max),
      null
    );
    const lowestDay = activeDays.length > 0
      ? activeDays.reduce((min, d) => (d.calories < min.calories ? d : min), activeDays[0])
      : null;

    res.status(200).json({
      success: true,
      timeframe,
      timeline,
      stats: {
        avgCalories,
        targetCalories,
        highestDay: highestDay ? { date: highestDay.date, calories: highestDay.calories } : null,
        lowestDay: lowestDay ? { date: lowestDay.date, calories: lowestDay.calories } : null,
        totalMealsLogged: meals.length,
      },
    });
  } catch (error) {
    next(error);
  }
};
