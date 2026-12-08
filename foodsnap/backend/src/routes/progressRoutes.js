import express from 'express';
import { getProgressTrends, logWeight } from '../controllers/progressController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getProgressTrends);
router.post('/weight', logWeight);

export default router;
