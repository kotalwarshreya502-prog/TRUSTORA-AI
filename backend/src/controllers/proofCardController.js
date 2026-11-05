import { ComplianceScan } from '../models/ComplianceScan.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

export const getProofCards = async (req, res) => {
  try {
    const { severity, scanId } = req.query;

    let scans = [];
    if (isDbConnected()) {
      const query = {};
      if (scanId) query.scanId = scanId;
      scans = await ComplianceScan.find(query).lean();
    } else {
      scans = store.data.scans || [];
    }

    // Flatten all proof cards from all scans, attach scan metadata
    let allCards = [];
    for (const scan of scans) {
      const cards = (scan.proofCards || []).map(card => ({
        ...card,
        // Compose a stable composite ID
        _id: card._id || `${scan.scanId}__${card.issueId}`,
        compositeId: `${scan.scanId}__${card.issueId}`,
        scanId: scan.scanId,
        companyName: scan.companyName,
        campaignName: scan.campaignName,
        websiteUrl: scan.websiteUrl,
        posterUrl: scan.posterUrl,
        scanCreatedAt: scan.createdAt,
        complianceScore: scan.complianceScore,
      }));
      allCards.push(...cards);
    }

    // Filter by severity
    if (severity) allCards = allCards.filter(c => c.severity === severity);

    // Sort: Critical first, then by date
    const severityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    allCards.sort((a, b) =>
      (severityOrder[a.severity] ?? 4) - (severityOrder[b.severity] ?? 4)
    );

    return res.json({ success: true, count: allCards.length, proofCards: allCards });
  } catch (error) {
    console.error('[ProofCardController]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProofCardStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, humanResolutionNote } = req.body;

    // ID format: scanId__issueId
    const [scanId, issueId] = id.split('__');
    if (!scanId) return res.status(400).json({ success: false, message: 'Invalid proof card ID' });

    if (isDbConnected()) {
      const scan = await ComplianceScan.findOne({ scanId });
      if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });
      const card = scan.proofCards.find(c => c.issueId === issueId);
      if (!card) return res.status(404).json({ success: false, message: 'Proof card not found' });
      card.adminStatus = status;
      if (humanResolutionNote) card.humanResolutionNote = humanResolutionNote;
      await scan.save();
      return res.json({ success: true, proofCard: card });
    }

    return res.json({ success: true, message: 'Updated (offline mode)' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
