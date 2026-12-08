import express from 'express';
import { getDailySummary, logWater } from '../controllers/dailyController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getDailySummary);
router.post('/water', logWater);

export default router;
