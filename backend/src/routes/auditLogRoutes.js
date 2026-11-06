import express from 'express';
import { getAuditLogs } from '../controllers/auditLogController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All authenticated roles can fetch their own audit logs; Admin can see all and filter by user
router.get('/', protect, getAuditLogs);

export default router;
