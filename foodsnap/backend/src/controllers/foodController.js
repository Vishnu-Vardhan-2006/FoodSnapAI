import { MlClient } from '../services/MlClient.js';
import { NutritionService, FOODSEG103_DATABASE } from '../services/NutritionService.js';

/**
 * @desc    Analyze uploaded food photo using YOLO model & USDA nutrition mapping
 * @route   POST /api/food/analyze
 */
export const analyzeFood = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        is_food: false,
        message: 'No food image was provided. Please upload or capture an image.',
      });
    }

    // Call Python YOLO ML Inference microservice
    const mlResponse = await MlClient.detectFood(req.file.buffer, req.file.originalname);

    const notFoodPayload = (message, extra = {}) => ({
      success: false,
      is_food: false,
      message: message || 'Please upload a valid food image.',
      inference_time: extra.inference_time || mlResponse.inference_time || '0s',
      items: [],
      totals: null,
    });

    // NON-FOOD VALIDATION
    if (!mlResponse.is_food || !Array.isArray(mlResponse.detections) || mlResponse.detections.length === 0) {
      return res.status(200).json(notFoodPayload(mlResponse.message));
    }

    // Process detected items and calculate nutrition — skip unknown / OCR-like names
    const enrichedItems = (mlResponse.detections || [])
      .map((det) => {
        const className = det.class_name || det.name;
        if (!NutritionService.isKnownFood(className) || className === 'other ingredients') {
          return null;
        }
        const nutrition = NutritionService.calculateItemNutrition(
          className,
          det.estimated_portion_grams || det.portionGrams || 100
        );
        if (nutrition.unrecognized) return null;
        return {
          ...det,
          ...nutrition,
        };
      })
      .filter(Boolean);

    if (enrichedItems.length === 0) {
      return res.status(200).json(
        notFoodPayload('This item is not food. Please upload or scan a valid food image.')
      );
    }

    const mealTotals = NutritionService.calculateMealTotals(enrichedItems);

    res.status(200).json({
      success: true,
      is_food: true,
      model_used: mlResponse.model_used,
      inference_time: mlResponse.inference_time,
      annotated_image: mlResponse.annotated_image,
      items: enrichedItems,
      totals: mealTotals,
      disclaimer: 'Values are estimated based on visual detection and standard portion averages. You can adjust grams before saving.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search food items in standard database
 * @route   GET /api/food/search
 */
export const searchFood = async (req, res) => {
  const query = (req.query.q || '').toLowerCase().trim();
  const allNames = Object.keys(FOODSEG103_DATABASE);
  const matched = query
    ? allNames.filter((name) => name.includes(query))
    : allNames.slice(0, 30);

  const results = matched.map((name) => {
    const base = FOODSEG103_DATABASE[name];
    return {
      name,
      servingGrams: base.serving,
      ...NutritionService.calculateItemNutrition(name, base.serving),
    };
  });

  res.status(200).json({
    success: true,
    count: results.length,
    foods: results,
  });
};
