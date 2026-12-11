import { Router } from 'express';
import { completeInterview, getInterview, listInterviews, startInterview, submitAnswer, uploadResume } from '../controllers/interview.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { uploadResume as resumeUpload } from '../middleware/upload.middleware.js';

const router = Router();

router.use(protect);
router.post('/resume', resumeUpload.single('resume'), uploadResume);
router.post('/', startInterview);
router.get('/', listInterviews);
router.get('/:id', getInterview);
router.post('/:id/answer', submitAnswer);
router.post('/:id/complete', completeInterview);

export default router;
