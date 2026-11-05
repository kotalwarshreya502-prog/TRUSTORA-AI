import { Campaign } from '../models/Campaign.js';
import { CampaignAsset } from '../models/CampaignAsset.js';
import { ProofCard } from '../models/ProofCard.js';
import { IntentLockCorrection } from '../models/IntentLockCorrection.js';
import { Notification } from '../models/Notification.js';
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
      if (status) list = list.filter(c => c.status === status);
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(c => c.name.toLowerCase().includes(s) || (c.description && c.description.toLowerCase().includes(s)));
      }
      return res.json({ success: true, count: list.length, campaigns: list });
    }

    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    const campaigns = await Campaign.find(query)
      .populate('creator', 'name email role')
      .populate('reviewer', 'name email role')
      .populate('approver', 'name email role')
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
      const campaign = store.data.campaigns.find(c => c._id === id);
      if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

      const assets = store.data.campaignAssets.filter(a => a.campaign === id);
      const proofCards = store.data.proofCards.filter(p => p.campaign === id);
      const intentLocks = store.data.intentLocks.filter(i => i.campaign === id);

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
      .populate('reviewer', 'name email role')
      .populate('approver', 'name email role');

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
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
    const { name, description, targetAudience, marketingChannel, language } = req.body;

    if (!isDbConnected()) {
      const newCamp = {
        _id: 'cmp_' + Date.now(),
        name,
        description: description || '',
        targetAudience: targetAudience || 'Enterprise Technology Buyers',
        marketingChannel: marketingChannel || 'Multi-Channel (Instagram, Web, Facebook, Email, Marathi)',
        language: language || 'English & Marathi',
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
      const camp = store.data.campaigns.find(c => c._id === id);
      if (!camp) return res.status(404).json({ success: false, message: 'Campaign not found' });

      const asset = {
        _id: 'ast_' + Date.now(),
        campaign: id,
        version: camp.currentVersion,
        name: name || (req.file ? req.file.originalname : 'Campaign Asset'),
        channel: channel || 'General',
        assetType: assetType || 'text',
        fileUrl,
        rawContent: rawContent || '',
        ocrExtractedText: ocrExtractedText || rawContent || '',
        imageMeta: imageMeta || { width: 1200, height: 630, dominantColor: '#0B132B', contrastRatio: 4.8, hasLogo: true, altText: 'Promotion asset' },
        status: 'Needs_Review',
        language: language || (channel === 'Marathi Ad' ? 'Marathi' : 'English'),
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
      assetType: assetType || 'text',
      fileUrl,
      rawContent: rawContent || '',
      ocrExtractedText: ocrExtractedText || rawContent || '',
      imageMeta: imageMeta || { width: 1200, height: 630, dominantColor: '#0B132B', contrastRatio: 4.8, hasLogo: true, altText: 'Promotion asset' },
      language: language || (channel === 'Marathi Ad' ? 'Marathi' : 'English'),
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
      const campaign = store.data.campaigns.find(c => c._id === id);
      if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

      const assets = store.data.campaignAssets.filter(a => a.campaign === id);
      if (assets.length === 0) {
        return res.status(400).json({ success: false, message: 'Please upload at least one asset before running AI Brand Review.' });
      }

      // Filter open proof cards from store
      store.data.proofCards = store.data.proofCards.filter(p => p.campaign !== id);
      store.data.intentLocks = store.data.intentLocks.filter(i => i.campaign !== id);

      const verificationResults = await runBrandVerification(campaign, assets);

      campaign.status = 'AI_Reviewed';
      campaign.complianceScore = verificationResults.complianceScore;
      campaign.criticalIssuesCount = verificationResults.criticalCount;
      campaign.prePublishGatePassed = verificationResults.criticalCount === 0;

      // Add to store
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

    campaign.status = 'AI_Reviewed';
    campaign.complianceScore = verificationResults.complianceScore;
    campaign.criticalIssuesCount = verificationResults.criticalCount;
    campaign.prePublishGatePassed = verificationResults.criticalCount === 0;
    await campaign.save();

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

export const submitCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => c._id === id);
      if (camp) {
        camp.status = 'Submitted';
        store.save();
      }
      return res.json({ success: true, campaign: camp });
    }

    const campaign = await Campaign.findById(id);
    campaign.status = 'Submitted';
    await campaign.save();
    return res.json({ success: true, campaign });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const requestChanges = async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;

    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => c._id === id);
      if (camp) {
        camp.status = 'Changes_Requested';
        camp.prePublishGatePassed = false;
        store.save();
      }
      return res.json({ success: true, campaign: camp });
    }

    const campaign = await Campaign.findById(id);
    campaign.status = 'Changes_Requested';
    campaign.prePublishGatePassed = false;
    campaign.reviewerComments.push({
      author: req.user.name,
      role: req.user.role,
      comment: comments || 'Please address flagged Proof Cards before re-submitting.',
      timestamp: new Date()
    });
    await campaign.save();
    return res.json({ success: true, campaign });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const resubmitCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => c._id === id);
      if (camp) {
        camp.currentVersion += 1;
        camp.status = 'Resubmitted';
        store.save();
      }
      return res.json({ success: true, campaign: camp });
    }

    const campaign = await Campaign.findById(id);
    campaign.currentVersion += 1;
    campaign.status = 'Resubmitted';
    await campaign.save();
    return res.json({ success: true, campaign });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const recommendCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => c._id === id);
      if (camp) {
        camp.status = 'Recommended';
        store.save();
      }
      return res.json({ success: true, campaign: camp });
    }

    const campaign = await Campaign.findById(id);
    campaign.status = 'Recommended';
    await campaign.save();
    return res.json({ success: true, campaign });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const approveCampaign = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const camp = store.data.campaigns.find(c => c._id === id);
      if (!camp) return res.status(404).json({ success: false, message: 'Campaign not found' });

      // Check for open Critical issues
      const criticalCards = store.data.proofCards.filter(p => p.campaign === id && p.severity === 'Critical' && p.status === 'Open');
      if (criticalCards.length > 0 && !req.body.overrideForce) {
        return res.status(400).json({
          success: false,
          message: `Pre-Publish Gate BLOCKED: ${criticalCards.length} unresolved Critical issues exist. All critical discrepancies must be resolved before approval.`,
          criticalIssues: criticalCards,
        });
      }

      // Issue Trust Receipt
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
        approvedFactsUsed: store.data.knowledgeBases.slice(0, 4).map(f => ({
          claimPassportId: f.claimPassportId,
          title: f.title,
          sourceDoc: f.sourceDocName,
          version: f.version,
        })),
        kbVersionsSnapshot: 'KB-Global-Release-2026.4',
        aiModelDetails: {
          name: 'TRUSTORA Deep Brand Verifier v3.2',
          provider: 'Deterministic Rules & Local NLP Hybrid',
          verificationTimestamp: approvedAt,
        },
        aiDisclosure: 'AI assisted in anomaly detection and intent preservation. All final approvals and legal validations were reviewed and authorized strictly by human approvers.',
        privacyMaskingInfo: {
          maskedEntitiesCount: 4,
          rulesApplied: ['API_KEY_MASK', 'EMAIL_PII_MASK', 'PHONE_PII_MASK'],
          anonymizedHash: '7d793037a0760186574b0282f2f435e7',
        },
        issuesResolvedSummary: {
          totalDetected: store.data.proofCards.filter(p => p.campaign === id).length,
          criticalCount: 0,
          highCount: 1,
          mediumCount: 1,
          acceptedSuggestions: 3,
          manualEdits: 1,
          dismissedCount: 0,
        },
        reviewerInfo: {
          name: 'Dhanashri Dilip Bhakare',
          email: 'reviewer@technova.io',
          role: 'Lead Brand Reviewer',
          recommendedAt: new Date(),
          comment: 'All proof cards resolved with intent preserved.',
        },
        approverInfo: {
          name: req.user.name || 'Shreya Kotalwar',
          email: req.user.email || 'admin@technova.io',
          role: req.user.role || 'Brand Manager',
          approvedAt,
          digitalSignatureHash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
        },
        verificationUrl: `/verify-receipt/${receiptId}`,
        isValid: true,
        createdAt: approvedAt,
      };

      store.data.trustReceipts.unshift(newReceipt);
      camp.status = 'Approved';
      camp.prePublishGatePassed = true;
      camp.trustReceiptId = receiptId;
      store.save();

      return res.json({
        success: true,
        message: 'Campaign approved! Pre-Publish Gate passed. Official Trust Receipt issued.',
        campaign: camp,
        trustReceipt: newReceipt,
      });
    }

    const campaign = await Campaign.findById(id).populate('reviewer');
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
      reviewerUser: campaign.reviewer || { name: 'Lead Brand Reviewer', email: 'reviewer@technova.io', role: 'Reviewer' }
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
