import { ComplianceScan } from '../models/ComplianceScan.js';
import { IntentLockCorrection } from '../models/IntentLockCorrection.js';
import { Campaign } from '../models/Campaign.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';
import { logAuditEvent } from '../services/auditLogger.js';

export const getIntentLocks = async (req, res) => {
  try {
    const { status, campaignId } = req.query;

    let scans = [];
    let dbIntentLocks = [];

    if (isDbConnected()) {
      const scanQuery = {
        $or: [
          { processingStatus: { $in: ['COMPLETED', 'PARTIALLY_COMPLETED'] } },
          { 'proofCards.0': { $exists: true } }
        ]
      };
      scans = await ComplianceScan.find(scanQuery).sort({ createdAt: -1 }).lean();

      try {
        const ilQuery = {};
        if (status) ilQuery.status = status;
        if (campaignId) ilQuery.campaign = campaignId;
        dbIntentLocks = await IntentLockCorrection.find(ilQuery)
          .populate('campaign', 'name websiteUrl')
          .sort({ createdAt: -1 })
          .lean();
      } catch (ilErr) {
        // non-fatal
      }
    } else {
      scans = (store.data.scans || []).filter(s =>
        s.processingStatus === 'COMPLETED' || (s.proofCards && s.proofCards.length > 0)
      );
      dbIntentLocks = store.data.intentLocks || [];
    }

    // Build intent-lock suggestions from proof cards
    let suggestions = [];
    const seenCompositeIds = new Set();

    // 1. From ComplianceScans
    for (const scan of scans) {
      for (const card of (scan.proofCards || [])) {
        const compositeId = `${scan.scanId}__${card.issueId}`;
        seenCompositeIds.add(compositeId);

        const suggestion = {
          _id: compositeId,
          scanId: scan.scanId,
          companyName: scan.companyName,
          campaignName: scan.campaignName,
          issueId: card.issueId,
          title: card.title,
          category: card.category || 'compliance_mismatch',
          severity: card.severity || 'Medium',
          originalContent: card.extractedPosterText || card.posterEvidence?.text || card.title,
          suggestedCorrection: card.suggestedCorrection || '',
          userEditedContent: card.suggestedCorrection || '',
          explanation: card.explanation || '',
          changeRationale: card.explanation || '',
          intentPreservationScore: card.severity === 'Critical' ? 78 : card.severity === 'High' ? 88 : 94,
          intentAnalysis: {
            goal: 'Enterprise conversions while establishing brand trust and compliance',
            audience: scan.companyName || 'Enterprise Technology Buyers',
            callToAction: 'Shop Now / Get Started with Approved Standards',
            brandTone: 'Authoritative, Precision-Engineered',
          },
          status: card.intentLockStatus || 'Pending',
          verificationStatus: card.verificationStatus || 'Verified_Mismatch',
          websiteEvidence: card.websiteEvidence,
          posterEvidence: card.posterEvidence,
          createdAt: scan.createdAt,
        };
        suggestions.push(suggestion);
      }
    }

    // 2. From IntentLockCorrection model records
    for (const il of dbIntentLocks) {
      if (!seenCompositeIds.has(il._id.toString())) {
        suggestions.push({
          _id: il._id.toString(),
          campaignId: il.campaign?._id || il.campaign,
          campaignName: il.campaign?.name || 'Enterprise Campaign',
          issueId: il.proofCard?.toString() || `IL-${il._id.toString().slice(-6)}`,
          title: il.originalContent ? `Correction for: "${il.originalContent.slice(0, 30)}..."` : 'Intent-Lock Correction',
          category: 'factual_compliance',
          severity: 'Medium',
          originalContent: il.originalContent,
          suggestedCorrection: il.suggestedCorrection,
          userEditedContent: il.userEditedContent || il.suggestedCorrection,
          explanation: il.changeRationale || 'Brand source-of-truth alignment',
          changeRationale: il.changeRationale || 'Aligning unapproved claim with verified DOM facts',
          intentPreservationScore: il.intentPreservationScore || 94,
          intentAnalysis: il.intentAnalysis || {
            goal: 'Drive conversions while maintaining legal veracity',
            audience: 'Enterprise Decision Makers',
            callToAction: 'Learn More',
            brandTone: 'Authoritative',
          },
          status: il.status || 'Pending',
          createdAt: il.createdAt,
        });
      }
    }

    if (status) {
      suggestions = suggestions.filter(s => (s.status || 'Pending').toLowerCase() === status.toLowerCase());
    }

    suggestions.sort((a, b) => {
      const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
      return (order[a.severity] ?? 4) - (order[b.severity] ?? 4);
    });

    return res.json({ success: true, count: suggestions.length, intentLocks: suggestions });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const applyIntentLockAction = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, editedText } = req.body;
    const actor = req.user || { name: 'Creator', role: 'Creator', _id: 'creator' };

    let updatedSuggestion = null;

    if (id.includes('__')) {
      const [scanId, issueId] = id.split('__');

      if (isDbConnected()) {
        const scan = await ComplianceScan.findOne({ scanId });
        if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });
        const card = scan.proofCards.find(c => c.issueId === issueId);
        if (card) {
          card.intentLockStatus = action === 'Accept' ? 'Accepted' : action === 'Dismiss' ? 'Dismissed' : 'Edited';
          if (action === 'Manual_Edit' || action === 'Edit') {
            card.suggestedCorrection = editedText || card.suggestedCorrection;
          }
          updatedSuggestion = {
            _id: id,
            status: card.intentLockStatus,
            suggestedCorrection: card.suggestedCorrection,
          };
        }
        await scan.save();

        logAuditEvent({
          userId: actor._id ? actor._id.toString() : 'creator',
          userName: actor.name,
          userEmail: actor.email || '',
          userRole: actor.role,
          category: 'INTENT_LOCK',
          action: `INTENT_LOCK_${action.toUpperCase()}`,
          entityType: 'ComplianceScan',
          entityId: scan.scanId,
          details: `User ${actor.name} applied Intent-Lock action "${action}" on finding ${issueId}.`,
        }).catch(() => {});
      } else {
        const scans = store.data.scans || [];
        const scan = scans.find(s => s.scanId === scanId);
        if (scan) {
          const card = (scan.proofCards || []).find(c => c.issueId === issueId);
          if (card) {
            card.intentLockStatus = action === 'Accept' ? 'Accepted' : action === 'Dismiss' ? 'Dismissed' : 'Edited';
            if (action === 'Manual_Edit' || action === 'Edit') {
              card.suggestedCorrection = editedText || card.suggestedCorrection;
            }
          }
          store.save();
        }
      }
    } else {
      // MongoDB ObjectId for IntentLockCorrection document
      if (isDbConnected()) {
        const il = await IntentLockCorrection.findById(id);
        if (il) {
          il.status = action === 'Accept' ? 'Accepted' : action === 'Dismiss' ? 'Dismissed' : 'Edited';
          if (editedText) il.userEditedContent = editedText;
          il.actionTakenBy = actor.name;
          il.actionTakenAt = new Date();
          await il.save();
          updatedSuggestion = il;

          logAuditEvent({
            userId: actor._id ? actor._id.toString() : 'creator',
            userName: actor.name,
            userEmail: actor.email || '',
            userRole: actor.role,
            category: 'INTENT_LOCK',
            action: `INTENT_LOCK_${action.toUpperCase()}`,
            entityType: 'IntentLockCorrection',
            entityId: il._id.toString(),
            details: `User ${actor.name} applied Intent-Lock action "${action}".`,
          }).catch(() => {});
        }
      }
    }

    return res.json({
      success: true,
      message: `Action "${action}" applied successfully.`,
      intentLock: updatedSuggestion,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
