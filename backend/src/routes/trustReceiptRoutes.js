import express from 'express';
import {
  getTrustReceipts,
  getTrustReceiptById,
  verifyReceiptPublic,
  downloadPdf,
} from '../controllers/trustReceiptController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getTrustReceipts);
router.get('/verify/:receiptId', verifyReceiptPublic);
router.get('/:receiptId/download', downloadPdf);
router.get('/:receiptId', protect, getTrustReceiptById);

export default router;

