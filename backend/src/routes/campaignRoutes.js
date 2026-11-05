import express from 'express';
import {
  getCampaigns,
  getCampaignById,
  createCampaign,
  addAsset,
  runAiReview,
  submitCampaign,
  requestChanges,
  resubmitCampaign,
  recommendCampaign,
  approveCampaign,
} from '../controllers/campaignController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', protect, getCampaigns);
router.post('/', protect, createCampaign);
router.get('/:id', protect, getCampaignById);
router.post('/:id/assets', protect, upload.single('file'), addAsset);
router.post('/:id/run-ai-review', protect, runAiReview);

// Human Workflow Endpoints (Slide 5: Draft > Submitted > AI Reviewed > Changes Requested > Resubmitted > Recommended > Approved)
router.post('/:id/submit', protect, submitCampaign);
router.post('/:id/request-changes', protect, authorize('Reviewer', 'Approver', 'Admin'), requestChanges);
router.post('/:id/resubmit', protect, resubmitCampaign);
router.post('/:id/recommend', protect, authorize('Reviewer', 'Admin'), recommendCampaign);
router.post('/:id/approve', protect, authorize('Approver', 'Admin'), approveCampaign);

export default router;

