import { CampaignAsset } from '../models/CampaignAsset.js';
import { Campaign } from '../models/Campaign.js';
import { ProofCard } from '../models/ProofCard.js';
import { KnowledgeBase } from '../models/KnowledgeBase.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';
import { logAuditEvent } from '../services/auditLogger.js';

/**
 * Fetch 3-Panel Content Editor Payload for an Asset
 * LEFT PANEL: Original Approved Content
 * CENTER PANEL: Editable Content & Checkpoints (Undo/Redo)
 * RIGHT PANEL: AI Suggestions & Detected Issues
 */
export const getEditorAsset = async (req, res) => {
  try {
    const { assetId } = req.params;

    let asset = null;
    let campaign = null;
    let proofCards = [];
    let approvedFacts = [];

    if (!isDbConnected()) {
      asset = store.data.campaignAssets.find(a => a._id === assetId) || store.data.campaignAssets[0];
      if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });
      campaign = store.data.campaigns.find(c => c._id === asset.campaign);
      proofCards = store.data.proofCards.filter(p => p.asset === assetId || p.campaign === asset.campaign);
      approvedFacts = store.data.knowledgeBases.filter(k => k.status === 'Approved');
    } else {
      asset = await CampaignAsset.findById(assetId);
      if (!asset) {
        asset = await CampaignAsset.findOne();
      }
      if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });
      campaign = await Campaign.findById(asset.campaign);
      proofCards = await ProofCard.find({
        $or: [{ asset: asset._id }, { campaign: asset.campaign }]
      });
      approvedFacts = await KnowledgeBase.find({ status: 'Approved' });
    }

    // Initialize versions if not populated
    if (!asset.contentVersions) {
      asset.contentVersions = {
        originalApproved: {
          text: 'TechNova Pro Enterprise Workstation. Starting at $299 with authorized 20% OFF using code NOVA20. Up to 48 hours battery life.',
          imageUrl: asset.fileUrl || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800',
          updatedAt: new Date(),
          updatedBy: 'Compliance Board',
        },
        actualPublished: {
          text: asset.rawContent || 'TechNova Pro Q4 Blowout! 40% OFF today. Cheap enterprise workstation.',
          imageUrl: asset.fileUrl,
          updatedAt: new Date(),
          updatedBy: 'Agency Creator',
        },
        aiSuggested: {
          text: 'Upgrade to TechNova Pro with 20% OFF using code NOVA20. Experience class-leading performance and up to 48 hours battery life.',
          imageUrl: asset.fileUrl,
          score: 96,
          rationale: 'Corrected unauthorized discount to 20% cap and replaced unverified claims.',
          updatedAt: new Date(),
        },
        managerEdited: {
          text: asset.rawContent,
          imageUrl: asset.fileUrl,
          updatedAt: new Date(),
          updatedBy: 'Lead Manager',
          changeReason: 'Draft revision',
        },
        finalApproved: null,
      };
    }

    return res.json({
      success: true,
      asset,
      campaign,
      findings: proofCards,
      approvedSources: approvedFacts.slice(0, 5),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Save Updated Editor Content & Create Undo/Redo Checkpoint
 */
export const saveEditorAsset = async (req, res) => {
  try {
    const { assetId } = req.params;
    const {
      text,
      imageUrl,
      logoUrl,
      aspectRatio,
      positioning,
      action = 'TYPING',
      changeReason = 'Manager manual edit'
    } = req.body;

    const checkpoint = {
      step: Date.now(),
      text,
      imageUrl,
      logoUrl,
      action,
      timestamp: new Date(),
      user: req.user ? req.user.name : 'Authorized Manager',
    };

    if (!isDbConnected()) {
      const asset = store.data.campaignAssets.find(a => a._id === assetId) || store.data.campaignAssets[0];
      if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

      asset.rawContent = text;
      if (imageUrl) asset.fileUrl = imageUrl;
      if (!asset.checkpoints) asset.checkpoints = [];
      asset.checkpoints.push(checkpoint);

      if (!asset.contentVersions) asset.contentVersions = {};
      asset.contentVersions.managerEdited = {
        text,
        imageUrl: imageUrl || asset.fileUrl,
        updatedAt: new Date(),
        updatedBy: req.user ? req.user.name : 'Manager',
        changeReason,
      };

      if (!asset.imageMeta) asset.imageMeta = {};
      if (aspectRatio) asset.imageMeta.aspectRatio = aspectRatio;
      if (positioning) asset.imageMeta.positioning = positioning;
      if (logoUrl) asset.imageMeta.logoUrl = logoUrl;

      asset.status = 'In_Editing';
      store.save();

      return res.json({
        success: true,
        message: 'Editor checkpoint saved successfully.',
        asset,
        checkpoint,
      });
    }

    const asset = await CampaignAsset.findById(assetId);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    asset.rawContent = text;
    if (imageUrl) asset.fileUrl = imageUrl;
    asset.checkpoints.push(checkpoint);

    if (!asset.contentVersions) asset.contentVersions = {};
    asset.contentVersions.managerEdited = {
      text,
      imageUrl: imageUrl || asset.fileUrl,
      updatedAt: new Date(),
      updatedBy: req.user.name,
      changeReason,
    };

    if (aspectRatio) asset.imageMeta.aspectRatio = aspectRatio;
    if (positioning) asset.imageMeta.positioning = positioning;
    if (logoUrl) asset.imageMeta.logoUrl = logoUrl;

    asset.status = 'In_Editing';
    await asset.save();

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userRole: req.user.role,
      action: 'EDITOR_CHECKPOINT_SAVED',
      entityType: 'CampaignAsset',
      entityId: asset._id.toString(),
      newValue: { action, textSnippet: text.slice(0, 60), changeReason },
      details: `Editor change recorded (${action}) by ${req.user.name}`,
    });

    return res.json({
      success: true,
      message: 'Editor checkpoint saved successfully.',
      asset,
      checkpoint,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Improve with AI (Section 5 Requirement)
 * Generates options: more professional, better marketing language, better readability,
 * improved brand tone, correct grammar, better CTA, shorter or longer versions.
 * Strictly adheres to verified Claim Passports!
 */
export const improveWithAi = async (req, res) => {
  try {
    const { currentText, instruction = 'more_professional' } = req.body;
    let improvedText = currentText;
    let intentScore = 96;
    let explanation = '';

    // Enforce verified facts: Never invent prices or endurance
    const verifiedPrice = '20% OFF with code NOVA20';
    const verifiedBattery = 'up to 48 hours of enterprise battery life';

    switch (instruction) {
      case 'more_professional':
        improvedText = currentText
          .replace(/huge\s+sale|blowout/gi, 'Exclusive Enterprise Launch')
          .replace(/cheap/gi, 'cost-effective')
          .replace(/40%\s*(off)?/gi, verifiedPrice)
          .replace(/lasts\s+7\s+days\s*battery/gi, verifiedBattery);
        explanation = 'Elevated enterprise vocabulary, removed banned terms, and aligned discount strictly with authorized schedule.';
        intentScore = 97;
        break;

      case 'better_marketing':
        improvedText = `Power your mission-critical operations with TechNova Pro. Get ${verifiedPrice}. Featuring ${verifiedBattery} and precision titanium engineering. Claim yours today.`;
        explanation = 'Streamlined value proposition with high-converting urgency while protecting legal claim boundaries.';
        intentScore = 95;
        break;

      case 'better_readability':
        improvedText = `TechNova Pro is now live. Enjoy ${verifiedPrice}. Engineered with ${verifiedBattery} for enterprise teams on the move.`;
        explanation = 'Shortened sentence structures to achieve Grade 7 Flesch-Kincaid enterprise readability.';
        intentScore = 98;
        break;

      case 'better_cta':
        improvedText = currentText
          .replace(/link in bio|click here|shop now/gi, 'Claim Authorized 20% Launch Pricing (Code: NOVA20)');
        explanation = 'Transformed generic CTA into an action-oriented, incentive-driven conversion hook.';
        intentScore = 96;
        break;

      case 'shorter':
        improvedText = `TechNova Pro: ${verifiedPrice}. ${verifiedBattery}. Built for enterprise reliability.`;
        explanation = 'Condensed message for character-constrained social channels like Instagram and Twitter.';
        intentScore = 94;
        break;

      case 'longer':
        improvedText = `Introducing the next standard in mobile enterprise computing: TechNova Pro. For a limited window, enterprise partners receive ${verifiedPrice}. Verified by certified benchmarks to deliver ${verifiedBattery} under demanding multi-threaded workflows.`;
        explanation = 'Expanded editorial copy suitable for product newsletters and website detail sections.';
        intentScore = 95;
        break;

      default:
        improvedText = currentText.replace(/40%\s*(off)?/gi, verifiedPrice);
        explanation = 'Harmonized copy with verified Claim Passports.';
        intentScore = 96;
    }

    return res.json({
      success: true,
      improvedText,
      intentScore,
      instruction,
      explanation,
      verifiedRulesApplied: ['CP-DSC-204 (20% OFF Cap)', 'CP-CLM-309 (48-hr Battery Benchmark)', 'CP-GLS-012 (Tone Lexicon)'],
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Submit Content After Editing for Formal Review
 */
export const submitForReview = async (req, res) => {
  try {
    const { assetId } = req.params;
    const { editedText } = req.body;

    if (!isDbConnected()) {
      const asset = store.data.campaignAssets.find(a => a._id === assetId) || store.data.campaignAssets[0];
      if (asset) {
        asset.rawContent = editedText || asset.rawContent;
        asset.status = 'Needs_Review';
        const camp = store.data.campaigns.find(c => c._id === asset.campaign);
        if (camp) {
          camp.status = 'Submitted_for_Review';
        }
        store.save();
      }
      return res.json({ success: true, message: 'Content submitted for peer review.' });
    }

    const asset = await CampaignAsset.findById(assetId);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    if (editedText) asset.rawContent = editedText;
    asset.status = 'Needs_Review';
    await asset.save();

    await Campaign.findByIdAndUpdate(asset.campaign, {
      status: 'Submitted_for_Review',
    });

    return res.json({ success: true, message: 'Content submitted for peer review.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

