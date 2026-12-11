import { Router } from 'express';
import { myAnalytics } from '../controllers/interview.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();
router.get('/me', protect, myAnalytics);
export default router;
