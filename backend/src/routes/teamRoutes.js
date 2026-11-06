import express from 'express';
import {
  getTeamMembers,
  getUserById,
  updateMemberRole,
  updateMemberStatus,
  getUserAuditLogs
} from '../controllers/teamController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getTeamMembers);
router.get('/:id', protect, getUserById);
router.patch('/:id/role', protect, authorize('Admin'), updateMemberRole);
router.patch('/:id/status', protect, authorize('Admin'), updateMemberStatus);
router.get('/:id/audit-logs', protect, authorize('Admin'), getUserAuditLogs);

export default router;
