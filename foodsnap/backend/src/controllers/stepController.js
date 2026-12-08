import { StepRecord } from '../models/StepRecord.js';
import { NutritionTarget } from '../models/NutritionTarget.js';

/**
 * @desc    Get steps for a specific date (defaults to today)
 * @route   GET /api/steps
 */
export const getSteps = async (req, res, next) => {
  try {
    const targetDate = req.query.date || new Date().toISOString().split('T')[0];
    const target = await NutritionTarget.findOne({ user: req.user._id });
    const targetSteps = target?.targetSteps || 8000;

    let record = await StepRecord.findOne({ user: req.user._id, date: targetDate });

    if (!record) {
      record = {
        date: targetDate,
        steps: 0,
        targetSteps,
        source: 'manual',
      };
    }

    const pct = Math.min(100, Math.round((record.steps / targetSteps) * 100));

    res.status(200).json({
      success: true,
      date: targetDate,
      steps: record.steps,
      targetSteps,
      percentage: pct,
      source: record.source || 'manual',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log or update steps for a date
 * @route   POST /api/steps
 */
export const logSteps = async (req, res, next) => {
  try {
    const { steps, date, mode } = req.body; // mode: 'set' (default) or 'add'
    const targetDate = date || new Date().toISOString().split('T')[0];
    const stepCount = Math.max(0, Number(steps) || 0);

    const target = await NutritionTarget.findOne({ user: req.user._id });
    const targetSteps = target?.targetSteps || 8000;

    let record = await StepRecord.findOne({ user: req.user._id, date: targetDate });

    if (record) {
      if (mode === 'add') {
        record.steps += stepCount;
      } else {
        record.steps = stepCount;
      }
      record.updatedAt = Date.now();
      await record.save();
    } else {
      record = await StepRecord.create({
        user: req.user._id,
        date: targetDate,
        steps: stepCount,
        targetSteps,
        source: 'manual',
      });
    }

    const pct = Math.min(100, Math.round((record.steps / targetSteps) * 100));

    res.status(200).json({
      success: true,
      message: 'Steps recorded successfully.',
      steps: record.steps,
      targetSteps,
      percentage: pct,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get 7-day weekly step history
 * @route   GET /api/steps/weekly
 */
export const getWeeklySteps = async (req, res, next) => {
  try {
    const target = await NutritionTarget.findOne({ user: req.user._id });
    const targetSteps = target?.targetSteps || 8000;

    // Get last 7 days
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }

    const records = await StepRecord.find({
      user: req.user._id,
      date: { $in: days },
    });

    const recordMap = {};
    records.forEach((r) => {
      recordMap[r.date] = r.steps;
    });

    const result = days.map((dateStr) => {
      const dateObj = new Date(dateStr + 'T00:00:00');
      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
      const steps = recordMap[dateStr] || 0;
      return {
        date: dateStr,
        day: dayName,
        steps,
        targetSteps,
        pct: Math.min(100, Math.round((steps / targetSteps) * 100)),
      };
    });

    const totalWeeklySteps = result.reduce((acc, curr) => acc + curr.steps, 0);
    const avgDailySteps = Math.round(totalWeeklySteps / 7);

    res.status(200).json({
      success: true,
      weekly: result,
      totalWeeklySteps,
      avgDailySteps,
      targetSteps,
    });
  } catch (error) {
    next(error);
  }
};
