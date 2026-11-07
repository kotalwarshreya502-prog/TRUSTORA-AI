import express from 'express';
import { getActivityLogs } from '../controllers/activityLogController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getActivityLogs);

export default router;
