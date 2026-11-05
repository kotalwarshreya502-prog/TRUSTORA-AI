import express from 'express';
import { getIntentLocks, applyIntentLockAction } from '../controllers/intentLockController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getIntentLocks);
router.post('/:id/action', protect, applyIntentLockAction);

export default router;

