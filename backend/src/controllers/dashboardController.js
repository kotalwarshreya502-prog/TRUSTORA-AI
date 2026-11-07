import { User } from '../models/User.js';
import { Campaign } from '../models/Campaign.js';
import { CampaignAsset } from '../models/CampaignAsset.js';
import { ProofCard } from '../models/ProofCard.js';
import { IntentLockCorrection } from '../models/IntentLockCorrection.js';
import { KnowledgeBase } from '../models/KnowledgeBase.js';
import { TrustReceipt } from '../models/TrustReceipt.js';
import { AuditLog } from '../models/AuditLog.js';
import { ComplianceScan } from '../models/ComplianceScan.js';
import { ActivityLog } from '../models/ActivityLog.js';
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
      pendingAdminScans,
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
        status: { $in: ['Pending_Admin_Review', 'Submitted', 'Pending_Reviewer', 'SUBMITTED_FOR_REVIEW'] }
      }).populate('creator', 'name email').sort({ createdAt: -1 }),
      ComplianceScan.find({
        status: { $in: ['PENDING_ADMIN_REVIEW', 'SUBMITTED_FOR_REVIEW', 'Pending_Reviewer'] }
      }).populate('submittedBy', 'name email').sort({ createdAt: -1 }),
      Campaign.find().sort({ updatedAt: -1 }).limit(10).populate('creator', 'name email'),
      TrustReceipt.countDocuments(),
      AuditLog.find().sort({ createdAt: -1 }).limit(10),
      TrustReceipt.find().sort({ issueTimestamp: -1 }).limit(5),
      User.find().select('-password').sort({ createdAt: -1 }).limit(20)
    ]);

    // Merge scans into pendingAdminApprovals if not duplicate
    const combinedPendingApprovals = [...pendingAdminApprovals];
    const seenGateNames = new Set(pendingAdminApprovals.map(c => c.name));
    for (const s of pendingAdminScans) {
      if (!seenGateNames.has(s.campaignName)) {
        combinedPendingApprovals.push({
          _id: s._id,
          scanId: s.scanId,
          name: s.campaignName,
          creator: s.submittedBy || { name: s.auditTrail?.[0]?.performedBy || 'Creator' },
          status: s.status,
          submissionTime: s.submissionTime || s.createdAt,
          isScan: true,
        });
      }
    }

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
        pendingAdminApprovalsCount: combinedPendingApprovals.length,
        totalCampaigns: await Campaign.countDocuments(),
        totalTrustReceipts: totalReceipts,
        campaignStatusBreakdown: campaignStatusMap,
        systemStatus: 'ONLINE',
        aiEngine: 'Active (Multi-Engine Heuristics & OCR)',
        database: 'Connected (MongoDB Atlas)',
      },
      usersList: allUsers,
      pendingAdminApprovals: combinedPendingApprovals,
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
          pendingManagerApprovals: campaigns.filter(c => ['Pending_Manager_Approval', 'Recommended', 'PENDING_MANAGER_APPROVAL'].includes(c.status)).length,
          totalApprovedCampaigns: campaigns.filter(c => ['Approved', 'APPROVED_FOR_PUBLICATION'].includes(c.status)).length,
          knowledgeBaseCount: kb.length,
          totalTrustReceipts: receipts.length,
          intentLocksPending: intentLocks.filter(i => i.status === 'Pending').length,
          guidelineHealthScore: 94,
        },
        approvalQueue: campaigns.filter(c => ['Pending_Manager_Approval', 'Recommended', 'PENDING_MANAGER_APPROVAL'].includes(c.status)),
        knowledgeBaseItems: kb.slice(0, 10),
        recentReceipts: receipts.slice(0, 6),
      });
    }

    const [
      pendingCampaignApprovals,
      pendingScanApprovals,
      activeCampaignsUnderReview,
      approvedCampaigns,
      totalKbItems,
      kbCategories,
      recentReceipts,
      recentIntentLocks
    ] = await Promise.all([
      Campaign.find({
        status: { $in: ['Pending_Manager_Approval', 'Recommended', 'Reviewer_Reviewed', 'PENDING_MANAGER_APPROVAL'] }
      }).populate('creator', 'name email').populate('assignedReviewer', 'name email').sort({ updatedAt: -1 }),
      ComplianceScan.find({
        status: { $in: ['Pending_Manager_Approval', 'PENDING_MANAGER_APPROVAL'] }
      }).populate('submittedBy', 'name email').sort({ updatedAt: -1 }),
      Campaign.find({
        status: { $in: ['Pending_Reviewer', 'Under_Review', 'SUBMITTED_FOR_REVIEW', 'Submitted_for_Review', 'Submitted', 'Pending_Admin_Review'] }
      }).populate('creator', 'name email').sort({ updatedAt: -1 }).limit(10),
      Campaign.find({ status: { $in: ['Approved', 'APPROVED_FOR_PUBLICATION'] } }).sort({ updatedAt: -1 }).limit(10),
      KnowledgeBase.countDocuments(),
      KnowledgeBase.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      TrustReceipt.find().sort({ issueTimestamp: -1 }).limit(6),
      IntentLockCorrection.find().sort({ createdAt: -1 }).limit(8)
    ]);

    // Merge scans waiting for Manager decision into approvalQueue if not duplicate
    const approvalQueue = [...pendingCampaignApprovals];
    const seenNames = new Set(pendingCampaignApprovals.map(c => c.name));
    for (const s of pendingScanApprovals) {
      if (!seenNames.has(s.campaignName)) {
        approvalQueue.push({
          _id: s._id,
          scanId: s.scanId,
          name: s.campaignName,
          description: s.campaignDescription,
          websiteUrl: s.websiteUrl,
          posterUrl: s.posterUrl,
          creator: s.submittedBy || { name: s.auditTrail?.[0]?.performedBy || 'Creator' },
          complianceScore: s.complianceScore,
          criticalIssuesCount: s.criticalCount || 0,
          status: s.status,
          reviewerComments: s.reviewerComments,
          reviewRecommendation: s.reviewRecommendation,
          createdAt: s.createdAt,
          isScan: true,
        });
      }
    }

    const categoryMap = {};
    kbCategories.forEach(c => { categoryMap[c._id] = c.count; });

    return res.json({
      success: true,
      role: 'Manager',
      metrics: {
        pendingFinalApprovalsCount: approvalQueue.length,
        pendingReviewsCount: activeCampaignsUnderReview.length,
        approvedCampaignsCount: await Campaign.countDocuments({ status: { $in: ['Approved', 'APPROVED_FOR_PUBLICATION'] } }),
        knowledgeBaseCount: totalKbItems,
        knowledgeBaseCategories: categoryMap,
        totalTrustReceipts: await TrustReceipt.countDocuments(),
        guidelineHealthScore: 94,
      },
      approvalQueue,
      activePipeline: activeCampaignsUnderReview,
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
      const scans = (store.data.scans || []).filter(s => !s.submittedBy || String(s.submittedBy) === String(userId));
      const auditLogs = (store.data.auditLogs || []).filter(l => String(l.userId) === String(userId));

      return res.json({
        success: true,
        role: 'Creator',
        metrics: {
          myCampaignsCount: campaigns.length + scans.length,
          pendingAdminRequests: campaigns.filter(c => c.status === 'Pending_Admin_Review' || c.status === 'Draft').length,
          underReviewCount: campaigns.filter(c => ['Pending_Reviewer', 'Under_Review', 'SUBMITTED_FOR_REVIEW'].includes(c.status)).length,
          changesRequestedCount: campaigns.filter(c => ['Changes_Requested', 'CORRECTION_REQUIRED'].includes(c.status)).length,
          approvedCount: campaigns.filter(c => ['Approved', 'APPROVED_FOR_PUBLICATION'].includes(c.status)).length,
          myTrustReceiptsCount: receipts.length,
        },
        myCampaigns: campaigns,
        recentScans: scans,
        activityLogs: auditLogs.slice(0, 10),
      });
    }

    const [
      myCampaigns,
      myScans,
      changesRequestedCampaigns,
      changesRequestedScans,
      pendingReviewCampaigns,
      myReceipts,
      creatorAuditLogs,
      creatorActivityLogs
    ] = await Promise.all([
      Campaign.find({
        $or: [{ creator: userId }, { organization: req.user.organization }]
      }).sort({ updatedAt: -1 }).limit(20),
      ComplianceScan.find({
        $or: [{ creator: userId }, { submittedBy: userId }]
      }).sort({ updatedAt: -1 }).limit(10),
      Campaign.find({
        $or: [{ creator: userId }, { organization: req.user.organization }],
        status: { $in: ['Changes_Requested', 'CORRECTION_REQUIRED'] }
      }),
      ComplianceScan.find({
        $or: [{ creator: userId }, { submittedBy: userId }],
        status: { $in: ['CORRECTION_REQUIRED', 'Changes_Requested'] }
      }),
      Campaign.find({
        $or: [{ creator: userId }, { organization: req.user.organization }],
        status: { $in: ['Draft', 'Pending_Admin_Review', 'Pending_Reviewer', 'SUBMITTED_FOR_REVIEW', 'Under_Review'] }
      }),
      TrustReceipt.find({
        $or: [{ 'signatories.creator.name': req.user.name }, { organization: req.user.organization }]
      }).sort({ issueTimestamp: -1 }).limit(6),
      AuditLog.find({
        userId: userId.toString()
      }).sort({ createdAt: -1 }).limit(12),
      ActivityLog.find({
        $or: [{ userId: userId.toString() }, { userEmail: req.user.email || '' }]
      }).sort({ timestamp: -1 }).limit(15)
    ]);

    // Combine activity logs and audit logs for comprehensive lifecycle view
    const combinedActivityLogs = [...(creatorAuditLogs || [])];
    const seenEventKeys = new Set(creatorAuditLogs.map(a => a._id?.toString()));
    for (const act of (creatorActivityLogs || [])) {
      if (!seenEventKeys.has(act._id?.toString())) {
        combinedActivityLogs.push({
          _id: act._id,
          tamperHash: act.metadata?.tamperHash || act._id.toString(),
          action: act.action,
          details: act.description || act.action,
          createdAt: act.timestamp || act.createdAt || new Date(),
        });
      }
    }
    combinedActivityLogs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Combine changes requested list from campaigns and scans
    const allChangesRequested = [...changesRequestedCampaigns];
    const seenChangeNames = new Set(changesRequestedCampaigns.map(c => c.name));
    for (const s of changesRequestedScans) {
      if (!seenChangeNames.has(s.campaignName)) {
        allChangesRequested.push({
          _id: s._id,
          scanId: s.scanId,
          name: s.campaignName,
          status: s.status,
          reviewerComments: s.reviewerComments,
          isScan: true,
        });
      }
    }

    // Merge scans into myCampaigns if not already present
    const combinedCampaigns = [...myCampaigns];
    const seenCampaignNames = new Set(myCampaigns.map(c => c.name));
    for (const s of myScans) {
      if (!seenCampaignNames.has(s.campaignName)) {
        combinedCampaigns.push({
          _id: s._id,
          scanId: s.scanId,
          name: s.campaignName,
          marketingChannel: 'Multi-Channel (Web & Poster)',
          status: s.status,
          complianceScore: s.complianceScore,
          criticalIssuesCount: s.criticalCount || 0,
          createdAt: s.createdAt,
          updatedAt: s.updatedAt,
          isScan: true,
        });
      }
    }

    return res.json({
      success: true,
      role: 'Creator',
      metrics: {
        myCampaignsCount: combinedCampaigns.length,
        pendingAdminRequestsCount: pendingReviewCampaigns.length,
        changesRequestedCount: allChangesRequested.length,
        approvedCount: combinedCampaigns.filter(c => ['Approved', 'APPROVED_FOR_PUBLICATION'].includes(c.status)).length,
        myTrustReceiptsCount: myReceipts.length,
      },
      myCampaigns: combinedCampaigns,
      changesRequested: allChangesRequested,
      pendingAdmin: pendingReviewCampaigns,
      myReceipts,
      recentScans: myScans,
      activityLogs: combinedActivityLogs,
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
          assignedCampaignsCount: campaigns.filter(c => ['Pending_Reviewer', 'Under_Review', 'SUBMITTED_FOR_REVIEW'].includes(c.status)).length,
          criticalCardsCount: proofCards.filter(p => p.severity === 'Critical' && p.status === 'Open').length,
          forwardedToManagerCount: campaigns.filter(c => ['Pending_Manager_Approval', 'PENDING_MANAGER_APPROVAL'].includes(c.status)).length,
          changesRequestedCount: campaigns.filter(c => ['Changes_Requested', 'CORRECTION_REQUIRED'].includes(c.status)).length,
        },
        reviewQueue: campaigns.filter(c => ['Pending_Reviewer', 'Under_Review', 'SUBMITTED_FOR_REVIEW'].includes(c.status)),
        recentProofCards: proofCards.slice(0, 8),
      });
    }

    const [
      campaignQueue,
      scanQueue,
      forwardedCampaigns,
      forwardedScans,
      changesRequestedCampaigns,
      changesRequestedScans,
      openProofCards,
      reviewedHistoryCampaigns,
      reviewedHistoryScans
    ] = await Promise.all([
      Campaign.find({
        status: { $in: ['Pending_Reviewer', 'Under_Review', 'Scan_Completed', 'SUBMITTED_FOR_REVIEW', 'Submitted_for_Review', 'Submitted', 'Pending_Admin_Review', 'In_Review'] }
      }).populate('creator', 'name email').sort({ submissionTime: -1, updatedAt: -1 }),
      ComplianceScan.find({
        status: { $in: ['SUBMITTED_FOR_REVIEW', 'Submitted_for_Review', 'Pending_Reviewer', 'PENDING_REVIEWER', 'In_Review', 'NEEDS_REVIEW'] }
      }).populate('submittedBy', 'name email').sort({ updatedAt: -1 }),
      Campaign.find({ status: { $in: ['Pending_Manager_Approval', 'PENDING_MANAGER_APPROVAL'] } }).populate('creator', 'name email'),
      ComplianceScan.find({ status: { $in: ['Pending_Manager_Approval', 'PENDING_MANAGER_APPROVAL'] } }).populate('submittedBy', 'name email'),
      Campaign.find({ status: { $in: ['Changes_Requested', 'CORRECTION_REQUIRED'] } }).populate('creator', 'name email'),
      ComplianceScan.find({ status: { $in: ['CORRECTION_REQUIRED', 'Changes_Requested'] } }).populate('submittedBy', 'name email'),
      ProofCard.find({ status: 'Open' }).sort({ severity: 1, createdAt: -1 }).limit(10),
      Campaign.find({
        status: { $in: ['Pending_Manager_Approval', 'Approved', 'Rejected', 'APPROVED_FOR_PUBLICATION'] }
      }).sort({ updatedAt: -1 }).limit(10),
      ComplianceScan.find({
        status: { $in: ['PENDING_MANAGER_APPROVAL', 'Approved', 'APPROVED', 'APPROVED_FOR_PUBLICATION', 'REJECTED', 'Rejected'] }
      }).sort({ updatedAt: -1 }).limit(10)
    ]);

    // Merge scans submitted for review into reviewQueue if not duplicate
    const reviewQueue = [...campaignQueue];
    const seenNames = new Set(campaignQueue.map(c => c.name));
    for (const s of scanQueue) {
      if (!seenNames.has(s.campaignName)) {
        reviewQueue.push({
          _id: s._id,
          scanId: s.scanId,
          name: s.campaignName,
          description: s.campaignDescription,
          websiteUrl: s.websiteUrl,
          posterUrl: s.posterUrl,
          creator: s.submittedBy || { name: s.auditTrail?.[0]?.performedBy || 'Creator' },
          complianceScore: s.complianceScore,
          criticalIssuesCount: s.criticalCount || 0,
          status: s.status,
          createdAt: s.createdAt,
          isScan: true,
        });
      }
    }

    const totalForwarded = (forwardedCampaigns.length + forwardedScans.length);
    const totalChangesRequested = (changesRequestedCampaigns.length + changesRequestedScans.length);
    const totalReviewed = (reviewedHistoryCampaigns.length + reviewedHistoryScans.length);

    return res.json({
      success: true,
      role: 'Reviewer',
      metrics: {
        assignedCampaignsCount: reviewQueue.length,
        criticalIssuesCount: openProofCards.filter(p => p.severity === 'Critical').length,
        forwardedToManagerCount: totalForwarded,
        changesRequestedCount: totalChangesRequested,
        completedReviewsCount: totalReviewed,
      },
      reviewQueue,
      forwardedToManager: [...forwardedCampaigns, ...forwardedScans],
      changesRequested: [...changesRequestedCampaigns, ...changesRequestedScans],
      openProofCards,
      reviewedHistory: [...reviewedHistoryCampaigns, ...reviewedHistoryScans],
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

