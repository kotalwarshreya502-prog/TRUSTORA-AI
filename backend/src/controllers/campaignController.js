import { Campaign } from '../models/Campaign.js';
import { CampaignAsset } from '../models/CampaignAsset.js';
import { ProofCard } from '../models/ProofCard.js';
import { IntentLockCorrection } from '../models/IntentLockCorrection.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';
import { runBrandVerification } from '../services/aiVerificationEngine.js';
import { issueTrustReceipt } from '../services/trustReceiptService.js';
import { logAuditEvent } from '../services/auditLogger.js';

export const getCampaigns = async (req, res) => {
  try {
    const { status, search } = req.query;

    if (!isDbConnected()) {
      let list = [...store.data.campaigns];
      // Role visibility: Creator only sees own campaigns unless Admin/Manager/Reviewer
      if (req.user && req.user.role === 'Creator') {
        list = list.filter(c => String(c.creator) === String(req.user._id));
      } else if (req.user && req.user.role === 'Reviewer') {
        list = list.filter(c => String(c.assignedReviewer) === String(req.user._id) || c.status !== 'Draft');
      }

      if (status) list = list.filter(c => c.status === status);
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(c => c.name.toLowerCase().includes(s) || (c.description && c.description.toLowerCase().includes(s)));
      }
      return res.json({ success: true, count: list.length, campaigns: list });
    }

    const query = {};
    // Role visibility: Creator only sees own campaigns
    if (req.user && req.user.role === 'Creator') {
      query.creator = req.user._id;
    } else if (req.user && req.user.role === 'Reviewer') {
      query.$or = [
        { assignedReviewer: req.user._id },
        { status: { $in: ['Pending_Reviewer', 'Under_Review', 'Submitted_for_Review', 'Submitted'] } }
      ];
    }

    if (status) query.status = status;
    if (search) {
      query.$and = [
        {
          $or: [
            { name: new RegExp(search, 'i') },
            { description: new RegExp(search, 'i') }
          ]
        }
      ];
    }

    const campaigns = await Campaign.find(query)
      .populate('creator', 'name email role')
      .populate('assignedReviewer', 'name email role')
      .populate('managerApprover', 'name email role')
      .sort({ updatedAt: -1 });

    return res.json({ success: true, count: campaigns.length, campaigns });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCampaignById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const campaign = store.data.campaigns.find(c => String(c._id) === String(id));
      if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

      const assets = store.data.campaignAssets.filter(a => String(a.campaign) === String(id));
      const proofCards = store.data.proofCards.filter(p => String(p.campaign) === String(id));
      const intentLocks = store.data.intentLocks.filter(i => String(i.campaign) === String(id));

      return res.json({
        success: true,
        campaign,
        assets,
        proofCards,
        intentLocks,
      });
    }

    const campaign = await Campaign.findById(id)
      .populate('creator', 'name email role')
      .populate('assignedReviewer', 'name email role')
      .populate('managerApprover', 'name email role');

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    // Role security check
    if (req.user.role === 'Creator' && String(campaign.creator?._id || campaign.creator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Unauthorized: You can only view your own campaigns.' });
    }

    const assets = await CampaignAsset.find({
      campaign: campaign._id,
      version: campaign.currentVersion,
    }).sort({ createdAt: 1 });

    const proofCards = await ProofCard.find({ campaign: campaign._id }).sort({ severity: 1 });
    const intentLocks = await IntentLockCorrection.find({ campaign: campaign._id });

    return res.json({
      success: true,
      campaign,
      assets,
      proofCards,
      intentLocks,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createCampaign = async (req, res) => {
  try {
    const { name, description, targetAudience, marketingChannel, language, websiteUrl } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Campaign name is required.' });
    }

    if (!isDbConnected()) {
      const newCamp = {
        _id: 'cmp_' + Date.now(),
        name,
        description: description || '',
        targetAudience: targetAudience || 'Enterprise Technology Buyers',
        marketingChannel: marketingChannel || 'Multi-Channel (Instagram, Web, Facebook, Email, Marathi)',
        language: language || 'English & Marathi',
        websiteUrl: websiteUrl || '',
        status: 'Draft',
        complianceScore: 100,
        criticalIssuesCount: 0,
        prePublishGatePassed: false,
        currentVersion: 1,
        creator: req.user._id,
        versions: [{
          versionNumber: 1,
          createdAt: new Date(),
          createdBy: req.user.name,
          changeSummary: 'Initial campaign draft created',
          complianceScore: 100,
          assetsCount: 0,
        }],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      store.data.campaigns.unshift(newCamp);
      store.save();

      return res.status(201).json({ success: true, campaign: newCamp });
    }

    const campaign = await Campaign.create({
      name,
      description,
      targetAudience: targetAudience || 'Enterprise Technology Buyers & Decision Makers',
      marketingChannel: marketingChannel || 'Multi-Channel (Instagram, Web, Facebook, Email, Marathi)',
      language: language || 'English & Marathi',
      websiteUrl: websiteUrl || '',
      status: 'Draft',
      creator: req.user._id,
      currentVersion: 1,
      versions: [{
        versionNumber: 1,
        createdAt: new Date(),
        createdBy: req.user.name,
        changeSummary: 'Initial campaign draft created',
        complianceScore: 100,
        assetsCount: 0,
      }]
    });

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'Campaign_Management',
      action: 'CAMPAIGN_CREATED',
      entityType: 'Campaign',
      entityId: campaign._id.toString(),
      campaignId: campaign._id.toString(),
      newValue: { name: campaign.name, status: 'Draft' },
      details: `Creator ${req.user.name} created campaign "${campaign.name}".`,
    });

    return res.status(201).json({ success: true, campaign });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const addAsset = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, channel, assetType, rawContent, ocrExtractedText, imageMeta, language } = req.body;
    let fileUrl = req.file ? `/uploads/${req.file.filename}` : (req.body.fileUrl || '');

    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => String(c._id) === String(id));
      if (!camp) return res.status(404).json({ success: false, message: 'Campaign not found' });

      const asset = {
        _id: 'ast_' + Date.now(),
        campaign: id,
        version: camp.currentVersion,
        name: name || (req.file ? req.file.originalname : 'Campaign Asset'),
        channel: channel || 'General',
        assetType: assetType || 'image',
        fileUrl,
        rawContent: rawContent || '',
        ocrExtractedText: ocrExtractedText || rawContent || '',
        imageMeta: imageMeta || { width: 1200, height: 630, dominantColor: '#0B132B' },
        status: 'Needs_Review',
        language: language || 'English',
        createdAt: new Date(),
      };
      store.data.campaignAssets.push(asset);
      store.save();
      return res.status(201).json({ success: true, asset });
    }

    const campaign = await Campaign.findById(id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    const asset = await CampaignAsset.create({
      campaign: campaign._id,
      version: campaign.currentVersion,
      name: name || (req.file ? req.file.originalname : 'Campaign Asset'),
      channel: channel || 'General',
      assetType: assetType || 'image',
      fileUrl,
      rawContent: rawContent || '',
      ocrExtractedText: ocrExtractedText || rawContent || '',
      imageMeta: imageMeta || { width: 1200, height: 630, dominantColor: '#0B132B' },
      language: language || 'English',
    });

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'Asset_Management',
      action: 'ASSET_UPLOADED',
      entityType: 'CampaignAsset',
      entityId: asset._id.toString(),
      campaignId: campaign._id.toString(),
      details: `Uploaded asset "${asset.name}" for campaign "${campaign.name}" v${campaign.currentVersion}.`,
    });

    return res.status(201).json({ success: true, asset });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const runAiReview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const campaign = store.data.campaigns.find(c => String(c._id) === String(id));
      if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

      const assets = store.data.campaignAssets.filter(a => String(a.campaign) === String(id));
      if (assets.length === 0) {
        return res.status(400).json({ success: false, message: 'Please upload at least one asset before running AI Brand Review.' });
      }

      store.data.proofCards = store.data.proofCards.filter(p => String(p.campaign) !== String(id));
      store.data.intentLocks = store.data.intentLocks.filter(i => String(i.campaign) !== String(id));

      const verificationResults = await runBrandVerification(campaign, assets);

      campaign.status = 'Scan_Completed';
      campaign.complianceScore = verificationResults.complianceScore;
      campaign.criticalIssuesCount = verificationResults.criticalCount;
      campaign.prePublishGatePassed = verificationResults.criticalCount === 0;

      store.data.proofCards.push(...verificationResults.proofCards);
      store.data.intentLocks.push(...verificationResults.intentLockCorrections);
      store.save();

      return res.json({
        success: true,
        complianceScore: verificationResults.complianceScore,
        criticalCount: verificationResults.criticalCount,
        proofCards: verificationResults.proofCards,
        intentLocks: verificationResults.intentLockCorrections,
        maskedStats: verificationResults.maskedStats,
      });
    }

    const campaign = await Campaign.findById(id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    const assets = await CampaignAsset.find({ campaign: campaign._id, version: campaign.currentVersion });
    if (assets.length === 0) {
      return res.status(400).json({ success: false, message: 'Please upload at least one asset before running AI Brand Review.' });
    }

    await ProofCard.deleteMany({ campaign: campaign._id });
    await IntentLockCorrection.deleteMany({ campaign: campaign._id });

    const verificationResults = await runBrandVerification(campaign, assets);

    campaign.status = 'Scan_Completed';
    campaign.complianceScore = verificationResults.complianceScore;
    campaign.criticalIssuesCount = verificationResults.criticalCount;
    campaign.prePublishGatePassed = verificationResults.criticalCount === 0;
    await campaign.save();

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'AI_Review',
      action: 'AI_REVIEW_COMPLETED',
      entityType: 'Campaign',
      entityId: campaign._id.toString(),
      campaignId: campaign._id.toString(),
      details: `AI Brand Review completed for "${campaign.name}". Score: ${verificationResults.complianceScore}%, Critical issues: ${verificationResults.criticalCount}.`,
    });

    return res.json({
      success: true,
      complianceScore: verificationResults.complianceScore,
      criticalCount: verificationResults.criticalCount,
      proofCards: verificationResults.proofCards,
      intentLocks: verificationResults.intentLockCorrections,
      maskedStats: verificationResults.maskedStats,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * STEP 1: Creator Submits Campaign -> Status: Pending_Admin_Review
 * Creator submits campaign to Admin Approval Gate before reviewer assignment
 */
export const submitCampaign = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => String(c._id) === String(id));
      if (!camp) return res.status(404).json({ success: false, message: 'Campaign not found' });

      camp.status = 'Pending_Admin_Review';
      camp.submissionTime = new Date();
      store.save();

      return res.json({
        success: true,
        message: 'Campaign submitted to Admin Approval Gate for verification!',
        campaign: camp
      });
    }

    const campaign = await Campaign.findById(id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    campaign.status = 'Pending_Admin_Review';
    campaign.submissionTime = new Date();
    await campaign.save();

    // Create Notification for Admin
    await Notification.create({
      recipientRole: 'Admin',
      title: 'New Campaign at Admin Approval Gate',
      message: `Creator ${req.user.name} submitted "${campaign.name}". Pending Admin gate verification.`,
      type: 'campaign_submitted',
      campaignId: campaign._id.toString(),
      link: `/admin/dashboard`,
    });

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'Workflow',
      action: 'CAMPAIGN_SUBMITTED_TO_ADMIN',
      entityType: 'Campaign',
      entityId: campaign._id.toString(),
      campaignId: campaign._id.toString(),
      details: `Creator ${req.user.name} submitted campaign "${campaign.name}" to Admin Approval Gate.`,
    });

    return res.json({
      success: true,
      message: 'Campaign submitted to Admin Approval Gate successfully!',
      campaign
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * STEP 1B: Admin Approves Gate -> Assigns Reviewer -> Status: Pending_Reviewer
 */
export const adminApproveCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewerId } = req.body;

    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => String(c._id) === String(id));
      if (!camp) return res.status(404).json({ success: false, message: 'Campaign not found' });

      const reviewer = store.data.users.find(u => u.role === 'Reviewer');
      camp.status = 'Pending_Reviewer';
      if (reviewer) camp.assignedReviewer = reviewer._id;
      store.save();

      return res.json({
        success: true,
        message: 'Admin gate approved! Campaign assigned to Reviewer.',
        campaign: camp
      });
    }

    const campaign = await Campaign.findById(id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    let reviewer = null;
    if (reviewerId) {
      reviewer = await User.findById(reviewerId);
    }
    if (!reviewer) {
      reviewer = await User.findOne({ role: 'Reviewer', isActive: true }) || await User.findOne({ role: 'Admin' });
    }

    campaign.status = 'Pending_Reviewer';
    if (reviewer) campaign.assignedReviewer = reviewer._id;
    await campaign.save();

    if (reviewer) {
      await Notification.create({
        userId: reviewer._id,
        recipientRole: 'Reviewer',
        title: 'New Campaign Assigned for Compliance Review',
        message: `Admin approved gate for "${campaign.name}". Assigned to you for compliance check.`,
        type: 'campaign_assigned',
        campaignId: campaign._id.toString(),
        link: `/reviewer/dashboard`,
      });
    }

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'Workflow',
      action: 'ADMIN_GATE_APPROVED',
      entityType: 'Campaign',
      entityId: campaign._id.toString(),
      campaignId: campaign._id.toString(),
      details: `Admin ${req.user.name} approved gate for "${campaign.name}". Dispatched to Reviewer ${reviewer ? reviewer.name : 'Queue'}.`,
    });

    return res.json({
      success: true,
      message: 'Admin gate verification passed. Dispatched to Reviewer Queue.',
      campaign
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * STEP 2: Reviewer/Manager Requests Changes -> Status: Changes_Requested -> Creator Notified
 */
export const requestChanges = async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;

    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => String(c._id) === String(id));
      if (!camp) return res.status(404).json({ success: false, message: 'Campaign not found' });

      camp.status = 'Changes_Requested';
      camp.prePublishGatePassed = false;
      camp.reviewerComments = camp.reviewerComments || [];
      camp.reviewerComments.push({
        author: req.user.name,
        role: req.user.role,
        comment: comments || 'Please resolve flagged proof cards and adjust claims.',
        timestamp: new Date()
      });
      store.save();
      return res.json({ success: true, message: 'Changes requested from Creator.', campaign: camp });
    }

    const campaign = await Campaign.findById(id).populate('creator');
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    campaign.status = 'Changes_Requested';
    campaign.prePublishGatePassed = false;
    campaign.reviewerComments.push({
      author: req.user.name,
      role: req.user.role,
      comment: comments || 'Please address flagged Proof Cards before re-submitting.',
      timestamp: new Date()
    });
    await campaign.save();

    // Notify Creator
    if (campaign.creator) {
      await Notification.create({
        userId: campaign.creator._id || campaign.creator,
        recipientRole: 'Creator',
        title: 'Changes Requested on Your Campaign',
        message: `${req.user.role} ${req.user.name} requested changes on "${campaign.name}": "${comments || 'Review comments attached'}"`,
        type: 'changes_requested',
        campaignId: campaign._id.toString(),
        link: `/dashboard/campaigns/${campaign._id}`,
      });
    }

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'Workflow',
      action: 'CHANGES_REQUESTED',
      entityType: 'Campaign',
      entityId: campaign._id.toString(),
      campaignId: campaign._id.toString(),
      details: `${req.user.role} ${req.user.name} requested changes on campaign "${campaign.name}".`,
    });

    return res.json({ success: true, message: 'Changes requested successfully.', campaign });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * STEP 2b: Reviewer Forwards to Manager with Recommendation -> Status: Pending_Manager_Approval
 * Reviewer CANNOT approve! Only forwards to Manager.
 */
export const forwardToManager = async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;

    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => String(c._id) === String(id));
      if (!camp) return res.status(404).json({ success: false, message: 'Campaign not found' });

      camp.status = 'Pending_Manager_Approval';
      camp.reviewRecommendation = {
        recommendedBy: req.user._id,
        recommendedAt: new Date(),
        comment: comments || 'Compliance checks verified. Recommended for Manager sign-off.',
      };
      store.save();
      return res.json({
        success: true,
        message: 'Campaign verified and forwarded to Manager for final approval decision.',
        campaign: camp
      });
    }

    const campaign = await Campaign.findById(id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    campaign.status = 'Pending_Manager_Approval';
    campaign.reviewRecommendation = {
      recommendedBy: req.user._id,
      recommendedAt: new Date(),
      comment: comments || 'Compliance checks verified. Recommended for Manager sign-off.',
    };
    await campaign.save();

    // Notify all Managers & Admins
    const managers = await User.find({ role: { $in: ['Manager', 'Admin'] }, isActive: true });
    for (const m of managers) {
      await Notification.create({
        userId: m._id,
        recipientRole: 'Manager',
        title: 'Campaign Ready for Manager Final Decision',
        message: `Reviewer ${req.user.name} recommended campaign "${campaign.name}" for final sign-off.`,
        type: 'campaign_recommended',
        campaignId: campaign._id.toString(),
        link: `/dashboard/campaigns/${campaign._id}`,
      });
    }

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'Workflow',
      action: 'FORWARDED_TO_MANAGER',
      entityType: 'Campaign',
      entityId: campaign._id.toString(),
      campaignId: campaign._id.toString(),
      details: `Reviewer ${req.user.name} recommended campaign "${campaign.name}" and forwarded to Manager.`,
    });

    return res.json({
      success: true,
      message: 'Campaign verified and forwarded to Manager for final approval decision.',
      campaign
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * STEP 3a: Manager Approves Campaign -> Generates Trust Receipt -> Status: Approved
 * STRICT AUTHORIZATION: Only Manager or Admin!
 */
export const approveCampaign = async (req, res) => {
  try {
    const { id } = req.params;

    if (!['Manager', 'Admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only an authorized Manager or Admin can make the final approval decision.'
      });
    }

    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => String(c._id) === String(id));
      if (!camp) return res.status(404).json({ success: false, message: 'Campaign not found' });

      // Check critical issues
      const criticalCards = store.data.proofCards.filter(p => String(p.campaign) === String(id) && p.severity === 'Critical' && p.status === 'Open');
      if (criticalCards.length > 0 && !req.body.overrideForce) {
        return res.status(400).json({
          success: false,
          message: `Pre-Publish Gate BLOCKED: ${criticalCards.length} unresolved Critical issues exist. All critical discrepancies must be resolved before approval.`,
          criticalIssues: criticalCards,
        });
      }

      const randomSuffix = Math.floor(10000 + Math.random() * 90000);
      const receiptId = `TR-${new Date().getFullYear()}-${randomSuffix}`;
      const approvedAt = new Date();

      const newReceipt = {
        _id: 'rcp_' + Date.now(),
        receiptId,
        campaign: camp._id,
        campaignName: camp.name,
        campaignVersion: camp.currentVersion,
        truthDnaHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        tamperProofHash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        prevReceiptHash: '0000000000000000000000000000000000000000000000000000000000000000',
        approvedFactsUsed: store.data.knowledgeBases.slice(0, 4),
        aiDisclosure: 'AI assisted in anomaly detection and intent preservation. Final approval authorized strictly by human Manager.',
        approverInfo: {
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          approvedAt,
        },
        verificationUrl: `/verify-receipt/${receiptId}`,
        isValid: true,
        createdAt: approvedAt,
      };

      store.data.trustReceipts.unshift(newReceipt);
      camp.status = 'Approved';
      camp.prePublishGatePassed = true;
      camp.trustReceiptId = receiptId;
      camp.managerApprover = req.user._id;
      store.save();

      return res.json({
        success: true,
        message: 'Campaign approved! Pre-Publish Gate passed. Official Trust Receipt issued.',
        campaign: camp,
        trustReceipt: newReceipt,
      });
    }

    const campaign = await Campaign.findById(id).populate('assignedReviewer').populate('creator');
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    const criticalProofCards = await ProofCard.find({
      campaign: campaign._id,
      severity: 'Critical',
      status: 'Open',
    });

    if (criticalProofCards.length > 0 && !req.body.overrideForce) {
      return res.status(400).json({
        success: false,
        message: `Pre-Publish Gate BLOCKED: ${criticalProofCards.length} unresolved Critical issues exist. All critical discrepancies must be resolved before approval.`,
        criticalIssues: criticalProofCards,
      });
    }

    const receipt = await issueTrustReceipt({
      campaignId: campaign._id,
      approverUser: req.user,
      reviewerUser: campaign.assignedReviewer || { name: 'Lead Brand Reviewer', email: 'reviewer@technova.io', role: 'Reviewer' }
    });

    campaign.status = 'Approved';
    campaign.prePublishGatePassed = true;
    campaign.managerApprover = req.user._id;
    campaign.trustReceiptId = receipt.receiptId;
    campaign.managerDecision = {
      decidedBy: req.user._id,
      decidedAt: new Date(),
      decision: 'Approved',
      comment: req.body.comment || 'Campaign fully approved and validated for publication.',
    };
    await campaign.save();

    // Notify Creator
    if (campaign.creator) {
      await Notification.create({
        userId: campaign.creator._id || campaign.creator,
        recipientRole: 'Creator',
        title: 'Campaign Approved! Trust Receipt Issued',
        message: `Manager ${req.user.name} gave final approval to "${campaign.name}". Trust Receipt ${receipt.receiptId} is now available.`,
        type: 'campaign_approved',
        campaignId: campaign._id.toString(),
        link: `/dashboard/trust-receipts`,
      });
    }

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'Approval',
      action: 'CAMPAIGN_APPROVED',
      entityType: 'Campaign',
      entityId: campaign._id.toString(),
      campaignId: campaign._id.toString(),
      details: `Manager ${req.user.name} gave final approval to campaign "${campaign.name}" v${campaign.currentVersion}. Trust Receipt ${receipt.receiptId} generated.`,
    });

    return res.json({
      success: true,
      message: 'Campaign approved! Pre-Publish Gate passed. Official Trust Receipt issued.',
      campaign,
      trustReceipt: receipt,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * STEP 3b: Manager Rejects Campaign -> Status: Rejected -> Creator Notified
 * STRICT AUTHORIZATION: Only Manager or Admin!
 */
export const rejectCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, comment } = req.body;

    if (!['Manager', 'Admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only an authorized Manager or Admin can reject a campaign.'
      });
    }

    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => String(c._id) === String(id));
      if (!camp) return res.status(404).json({ success: false, message: 'Campaign not found' });

      camp.status = 'Rejected';
      camp.rejectionReason = reason || comment || 'Brand compliance standards not met.';
      camp.prePublishGatePassed = false;
      camp.managerApprover = req.user._id;
      store.save();
      return res.json({ success: true, message: 'Campaign rejected.', campaign: camp });
    }

    const campaign = await Campaign.findById(id).populate('creator');
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    campaign.status = 'Rejected';
    campaign.rejectionReason = reason || comment || 'Brand compliance standards not met.';
    campaign.prePublishGatePassed = false;
    campaign.managerApprover = req.user._id;
    campaign.managerDecision = {
      decidedBy: req.user._id,
      decidedAt: new Date(),
      decision: 'Rejected',
      reason: campaign.rejectionReason,
      comment: comment || '',
    };
    await campaign.save();

    // Notify Creator
    if (campaign.creator) {
      await Notification.create({
        userId: campaign.creator._id || campaign.creator,
        recipientRole: 'Creator',
        title: 'Campaign Rejected by Manager',
        message: `Manager ${req.user.name} rejected campaign "${campaign.name}". Reason: ${campaign.rejectionReason}`,
        type: 'campaign_rejected',
        campaignId: campaign._id.toString(),
        link: `/dashboard/campaigns/${campaign._id}`,
      });
    }

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'Approval',
      action: 'CAMPAIGN_REJECTED',
      entityType: 'Campaign',
      entityId: campaign._id.toString(),
      campaignId: campaign._id.toString(),
      details: `Manager ${req.user.name} rejected campaign "${campaign.name}". Reason: ${campaign.rejectionReason}`,
    });

    return res.json({ success: true, message: 'Campaign has been rejected.', campaign });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * STEP 4: Creator Resubmits Revised Campaign -> Increments Version -> Status: Pending_Reviewer
 */
export const resubmitCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const { changeSummary } = req.body;

    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => String(c._id) === String(id));
      if (!camp) return res.status(404).json({ success: false, message: 'Campaign not found' });

      camp.currentVersion += 1;
      camp.status = 'Pending_Reviewer';
      camp.versions = camp.versions || [];
      camp.versions.push({
        versionNumber: camp.currentVersion,
        createdAt: new Date(),
        createdBy: req.user.name,
        changeSummary: changeSummary || `Revision v${camp.currentVersion} created by Creator`,
        complianceScore: camp.complianceScore,
      });
      store.save();
      return res.json({ success: true, message: `Campaign revised to v${camp.currentVersion} and resubmitted!`, campaign: camp });
    }

    const campaign = await Campaign.findById(id).populate('assignedReviewer');
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    if (req.user.role === 'Creator' && String(campaign.creator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Unauthorized: Only the campaign creator can resubmit.' });
    }

    campaign.currentVersion += 1;
    campaign.status = 'Pending_Reviewer';
    campaign.versions.push({
      versionNumber: campaign.currentVersion,
      createdAt: new Date(),
      createdBy: req.user.name,
      changeSummary: changeSummary || `Revision v${campaign.currentVersion} submitted addressing feedback`,
      complianceScore: campaign.complianceScore,
    });
    await campaign.save();

    // Notify Reviewer
    if (campaign.assignedReviewer) {
      await Notification.create({
        userId: campaign.assignedReviewer._id || campaign.assignedReviewer,
        recipientRole: 'Reviewer',
        title: 'Revised Campaign Resubmitted',
        message: `Creator ${req.user.name} submitted revision v${campaign.currentVersion} for "${campaign.name}".`,
        type: 'campaign_submitted',
        campaignId: campaign._id.toString(),
        link: `/dashboard/campaigns/${campaign._id}`,
      });
    }

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'Workflow',
      action: 'CAMPAIGN_RESUBMITTED',
      entityType: 'Campaign',
      entityId: campaign._id.toString(),
      campaignId: campaign._id.toString(),
      details: `Creator ${req.user.name} resubmitted campaign "${campaign.name}" as revision v${campaign.currentVersion}.`,
    });

    return res.json({
      success: true,
      message: `Campaign revised to v${campaign.currentVersion} and resubmitted for review!`,
      campaign
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
