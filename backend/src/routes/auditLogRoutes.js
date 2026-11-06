import express from 'express';
import { getAuditLogs, verifyAuditChain } from '../controllers/auditLogController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/verify-chain', protect, verifyAuditChain);
router.get('/', protect, getAuditLogs);

export default router;
