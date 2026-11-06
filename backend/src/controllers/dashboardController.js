import { User } from '../models/User.js';
import { Campaign } from '../models/Campaign.js';
import { CampaignAsset } from '../models/CampaignAsset.js';
import { ProofCard } from '../models/ProofCard.js';
import { IntentLockCorrection } from '../models/IntentLockCorrection.js';
import { KnowledgeBase } from '../models/KnowledgeBase.js';
import { TrustReceipt } from '../models/TrustReceipt.js';
import { AuditLog } from '../models/AuditLog.js';
import { ComplianceScan } from '../models/ComplianceScan.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

/**
 * ADMIN DASHBOARD DATA
 * Restricted to: Admin
 */
export const getAdminDashboardData = async (req, res) => {
  try {
    if (!isDbConnected()) {
      const users = store.data.users || [];
      const campaigns = store.data.campaigns || [];
      const auditLogs = store.data.auditLogs || [];
      const receipts = store.data.trustReceipts || [];

      return res.json({
        success: true,
        role: 'Admin',
        metrics: {
          totalUsers: users.length,
          activeUsers: users.filter(u => u.isActive !== false).length,
          pendingAdminApprovals: campaigns.filter(c => c.status === 'Pending_Admin_Review' || c.status === 'Submitted').length,
          totalCampaigns: campaigns.length,
          totalTrustReceipts: receipts.length,
          aiErrorsCount: 0,
          systemStatus: 'ONLINE',
        },
        usersList: users.map(u => ({
          _id: u._id,
          name: u.name,
          email: u.email,
          role: u.role,
          title: u.title,
          status: u.isActive !== false ? 'Active' : 'Deactivated',
          createdAt: u.createdAt,
        })),
        pendingApprovals: campaigns.filter(c => c.status === 'Pending_Admin_Review' || c.status === 'Submitted'),
        recentCampaigns: campaigns.slice(0, 8),
        securityLogs: auditLogs.slice(0, 10),
      });
    }

    // Live MongoDB Queries
    const [
      totalUsers,
      activeUsers,
      roleCounts,
      pendingAdminApprovals,
      allCampaigns,
      totalReceipts,
      recentAuditLogs,
      recentReceipts,
      allUsers
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: { $ne: 'Deactivated' } }),
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]),
      Campaign.find({
        status: { $in: ['Pending_Admin_Review', 'Submitted', 'Pending_Reviewer'] }
      }).populate('creator', 'name email').sort({ createdAt: -1 }),
      Campaign.find().sort({ updatedAt: -1 }).limit(10).populate('creator', 'name email'),
      TrustReceipt.countDocuments(),
      AuditLog.find().sort({ createdAt: -1 }).limit(10),
      TrustReceipt.find().sort({ issueTimestamp: -1 }).limit(5),
      User.find().select('-password').sort({ createdAt: -1 }).limit(20)
    ]);

    const roleMap = { Admin: 0, Manager: 0, Creator: 0, Reviewer: 0 };
    roleCounts.forEach(r => { if (roleMap[r._id] !== undefined) roleMap[r._id] = r.count; });

    // Count campaigns by status
    const statusCounts = await Campaign.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const campaignStatusMap = {};
    statusCounts.forEach(s => { campaignStatusMap[s._id] = s.count; });

    return res.json({
      success: true,
      role: 'Admin',
      metrics: {
        totalUsers,
        activeUsers,
        roleDistribution: roleMap,
        pendingAdminApprovalsCount: pendingAdminApprovals.length,
        totalCampaigns: await Campaign.countDocuments(),
        totalTrustReceipts: totalReceipts,
        campaignStatusBreakdown: campaignStatusMap,
        systemStatus: 'ONLINE',
        aiEngine: 'Active (Multi-Engine Heuristics & OCR)',
        database: 'Connected (MongoDB Atlas)',
      },
      usersList: allUsers,
      pendingAdminApprovals,
      recentCampaigns: allCampaigns,
      securityLogs: recentAuditLogs,
      recentReceipts,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * MANAGER DASHBOARD DATA
 * Restricted to: Manager, Admin
 */
export const getManagerDashboardData = async (req, res) => {
  try {
    if (!isDbConnected()) {
      const kb = store.data.knowledgeBase || [];
      const campaigns = store.data.campaigns || [];
      const receipts = store.data.trustReceipts || [];
      const intentLocks = store.data.intentLocks || [];

      return res.json({
        success: true,
        role: 'Manager',
        metrics: {
          pendingManagerApprovals: campaigns.filter(c => c.status === 'Pending_Manager_Approval' || c.status === 'Recommended').length,
          totalApprovedCampaigns: campaigns.filter(c => c.status === 'Approved').length,
          knowledgeBaseCount: kb.length,
          totalTrustReceipts: receipts.length,
          intentLocksPending: intentLocks.filter(i => i.status === 'Pending').length,
          guidelineHealthScore: 94,
        },
        approvalQueue: campaigns.filter(c => c.status === 'Pending_Manager_Approval' || c.status === 'Recommended'),
        knowledgeBaseItems: kb.slice(0, 10),
        recentReceipts: receipts.slice(0, 6),
      });
    }

    const [
      pendingManagerApprovals,
      approvedCampaigns,
      totalKbItems,
      kbCategories,
      recentReceipts,
      recentIntentLocks
    ] = await Promise.all([
      Campaign.find({
        status: { $in: ['Pending_Manager_Approval', 'Recommended', 'Reviewer_Reviewed'] }
      }).populate('creator', 'name email').populate('assignedReviewer', 'name email').sort({ updatedAt: -1 }),
      Campaign.find({ status: 'Approved' }).sort({ updatedAt: -1 }).limit(10),
      KnowledgeBase.countDocuments(),
      KnowledgeBase.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      TrustReceipt.find().sort({ issueTimestamp: -1 }).limit(6),
      IntentLockCorrection.find().sort({ createdAt: -1 }).limit(8)
    ]);

    const categoryMap = {};
    kbCategories.forEach(c => { categoryMap[c._id] = c.count; });

    return res.json({
      success: true,
      role: 'Manager',
      metrics: {
        pendingFinalApprovalsCount: pendingManagerApprovals.length,
        approvedCampaignsCount: await Campaign.countDocuments({ status: 'Approved' }),
        knowledgeBaseCount: totalKbItems,
        knowledgeBaseCategories: categoryMap,
        totalTrustReceipts: await TrustReceipt.countDocuments(),
        guidelineHealthScore: 94,
      },
      approvalQueue: pendingManagerApprovals,
      approvedCampaigns,
      recentReceipts,
      recentIntentLocks,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * CREATOR DASHBOARD DATA
 * Restricted to: Creator, Admin
 */
export const getCreatorDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;

    if (!isDbConnected()) {
      const campaigns = (store.data.campaigns || []).filter(c => !c.creator || String(c.creator) === String(userId));
      const receipts = store.data.trustReceipts || [];

      return res.json({
        success: true,
        role: 'Creator',
        metrics: {
          myCampaignsCount: campaigns.length,
          pendingAdminRequests: campaigns.filter(c => c.status === 'Pending_Admin_Review' || c.status === 'Draft').length,
          underReviewCount: campaigns.filter(c => c.status === 'Pending_Reviewer' || c.status === 'Under_Review').length,
          changesRequestedCount: campaigns.filter(c => c.status === 'Changes_Requested').length,
          approvedCount: campaigns.filter(c => c.status === 'Approved').length,
          myTrustReceiptsCount: receipts.length,
        },
        myCampaigns: campaigns,
        recentScans: store.data.complianceScans || [],
      });
    }

    const [
      myCampaigns,
      changesRequested,
      pendingAdmin,
      myReceipts,
      recentScans
    ] = await Promise.all([
      Campaign.find({
        $or: [{ creator: userId }, { organization: req.user.organization }]
      }).sort({ createdAt: -1 }).limit(15),
      Campaign.find({
        $or: [{ creator: userId }, { organization: req.user.organization }],
        status: 'Changes_Requested'
      }),
      Campaign.find({
        $or: [{ creator: userId }, { organization: req.user.organization }],
        status: { $in: ['Draft', 'Pending_Admin_Review'] }
      }),
      TrustReceipt.find({
        $or: [{ 'signatories.creator.name': req.user.name }, { organization: req.user.organization }]
      }).sort({ issueTimestamp: -1 }).limit(6),
      ComplianceScan.find({
        $or: [{ creator: userId }, { organization: req.user.organization }]
      }).sort({ createdAt: -1 }).limit(6)
    ]);

    return res.json({
      success: true,
      role: 'Creator',
      metrics: {
        myCampaignsCount: myCampaigns.length,
        pendingAdminRequestsCount: pendingAdmin.length,
        changesRequestedCount: changesRequested.length,
        approvedCount: myCampaigns.filter(c => c.status === 'Approved').length,
        myTrustReceiptsCount: myReceipts.length,
      },
      myCampaigns,
      changesRequested,
      pendingAdmin,
      myReceipts,
      recentScans,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * REVIEWER DASHBOARD DATA
 * Restricted to: Reviewer, Admin
 */
export const getReviewerDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;

    if (!isDbConnected()) {
      const campaigns = store.data.campaigns || [];
      const proofCards = store.data.proofCards || [];

      return res.json({
        success: true,
        role: 'Reviewer',
        metrics: {
          assignedCampaignsCount: campaigns.filter(c => c.status === 'Pending_Reviewer' || c.status === 'Under_Review').length,
          criticalCardsCount: proofCards.filter(p => p.severity === 'Critical' && p.status === 'Open').length,
          forwardedToManagerCount: campaigns.filter(c => c.status === 'Pending_Manager_Approval').length,
          changesRequestedCount: campaigns.filter(c => c.status === 'Changes_Requested').length,
        },
        reviewQueue: campaigns.filter(c => c.status === 'Pending_Reviewer' || c.status === 'Under_Review'),
        recentProofCards: proofCards.slice(0, 8),
      });
    }

    const [
      reviewQueue,
      forwardedToManager,
      changesRequested,
      openProofCards,
      reviewedHistory
    ] = await Promise.all([
      Campaign.find({
        status: { $in: ['Pending_Reviewer', 'Under_Review', 'Scan_Completed'] }
      }).populate('creator', 'name email').sort({ submissionTime: -1, updatedAt: -1 }),
      Campaign.find({ status: 'Pending_Manager_Approval' }).populate('creator', 'name email'),
      Campaign.find({ status: 'Changes_Requested' }).populate('creator', 'name email'),
      ProofCard.find({ status: 'Open' }).sort({ severity: 1, createdAt: -1 }).limit(10),
      Campaign.find({
        status: { $in: ['Pending_Manager_Approval', 'Approved', 'Rejected'] }
      }).sort({ updatedAt: -1 }).limit(10)
    ]);

    return res.json({
      success: true,
      role: 'Reviewer',
      metrics: {
        assignedCampaignsCount: reviewQueue.length,
        criticalIssuesCount: openProofCards.filter(p => p.severity === 'Critical').length,
        forwardedToManagerCount: forwardedToManager.length,
        changesRequestedCount: changesRequested.length,
        completedReviewsCount: reviewedHistory.length,
      },
      reviewQueue,
      forwardedToManager,
      changesRequested,
      openProofCards,
      reviewedHistory,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

