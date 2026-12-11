import { Router } from 'express';
import { leaderboard } from '../controllers/leaderboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();
router.get('/', protect, leaderboard);
export default router;
