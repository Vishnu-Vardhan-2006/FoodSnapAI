import express from 'express';
import { getSteps, logSteps, getWeeklySteps } from '../controllers/stepController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getSteps);
router.post('/', logSteps);
router.get('/weekly', getWeeklySteps);

export default router;
