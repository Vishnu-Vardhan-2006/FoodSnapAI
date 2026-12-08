import express from 'express';
import { analyzeFood, searchFood } from '../controllers/foodController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/analyze', upload.single('image'), analyzeFood);
router.get('/search', searchFood);

export default router;
