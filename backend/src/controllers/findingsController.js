import { ProofCard } from '../models/ProofCard.js';
import { Campaign } from '../models/Campaign.js';
import { CampaignAsset } from '../models/CampaignAsset.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';
import { logAuditEvent } from '../services/auditLogger.js';

export const getFindings = async (req, res) => {
  try {
    const { campaignId, platform, severity, status, search } = req.query;

    if (!isDbConnected()) {
      let list = store.data.proofCards.map((p, idx) => ({
        ...p,
        findingId: p.findingId || `FND-${1000 + idx}`,
        assignedReviewer: p.assignedReviewer || 'Dhanashri Dilip Bhakare',
        detectionTime: p.createdAt || new Date(),
      }));

      if (campaignId) list = list.filter(f => f.campaign === campaignId);
      if (platform) list = list.filter(f => f.channel.toLowerCase() === platform.toLowerCase());
      if (severity) list = list.filter(f => f.severity === severity);
      if (status) list = list.filter(f => f.status === status);
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(f => f.title.toLowerCase().includes(s) || f.originalContent.toLowerCase().includes(s) || f.findingId.toLowerCase().includes(s));
      }

      return res.json({ success: true, count: list.length, findings: list });
    }

    const query = {};
    if (campaignId) query.campaign = campaignId;
    if (platform) query.channel = new RegExp(platform, 'i');
    if (severity) query.severity = severity;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { originalContent: new RegExp(search, 'i') },
        { findingId: new RegExp(search, 'i') },
      ];
    }

    const findings = await ProofCard.find(query).sort({ severity: 1, createdAt: -1 });
    return res.json({ success: true, count: findings.length, findings });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getFindingById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const finding = store.data.proofCards.find(p => p._id === id || p.findingId === id);
      if (!finding) return res.status(404).json({ success: false, message: 'Finding not found' });
      return res.json({ success: true, finding });
    }

    const finding = await ProofCard.findById(id).populate('campaign').populate('asset');
    if (!finding) return res.status(404).json({ success: false, message: 'Finding not found' });

    return res.json({ success: true, finding });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateFindingAction = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reviewer, note } = req.body; // action: 'Accept', 'Reject', 'Assign', 'Mark_Reviewed', 'Request_Correction', 'Resolve'

    const user = req.user ? req.user.name : 'Authorized Manager';

    if (!isDbConnected()) {
      const finding = store.data.proofCards.find(p => p._id === id || p.findingId === id);
      if (!finding) return res.status(404).json({ success: false, message: 'Finding not found' });

      if (action === 'Accept' || action === 'Resolve') {
        finding.status = 'Resolved';
      } else if (action === 'Reject') {
        finding.status = 'Dismissed';
      } else if (action === 'Mark_Reviewed') {
        finding.status = 'In_Review';
      } else if (action === 'Request_Correction') {
        finding.status = 'Open';
      }

      if (reviewer) finding.assignedReviewer = reviewer;
      if (note) finding.humanResolutionNote = note;

      if (!finding.resolutionHistory) finding.resolutionHistory = [];
      finding.resolutionHistory.push({
        action,
        performedBy: user,
        note: note || `Action ${action} executed.`,
        timestamp: new Date(),
      });
      store.save();

      return res.json({ success: true, message: `Action "${action}" processed successfully.`, finding });
    }

    const finding = await ProofCard.findById(id);
    if (!finding) return res.status(404).json({ success: false, message: 'Finding not found' });

    if (action === 'Accept' || action === 'Resolve') {
      finding.status = 'Resolved';
    } else if (action === 'Reject') {
      finding.status = 'Dismissed';
    } else if (action === 'Mark_Reviewed') {
      finding.status = 'In_Review';
    } else if (action === 'Request_Correction') {
      finding.status = 'Open';
    }

    if (reviewer) finding.assignedReviewer = reviewer;
    if (note) finding.humanResolutionNote = note;

    finding.resolutionHistory.push({
      action,
      performedBy: user,
      note: note || `Action ${action} executed.`,
      timestamp: new Date(),
    });

    await finding.save();

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userRole: req.user.role,
      action: `FINDING_${action.toUpperCase()}`,
      entityType: 'ProofCard',
      entityId: finding._id.toString(),
      newValue: { status: finding.status, note },
      details: `Finding [${finding.findingId || finding.title}] updated with action: ${action}`,
    });

    return res.json({ success: true, message: `Action "${action}" processed successfully.`, finding });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

