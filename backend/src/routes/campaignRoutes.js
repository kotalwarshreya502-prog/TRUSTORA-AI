import express from 'express';
import {
  getCampaigns,
  getCampaignById,
  createCampaign,
  addAsset,
  runAiReview,
  submitCampaign,
  adminApproveCampaign,
  requestChanges,
  forwardToManager,
  resubmitCampaign,
  approveCampaign,
  rejectCampaign,
  assignReviewer,
  forwardToAdmin,
} from '../controllers/campaignController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', protect, getCampaigns);
router.post('/', protect, createCampaign);
router.get('/:id', protect, getCampaignById);
router.post('/:id/assets', protect, upload.single('file'), addAsset);
router.post('/:id/run-ai-review', protect, runAiReview);

// Four-Role Workflow: Creator -> Admin Gate -> Reviewer -> Manager -> Final Decision
router.post('/:id/submit', protect, submitCampaign);
router.post('/:id/admin-approve', protect, authorize('Admin'), adminApproveCampaign);
router.post('/:id/request-changes', protect, authorize('Reviewer', 'Manager', 'Admin'), requestChanges);
router.post('/:id/forward-to-manager', protect, authorize('Reviewer', 'Admin'), forwardToManager);
router.post('/:id/recommend', protect, authorize('Reviewer', 'Admin'), forwardToManager); // alias
router.post('/:id/resubmit', protect, resubmitCampaign);
router.post('/:id/approve', protect, authorize('Manager', 'Admin'), approveCampaign);
router.post('/:id/reject', protect, authorize('Manager', 'Admin'), rejectCampaign);
router.post('/:id/assign-reviewer', protect, authorize('Manager', 'Admin'), assignReviewer);
router.post('/:id/forward-to-admin', protect, authorize('Manager', 'Admin'), forwardToAdmin);

export default router;
