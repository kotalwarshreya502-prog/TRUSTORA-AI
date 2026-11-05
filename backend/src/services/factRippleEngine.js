import { Campaign } from '../models/Campaign.js';
import { CampaignAsset } from '../models/CampaignAsset.js';
import { ProofCard } from '../models/ProofCard.js';
import { Notification } from '../models/Notification.js';
import { logAuditEvent } from './auditLogger.js';

/**
 * Fact Change Ripple Engine
 * When an approved fact (price, date, spec, or claim) is updated,
 * scans all active campaigns, flags affected assets, drops compliance scores,
 * and alerts reviewers and approvers that re-verification is required.
 */
export const propagateFactChangeRipple = async (updatedFact, previousFact, changedByUser) => {
  try {
    const keyword = (previousFact.normalizedValue || previousFact.title || '').trim().toLowerCase();
    if (!keyword) return { affectedCampaignsCount: 0, affectedAssets: [] };

    // Find all assets containing the outdated keyword or fact reference
    const regex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const affectedAssets = await CampaignAsset.find({
      $or: [
        { rawContent: regex },
        { ocrExtractedText: regex },
        { name: regex }
      ]
    }).populate('campaign');

    const affectedCampaignMap = new Map();

    for (const asset of affectedAssets) {
      if (!asset.campaign) continue;
      const cId = asset.campaign._id.toString();
      
      if (!affectedCampaignMap.has(cId)) {
        affectedCampaignMap.set(cId, {
          campaign: asset.campaign,
          assets: []
        });
      }
      affectedCampaignMap.get(cId).assets.push(asset);

      // Create a Proof Card flagging the outdated fact ripple
      await ProofCard.create({
        campaign: asset.campaign._id,
        asset: asset._id,
        title: `Fact Change Ripple: Outdated "${updatedFact.title}" Detected`,
        category: 'fact_ripple_outdated',
        severity: 'Critical',
        channel: asset.channel,
        originalContent: `Referenced outdated fact value: "${previousFact.normalizedValue || previousFact.content}"`,
        detectedProblem: `Source fact was revised by ${changedByUser.name || 'Compliance'}. Current asset still reflects retired version.`,
        explanation: `Claim Passport ${updatedFact.claimPassportId} was updated from v${previousFact.version} to v${updatedFact.version}. This asset requires re-review prior to publication.`,
        approvedSourceId: updatedFact.claimPassportId,
        approvedSourceTitle: updatedFact.title,
        sourceReference: updatedFact.sourceReference,
        confidenceScore: 1.0,
        recommendedCorrection: `Update copy to match revised approved value: "${updatedFact.normalizedValue || updatedFact.content}"`,
        status: 'Open',
      });
    }

    // Update affected campaigns: flag for changes requested / needs review
    for (const [cId, entry] of affectedCampaignMap.entries()) {
      const camp = entry.campaign;
      const prevStatus = camp.status;
      
      if (['Approved', 'Recommended', 'Submitted'].includes(camp.status)) {
        camp.status = 'Changes_Requested';
        camp.prePublishGatePassed = false;
        camp.complianceScore = Math.max(20, camp.complianceScore - 30);
        camp.criticalIssuesCount = (camp.criticalIssuesCount || 0) + entry.assets.length;
        await camp.save();

        // Create alert notification
        await Notification.create({
          userId: camp.creator,
          recipientRole: 'Creator',
          title: `Fact Ripple Alert: ${camp.name}`,
          message: `Claim ${updatedFact.claimPassportId} was updated. ${entry.assets.length} assets require re-verification.`,
          type: 'fact_ripple_alert',
          link: `/campaigns/${camp._id}`,
        });

        await logAuditEvent({
          userId: changedByUser._id || 'SYSTEM',
          userName: changedByUser.name || 'Fact Ripple Engine',
          userRole: changedByUser.role || 'Admin',
          action: 'FACT_RIPPLE_TRIGGERED',
          entityType: 'Campaign',
          entityId: camp._id.toString(),
          previousValue: { status: prevStatus, score: camp.complianceScore + 30 },
          newValue: { status: camp.status, score: camp.complianceScore, updatedFactId: updatedFact.claimPassportId },
          details: `Fact Change Ripple identified ${entry.assets.length} affected assets in campaign "${camp.name}". Status changed to Changes_Requested.`,
          campaignVersion: camp.currentVersion,
        });
      }
    }

    return {
      affectedCampaignsCount: affectedCampaignMap.size,
      affectedAssetsCount: affectedAssets.length,
      affectedCampaigns: Array.from(affectedCampaignMap.values()).map(v => v.campaign.name)
    };
  } catch (error) {
    console.error('[FactRipple Engine Error]:', error);
    return { affectedCampaignsCount: 0, error: error.message };
  }
};

