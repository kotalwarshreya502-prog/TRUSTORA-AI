import express from 'express';
import {
  getAdminDashboardData,
  getManagerDashboardData,
  getCreatorDashboardData,
  getReviewerDashboardData,
} from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Strict RBAC-guarded dashboard data endpoints
router.get('/admin', protect, authorize('Admin'), getAdminDashboardData);
router.get('/manager', protect, authorize('Manager', 'Admin'), getManagerDashboardData);
router.get('/creator', protect, authorize('Creator', 'Admin'), getCreatorDashboardData);
router.get('/reviewer', protect, authorize('Reviewer', 'Admin'), getReviewerDashboardData);

export default router;

