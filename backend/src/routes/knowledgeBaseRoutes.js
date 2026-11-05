import express from 'express';
import {
  getKnowledgeBase,
  getKnowledgeBaseById,
  createKnowledgeBaseItem,
  updateKnowledgeBaseItem,
  deleteKnowledgeBaseItem,
} from '../controllers/knowledgeBaseController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getKnowledgeBase);
router.get('/:id', protect, getKnowledgeBaseById);
router.post('/', protect, authorize('Admin', 'Approver'), createKnowledgeBaseItem);
router.put('/:id', protect, authorize('Admin', 'Approver'), updateKnowledgeBaseItem);
router.delete('/:id', protect, authorize('Admin'), deleteKnowledgeBaseItem);

export default router;

