import express from 'express';
import { getTeamMembers, updateMemberRole } from '../controllers/teamController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getTeamMembers);
router.patch('/:id/role', protect, authorize('Admin'), updateMemberRole);

export default router;

