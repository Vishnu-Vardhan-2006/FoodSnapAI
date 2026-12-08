import express from 'express';
import { addMeal, getMeals, updateMeal, deleteMeal } from '../controllers/mealController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', addMeal);
router.get('/', getMeals);
router.put('/:id', updateMeal);
router.delete('/:id', deleteMeal);

export default router;
