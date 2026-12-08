/**
 * BMR & TDEE Calculator based on Mifflin-St Jeor equation.
 * Generates personalized daily target estimates for calories, protein, carbs, fat, fiber, and water.
 */
export class BmrTdeeCalculator {
  static calculateTargets({ age, gender, heightCm, weightKg, activityLevel, goal }) {
    // 1. Calculate Basal Metabolic Rate (BMR) using Mifflin-St Jeor
    let bmr;
    if (gender === 'male') {
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
    } else if (gender === 'female') {
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    } else {
      // Neutral average
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 78;
    }

    // 2. Activity Multiplier for Total Daily Energy Expenditure (TDEE)
    const activityMultipliers = {
      sedentary: 1.2,      // Little or no exercise
      light: 1.375,        // Light exercise 1-3 days/week
      moderate: 1.55,      // Moderate exercise 3-5 days/week
      very_active: 1.725,  // Hard exercise 6-7 days/week
    };

    const multiplier = activityMultipliers[activityLevel] || 1.55;
    const tdee = Math.round(bmr * multiplier);

    // 3. Goal Adjustment
    let targetCalories = tdee;
    if (goal === 'lose_weight') {
      targetCalories = Math.max(1200, tdee - 500); // 500 kcal deficit (min 1200)
    } else if (goal === 'gain_weight') {
      targetCalories = tdee + 400; // 400 kcal surplus
    }

    // 4. Macronutrient Distribution
    // Protein: ~1.8g to 2.2g per kg bodyweight (higher for active / weight training)
    const proteinGrams = Math.round(weightKg * 1.8);
    const proteinCalories = proteinGrams * 4;

    // Fat: ~25-30% of total calories
    const fatCalories = targetCalories * 0.25;
    const fatGrams = Math.round(fatCalories / 9);

    // Carbohydrates: Remaining energy pool
    const remainingCalories = Math.max(400, targetCalories - (proteinCalories + fatCalories));
    const carbsGrams = Math.round(remainingCalories / 4);

    // Recalculate strict Atwater target calories to match macros perfectly
    const calculatedDailyCalories = Math.round(proteinGrams * 4 + carbsGrams * 4 + fatGrams * 9);

    // Fiber: ~14g per 1,000 kcal
    const fiberGrams = Math.round((calculatedDailyCalories / 1000) * 14);

    // Water: ~35ml per kg of bodyweight (rounded to 1 decimal place in Liters)
    const waterLiters = Math.round((weightKg * 0.035) * 10) / 10;

    // Target steps based on activity level
    const stepsMap = {
      sedentary: 6000,
      light: 8000,
      moderate: 10000,
      very_active: 12500,
    };
    const targetSteps = stepsMap[activityLevel] || 8000;

    return {
      dailyCalories: calculatedDailyCalories,
      proteinGrams,
      carbsGrams,
      fatGrams,
      fiberGrams,
      waterLiters: Math.max(2.0, waterLiters),
      targetSteps,
      bmr: Math.round(bmr),
      tdee,
      isEstimated: true,
    };
  }
}
