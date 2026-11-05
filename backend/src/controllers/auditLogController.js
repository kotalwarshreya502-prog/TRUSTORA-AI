import { ComplianceScan } from '../models/ComplianceScan.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

export const getAuditLogs = async (req, res) => {
  try {
    const { action, limit = 100 } = req.query;

    let scans = [];
    if (isDbConnected()) {
      scans = await ComplianceScan.find({}).lean();
    } else {
      scans = store.data.scans || [];
    }

    // Flatten all audit trail entries from all scans
    let logs = [];
    for (const scan of scans) {
      const entries = (scan.auditTrail || []).map(entry => ({
        ...entry,
        scanId: scan.scanId,
        companyName: scan.companyName,
        campaignName: scan.campaignName,
        _id: entry._id || `${scan.scanId}-${entry.action}-${entry.timestamp}`,
        // Map fields to what the frontend expects
        userName: entry.performedBy || 'System',
        userRole: entry.role || 'System',
        details: entry.note || '',
        entityType: 'ComplianceScan',
        tamperHash: null,
      }));
      logs.push(...entries);
    }

    // Sort newest first
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (action) logs = logs.filter(l => l.action === action);

    logs = logs.slice(0, Number(limit));

    return res.json({ success: true, count: logs.length, logs });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
