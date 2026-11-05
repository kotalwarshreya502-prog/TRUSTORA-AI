import { ComplianceScan } from '../models/ComplianceScan.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

export const getIntentLocks = async (req, res) => {
  try {
    const { status } = req.query;

    let scans = [];
    if (isDbConnected()) {
      scans = await ComplianceScan.find({ processingStatus: 'COMPLETED' }).lean();
    } else {
      scans = (store.data.scans || []).filter(s => s.processingStatus === 'COMPLETED');
    }

    // Build intent-lock suggestions from proof cards
    let suggestions = [];
    for (const scan of scans) {
      for (const card of (scan.proofCards || [])) {
        const suggestion = {
          _id: `${scan.scanId}__${card.issueId}`,
          scanId: scan.scanId,
          companyName: scan.companyName,
          campaignName: scan.campaignName,
          issueId: card.issueId,
          title: card.title,
          category: card.category,
          severity: card.severity,
          originalContent: card.extractedPosterText || card.posterEvidence?.text || '',
          suggestedCorrection: card.suggestedCorrection || '',
          explanation: card.explanation || '',
          changeRationale: card.explanation || '',
          intentPreservationScore: card.severity === 'Critical' ? 42 : card.severity === 'High' ? 68 : 85,
          intentAnalysis: {
            goal: 'Brand compliance correction',
            audience: scan.companyName,
            callToAction: 'Review and apply fix',
            brandTone: 'Professional',
          },
          status: card.intentLockStatus || 'Pending',
          verificationStatus: card.verificationStatus,
          websiteEvidence: card.websiteEvidence,
          posterEvidence: card.posterEvidence,
          createdAt: scan.createdAt,
        };
        suggestions.push(suggestion);
      }
    }

    if (status) suggestions = suggestions.filter(s => s.status === status);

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
    const [scanId, issueId] = id.split('__');

    if (isDbConnected()) {
      const scan = await ComplianceScan.findOne({ scanId });
      if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });
      const card = scan.proofCards.find(c => c.issueId === issueId);
      if (card) {
        card.intentLockStatus = action === 'Accept' ? 'Accepted' : action === 'Dismiss' ? 'Dismissed' : 'Edited';
        if (action === 'Manual_Edit') card.suggestedCorrection = editedText || card.suggestedCorrection;
      }
      await scan.save();
    } else {
      const scans = store.data.scans || [];
      const scan = scans.find(s => s.scanId === scanId);
      if (scan) {
        const card = (scan.proofCards || []).find(c => c.issueId === issueId);
        if (card) {
          card.intentLockStatus = action === 'Accept' ? 'Accepted' : action === 'Dismiss' ? 'Dismissed' : 'Edited';
          if (action === 'Manual_Edit') card.suggestedCorrection = editedText || card.suggestedCorrection;
        }
        store.save();
      }
    }

    return res.json({ success: true, message: `Action "${action}" applied.` });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
