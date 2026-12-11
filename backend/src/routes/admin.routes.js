import { Router } from 'express';
import { adminStats, listUsers } from '../controllers/admin.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';

const router = Router();
router.use(protect, authorize('admin'));
router.get('/stats', adminStats);
router.get('/users', listUsers);
export default router;
