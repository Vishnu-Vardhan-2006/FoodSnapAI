import { ProgressHistory } from '../models/ProgressHistory.js';
import { Profile } from '../models/Profile.js';

/**
 * @desc    Get weight and progress trend history
 * @route   GET /api/progress
 */
export const getProgressTrends = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    const records = await ProgressHistory.find({ user: req.user._id })
      .sort({ date: 1 })
      .limit(60);

    const weightEntries = records
      .filter((r) => r.weightKg != null)
      .map((r) => ({
        date: r.date,
        weightKg: r.weightKg,
      }));

    // If no progress entries yet, seed with current profile weight
    if (weightEntries.length === 0 && profile) {
      weightEntries.push({
        date: new Date().toISOString().split('T')[0],
        weightKg: profile.weightKg,
      });
    }

    res.status(200).json({
      success: true,
      currentWeightKg: profile?.weightKg || null,
      goal: profile?.goal || 'maintain_weight',
      weightHistory: weightEntries,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log weight progress entry
 * @route   POST /api/progress/weight
 */
export const logWeight = async (req, res, next) => {
  try {
    const { weightKg, date, notes } = req.body;
    const targetDate = date || new Date().toISOString().split('T')[0];
    const weightVal = Number(weightKg);

    if (!weightVal || weightVal < 20 || weightVal > 350) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid weight in kg (between 20 and 350).',
      });
    }

    // Update Profile weightKg
    await Profile.findOneAndUpdate(
      { user: req.user._id },
      { weightKg: weightVal, updatedAt: Date.now() }
    );

    // Save ProgressHistory record
    const entry = await ProgressHistory.findOneAndUpdate(
      { user: req.user._id, date: targetDate },
      { weightKg: weightVal, notes, recordedAt: Date.now() },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Weight logged successfully.',
      entry,
    });
  } catch (error) {
    next(error);
  }
};
