import express from 'express';
import { getProofCards, updateProofCardStatus } from '../controllers/proofCardController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getProofCards);
router.patch('/:id/status', protect, updateProofCardStatus);

export default router;

