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
router.post('/', protect, authorize('Manager', 'Admin'), createKnowledgeBaseItem);
router.put('/:id', protect, authorize('Manager', 'Admin'), updateKnowledgeBaseItem);
router.delete('/:id', protect, authorize('Manager', 'Admin'), deleteKnowledgeBaseItem);

export default router;
