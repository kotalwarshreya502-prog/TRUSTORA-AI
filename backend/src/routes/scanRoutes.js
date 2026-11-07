import express from 'express';
import {
  submitComplianceScan,
  getComplianceScans,
  getScanStats,
  getScanById,
  getScanStatus,
  updateProofCardAction,
  makeAdminDecision,
  submitScanForReview,
  forwardScanToManager,
  requestChangesOnScan,
  forwardScanToAdmin,
  assignReviewerToScan,
} from '../controllers/scanController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Optional protect middleware: attaches req.user if valid Bearer token is present, else allows guest scan submission
const optionalProtect = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, (err) => {
      if (err) {
        req.user = { name: 'Pooja Kankhar', role: 'Creator', email: 'creator@trustora.ai' };
      }
      return next();
    });
  }
  req.user = req.user || { name: 'Pooja Kankhar', role: 'Creator', email: 'creator@trustora.ai' };
  next();
};

// Scan submission & list
router.post('/submit', optionalProtect, upload.single('posterFile'), submitComplianceScan);
router.get('/', optionalProtect, getComplianceScans);
router.get('/stats', optionalProtect, getScanStats);
router.get('/:id/status', optionalProtect, getScanStatus);  // polling endpoint
router.get('/:id', optionalProtect, getScanById);

// Admin Proof Card actions & decisions
router.post('/:id/proof-cards/:cardId/action', optionalProtect, updateProofCardAction);
router.post('/:id/decision', optionalProtect, makeAdminDecision);

// Workflow review pipeline: Creator submission, Reviewer recommendation, Changes requested
router.post('/:id/submit-for-review', optionalProtect, submitScanForReview);
router.post('/:id/forward-to-manager', optionalProtect, forwardScanToManager);
router.post('/:id/request-changes', optionalProtect, requestChangesOnScan);
router.post('/:id/forward-to-admin', optionalProtect, forwardScanToAdmin);
router.post('/:id/assign-reviewer', optionalProtect, assignReviewerToScan);

export default router;
