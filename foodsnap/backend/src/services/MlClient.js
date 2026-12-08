import FormData from 'form-data';
import fetch from 'node-fetch';
import { NutritionService } from './NutritionService.js';

export class MlClient {
  static async detectFood(imageBuffer, filename = 'food.jpg') {
    const mlUrl = process.env.ML_SERVICE_URL || 'http://127.0.0.1:5001';

    // 1. Try Python YOLO ML microservice
    try {
      const formData = new FormData();
      formData.append('image', imageBuffer, {
        filename,
        contentType: 'image/jpeg',
      });
      formData.append('confidence', '0.42');

      const response = await fetch(`${mlUrl}/detect`, {
        method: 'POST',
        body: formData,
        headers: formData.getHeaders(),
        timeout: 15000,
      });

      if (response.ok) {
        const data = await response.json();
        // Return ML service decision directly (whether is_food is true or false)
        if (data && typeof data.is_food === 'boolean') {
          return data;
        }
      }
    } catch (err) {
      console.warn(`[MlClient] Python ML service request failed: ${err.message}`);
    }

    // Default safe non-food rejection response
    return {
      is_food: false,
      message: 'Please upload a valid food image.',
      inference_time: '0s',
      model_used: 'FoodSnap-Vision',
      detections: [],
    };
  }
}
