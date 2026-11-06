import { ComplianceScan } from '../models/ComplianceScan.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';
import { scrapeWebsiteBrandData } from '../services/websiteScraper.js';
import { analyzePosterAsset } from '../services/posterAnalyzer.js';
import { compareWebsiteAndPoster } from '../services/complianceComparator.js';
import { logAuditEvent } from '../services/auditLogger.js';

// Ensure store has scans array
if (!store.data.scans) {
  store.data.scans = [];
}

/**
 * ASYNC background processor: runs after the HTTP response is already sent.
 * This prevents ERR_CONNECTION_RESET by never blocking the HTTP request thread.
 */
const runBackgroundAnalysis = async (scanId, websiteUrl, companyName, posterUrl, posterFileName, posterFileType, filePath, samplePresetKey) => {
  const updateScan = async (updates) => {
    try {
      // Strip undefined values to prevent MongoDB atomic update errors
      const cleanUpdates = Object.fromEntries(
        Object.entries(updates).filter(([, v]) => v !== undefined)
      );
      if (isDbConnected()) {
        await ComplianceScan.findOneAndUpdate(
          { scanId },
          { $set: { ...cleanUpdates, updatedAt: new Date() } }
        );
      } else {
        const scan = (store.data.scans || []).find(s => s.scanId === scanId);
        if (scan) {
          Object.assign(scan, updates, { updatedAt: new Date() });
          store.save();
        }
      }
    } catch (err) {
      console.error(`[BackgroundAnalysis] Update error for ${scanId}:`, err.message);
    }
  };

  try {
    console.log(`[BackgroundAnalysis] Starting analysis for ${scanId}...`);

    // --- PHASE 1: WEBSITE CRAWL ---
    await updateScan({ processingStatus: 'CRAWLING', processingStep: 'Fetching official website data...' });

    let extractedWebsite = {};
    try {
      extractedWebsite = await scrapeWebsiteBrandData(websiteUrl, companyName);
      console.log(`[BackgroundAnalysis] Website crawl complete for ${scanId}. Blocked: ${extractedWebsite.isCrawlBlocked}`);
    } catch (crawlErr) {
      console.error(`[BackgroundAnalysis] Website crawl failed for ${scanId}:`, crawlErr.message);
      extractedWebsite = {
        isCrawlBlocked: true,
        crawlBlockedReason: `Crawl failed: ${crawlErr.message}`,
        crawlStatus: 'FAILED',
        brandName: companyName,
        metaTitle: companyName,
        metaDescription: '',
        prices: [],
        discounts: [],
        claims: [],
        disclaimers: [],
        contactInfo: { email: '', phone: '', websiteUrl },
        dominantColor: '#7764B8',
        accentColor: '#B8AED4',
        officialLogoUrl: '',
        products: [],
        evidenceSnippet: 'Website could not be crawled.',
      };
    }

    // --- PHASE 2: POSTER OCR / ANALYSIS ---
    await updateScan({ processingStatus: 'EXTRACTING', processingStep: 'Running OCR and image analysis on poster...' });

    let extractedPoster = {};
    try {
      extractedPoster = await analyzePosterAsset({
        posterUrl,
        fileName: posterFileName,
        filePath,          // actual uploaded file path for real OCR
        fileMimeType: posterFileType,
        samplePresetKey,
        companyNameHint: companyName,
      });
      console.log(`[BackgroundAnalysis] Poster analysis complete for ${scanId}.`);
    } catch (ocrErr) {
      console.error(`[BackgroundAnalysis] Poster analysis failed for ${scanId}:`, ocrErr.message);
      extractedPoster = {
        brandName: companyName,
        logoDetected: false,
        logoUrl: posterUrl,
        products: [],
        prices: [],
        discounts: [],
        contactInfo: { email: '', phone: '', websiteUrl: '' },
        claims: [],
        taglines: [],
        disclaimers: [],
        dominantColor: '#CCCCCC',
        rawText: 'OCR processing failed: ' + ocrErr.message,
        ocrFailed: true,
      };
    }

    // --- PHASE 3: COMPLIANCE COMPARISON ---
    await updateScan({ processingStatus: 'ANALYZING', processingStep: 'Running AI brand compliance comparison...' });

    let comparisonResults = {};
    try {
      comparisonResults = compareWebsiteAndPoster({
        websiteData: extractedWebsite,
        posterData: extractedPoster,
        scanId,
      });
      console.log(`[BackgroundAnalysis] Comparison complete for ${scanId}. Score: ${comparisonResults.complianceScore}, ProofCards: ${comparisonResults.proofCards?.length}`);
    } catch (cmpErr) {
      console.error(`[BackgroundAnalysis] Comparison failed for ${scanId}:`, cmpErr.message);
      comparisonResults = {
        complianceScore: 0,
        criticalCount: 0, highCount: 0, mediumCount: 0, lowCount: 0,
        proofCards: [],
        sideBySideComparison: {},
        detectedIssuesSummary: [],
      };
    }

    // Determine final processing status
    const finalStatus = extractedPoster.ocrFailed && extractedWebsite.isCrawlBlocked
      ? 'PARTIALLY_COMPLETED'
      : 'PENDING_ADMIN_REVIEW';

    const crawlStatus = extractedWebsite.isCrawlBlocked ? 'BLOCKED' : 'SUCCESS';

    // --- PHASE 4: SAVE RESULTS ---
    await updateScan({
      processingStatus: 'COMPLETED',
      processingStep: 'Analysis complete.',
      status: finalStatus,
      isCrawlBlocked: extractedWebsite.isCrawlBlocked || false,
      crawlBlockedReason: extractedWebsite.crawlBlockedReason || '',
      crawlStatus,
      extractedWebsiteData: extractedWebsite,
      extractedPosterData: extractedPoster,
      sideBySideComparison: comparisonResults.sideBySideComparison || {},
      detectedIssuesSummary: comparisonResults.detectedIssuesSummary || [],
      complianceScore: comparisonResults.complianceScore || 0,
      criticalCount: comparisonResults.criticalCount || 0,
      highCount: comparisonResults.highCount || 0,
      mediumCount: comparisonResults.mediumCount || 0,
      lowCount: comparisonResults.lowCount || 0,
      proofCards: comparisonResults.proofCards || [],
    });

    // Append to audit trail separately
    if (isDbConnected()) {
      await ComplianceScan.findOneAndUpdate(
        { scanId },
        {
          $push: {
            auditTrail: {
              action: 'ANALYSIS_COMPLETED',
              performedBy: 'TRUSTORA AI Engine',
              role: 'System',
              timestamp: new Date(),
              note: `Analysis complete for ${companyName} (${websiteUrl}). ${extractedWebsite.isCrawlBlocked ? 'Website crawl blocked. ' : ''}${comparisonResults.proofCards?.length || 0} Proof Cards generated.`,
            }
          }
        }
      );
    } else {
      const scan = (store.data.scans || []).find(s => s.scanId === scanId);
      if (scan && scan.auditTrail) {
        scan.auditTrail.push({
          action: 'ANALYSIS_COMPLETED',
          performedBy: 'TRUSTORA AI Engine',
          role: 'System',
          timestamp: new Date(),
          note: `Analysis complete. ${comparisonResults.proofCards?.length || 0} Proof Cards generated.`,
        });
        store.save();
      }
    }

    console.log(`[BackgroundAnalysis] ✅ Scan ${scanId} complete. Status: ${finalStatus}`);

    logAuditEvent({
      userId: 'SYSTEM',
      userName: 'TRUSTORA AI Engine',
      userRole: 'System',
      category: 'SCAN',
      action: 'SCAN_ANALYSIS_COMPLETED',
      entityType: 'ComplianceScan',
      entityId: scanId,
      details: `Analysis complete for ${companyName}. Score: ${complianceScore}%. ${comparisonResults.proofCards?.length || 0} Proof Cards generated.`,
    }).catch(e => console.error('[AuditLog]', e.message));

  } catch (fatalErr) {
    console.error(`[BackgroundAnalysis] ❌ Fatal error for ${scanId}:`, fatalErr.message);
    await updateScan({
      processingStatus: 'FAILED',
      processingStep: `Analysis failed: ${fatalErr.message}`,
      status: 'ANALYSIS_FAILED',
    });
  }
};

/**
 * Submit New Brand Compliance Scan
 * ASYNC: Returns scanId immediately, processes in background.
 * This prevents ERR_CONNECTION_RESET from long-running scraping/AI operations.
 */
export const submitComplianceScan = async (req, res) => {
  try {
    const { companyName, websiteUrl, campaignName, campaignDescription, samplePresetKey } = req.body;

    if (!companyName || !websiteUrl || !campaignName) {
      return res.status(400).json({
        success: false,
        message: 'Company Name, Official Website URL, and Campaign Name are required.',
      });
    }

    // Validate URL format
    try {
      const urlToCheck = websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`;
      new URL(urlToCheck);
    } catch {
      return res.status(400).json({
        success: false,
        message: `Invalid website URL format: "${websiteUrl}". Please provide a valid URL (e.g. https://www.example.com).`,
      });
    }

    const scanId = `SCN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const host = req.get('host');
    const protocol = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
    const serverBase = process.env.RENDER_EXTERNAL_URL || `${protocol}://${host}`;
    const posterUrl = req.file ? `${serverBase}/uploads/${req.file.filename}` : (req.body.posterUrl || null);
    const posterFileName = req.file ? req.file.originalname : (samplePresetKey === 'clean' ? 'Demo_Clean_Campaign.png' : (samplePresetKey ? 'Demo_Violations_Poster.png' : 'no-poster.png'));
    const posterFileType = req.file ? req.file.mimetype : 'image/png';
    const filePath = req.file ? req.file.path : null;

    const submitterName = req.user ? req.user.name : 'Guest';
    const submitterRole = req.user ? req.user.role : 'Creator';
    const submitterId = req.user ? req.user._id : null;

    // Build the initial scan record (status: PENDING — no analysis yet)
    const initialScanData = {
      scanId,
      companyName,
      websiteUrl,
      campaignName,
      campaignDescription: campaignDescription || 'Pre-publication brand compliance audit',
      posterUrl: posterUrl || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800',
      posterFileName,
      posterFileType,
      status: 'PENDING_ADMIN_REVIEW',
      processingStatus: 'PENDING',
      processingStep: 'Scan queued for analysis...',
      isCrawlBlocked: false,
      crawlBlockedReason: '',
      crawlStatus: 'PENDING',
      extractedPosterData: {},
      extractedWebsiteData: {},
      sideBySideComparison: {},
      detectedIssuesSummary: [],
      complianceScore: 0,
      criticalCount: 0,
      highCount: 0,
      mediumCount: 0,
      lowCount: 0,
      proofCards: [],
      adminDecision: { decision: 'None', comment: '', decidedBy: '' },
      auditTrail: [{
        action: 'SCAN_SUBMITTED',
        performedBy: submitterName,
        role: submitterRole,
        timestamp: new Date(),
        note: `Scan submitted for ${companyName} (${websiteUrl}). Background analysis initiated.`,
      }],
      ...(submitterId && { submittedBy: submitterId }),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // --- SAVE IMMEDIATELY ---
    if (!isDbConnected()) {
      store.data.scans.unshift(initialScanData);
      store.save();
    } else {
      await ComplianceScan.create(initialScanData);
    }

    // --- RETURN scanId TO FRONTEND IMMEDIATELY (before any scraping) ---
    res.status(201).json({
      success: true,
      message: 'Scan created. Background analysis started. Poll /api/scans/:id for status.',
      scan: initialScanData,
    });

    // --- KICK OFF BACKGROUND ANALYSIS (non-blocking, after response is sent) ---
    setImmediate(() => {
      runBackgroundAnalysis(
        scanId,
        websiteUrl,
        companyName,
        initialScanData.posterUrl,
        posterFileName,
        posterFileType,
        filePath,
        samplePresetKey
      ).catch(err => {
        console.error(`[BackgroundAnalysis] Unhandled error for ${scanId}:`, err.message);
      });
    });

    // Log to audit system asynchronously (don't await)
    if (isDbConnected()) {
      logAuditEvent({
        userId: submitterId ? submitterId.toString() : 'guest',
        userName: submitterName,
        userRole: submitterRole,
        category: 'SCAN',
        action: 'SCAN_SUBMITTED',
        entityType: 'ComplianceScan',
        entityId: scanId,
        details: `Compliance scan created: ${scanId} for ${companyName}. Background processing started.`,
      }).catch(e => console.error('[AuditLog]', e.message));
    }

  } catch (error) {
    console.error('Submit Compliance Scan Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get All Compliance Scans
 */
export const getComplianceScans = async (req, res) => {
  try {
    const { status, search } = req.query;

    if (!isDbConnected()) {
      let list = [...(store.data.scans || [])];
      if (status) list = list.filter(s => s.status === status);
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(s =>
          (s.companyName || '').toLowerCase().includes(q) ||
          (s.campaignName || '').toLowerCase().includes(q) ||
          (s.scanId || '').toLowerCase().includes(q)
        );
      }
      return res.json({ success: true, count: list.length, scans: list });
    }

    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { companyName: new RegExp(search, 'i') },
        { campaignName: new RegExp(search, 'i') },
        { scanId: new RegExp(search, 'i') }
      ];
    }

    const scans = await ComplianceScan.find(query)
      .populate('submittedBy', 'name email role')
      .populate('reviewedBy', 'name email role')
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: scans.length, scans });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get Admin Dashboard Compliance Scan Statistics
 */
export const getScanStats = async (req, res) => {
  try {
    let scans = [];
    if (!isDbConnected()) {
      scans = store.data.scans || [];
    } else {
      scans = await ComplianceScan.find();
    }

    let verifiedIssuesCount = 0;
    let rejectedFindingsCount = 0;
    let approvedCorrectionsCount = 0;

    scans.forEach(s => {
      if (s.proofCards) {
        s.proofCards.forEach(p => {
          if (p.verificationStatus === 'Verified_Mismatch') verifiedIssuesCount++;
          if (p.verificationStatus === 'Rejected_Finding') rejectedFindingsCount++;
          if (p.verificationStatus === 'Approved_Correction') approvedCorrectionsCount++;
        });
      }
    });

    const pendingReviews = scans.filter(s => s.status === 'PENDING_ADMIN_REVIEW' || s.status === 'UNDER_ADMIN_REVIEW').length;
    const completedScans = scans.filter(s => ['APPROVED', 'APPROVED_FOR_PUBLICATION', 'REJECTED'].includes(s.status)).length;
    const newRequests = scans.filter(s => s.status === 'PENDING_ADMIN_REVIEW').length;

    const totalScore = scans.reduce((acc, curr) => acc + (curr.complianceScore || 0), 0);
    const avgScore = scans.length > 0 ? Math.round(totalScore / scans.length) : 88;

    return res.json({
      success: true,
      stats: {
        newRequests,
        pendingReviews,
        verifiedIssues: verifiedIssuesCount,
        rejectedFindings: rejectedFindingsCount,
        approvedCorrections: approvedCorrectionsCount,
        completedScans,
        averageComplianceScore: avgScore,
        totalScans: scans.length,
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get Single Scan By Scan ID or Mongo ID
 */
export const getScanById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const scan = (store.data.scans || []).find(s => s.scanId === id || s._id === id);
      if (!scan) return res.status(404).json({ success: false, message: 'Compliance Scan record not found.' });
      return res.json({ success: true, scan });
    }

    const scan = await ComplianceScan.findOne({
      $or: [{ scanId: id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }]
    })
      .populate('submittedBy', 'name email role')
      .populate('reviewedBy', 'name email role');

    if (!scan) {
      return res.status(404).json({ success: false, message: 'Compliance Scan record not found.' });
    }

    return res.json({ success: true, scan });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Poll Scan Processing Status (for frontend polling)
 */
export const getScanStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const scan = (store.data.scans || []).find(s => s.scanId === id);
      if (!scan) return res.status(404).json({ success: false, message: 'Scan not found.' });
      return res.json({
        success: true,
        scanId: scan.scanId,
        processingStatus: scan.processingStatus || 'PENDING',
        processingStep: scan.processingStep || 'Processing...',
        status: scan.status,
        complianceScore: scan.complianceScore || 0,
        proofCardsCount: scan.proofCards?.length || 0,
        isCrawlBlocked: scan.isCrawlBlocked || false,
        crawlBlockedReason: scan.crawlBlockedReason || '',
      });
    }

    const scan = await ComplianceScan.findOne({ scanId: id }).select(
      'scanId processingStatus processingStep status complianceScore proofCards isCrawlBlocked crawlBlockedReason criticalCount highCount'
    );

    if (!scan) return res.status(404).json({ success: false, message: 'Scan not found.' });

    return res.json({
      success: true,
      scanId: scan.scanId,
      processingStatus: scan.processingStatus || 'PENDING',
      processingStep: scan.processingStep || 'Processing...',
      status: scan.status,
      complianceScore: scan.complianceScore || 0,
      proofCardsCount: scan.proofCards?.length || 0,
      isCrawlBlocked: scan.isCrawlBlocked || false,
      crawlBlockedReason: scan.crawlBlockedReason || '',
      criticalCount: scan.criticalCount || 0,
      highCount: scan.highCount || 0,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Admin Action on Specific Proof Card
 */
export const updateProofCardAction = async (req, res) => {
  try {
    const { id, cardId } = req.params;
    const { action, editedCorrection, comment } = req.body;

    let scan = null;

    if (!isDbConnected()) {
      scan = (store.data.scans || []).find(s => s.scanId === id || s._id === id);
      if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });

      const card = scan.proofCards.find(c => c.issueId === cardId || c._id === cardId);
      if (!card) return res.status(404).json({ success: false, message: 'Proof Card not found' });

      if (action === 'Approve_Finding') {
        card.verificationStatus = 'Verified_Mismatch';
      } else if (action === 'Reject_Finding') {
        card.verificationStatus = 'Rejected_Finding';
      } else if (action === 'Approve_Correction') {
        card.verificationStatus = 'Approved_Correction';
      } else if (action === 'Edit_Correction' && editedCorrection) {
        card.suggestedCorrection = editedCorrection;
        card.verificationStatus = 'Approved_Correction';
      }

      if (comment) card.adminComment = comment;

      scan.auditTrail.push({
        action: `PROOF_CARD_${action.toUpperCase()}`,
        performedBy: req.user ? req.user.name : 'Admin Reviewer',
        role: req.user ? req.user.role : 'Admin',
        timestamp: new Date(),
        note: `Action ${action} executed on Proof Card ${card.issueId}. ${comment ? 'Comment: ' + comment : ''}`,
      });

      store.save();
      return res.json({ success: true, message: `Proof Card ${card.issueId} updated successfully.`, card, scan });
    }

    scan = await ComplianceScan.findOne({
      $or: [{ scanId: id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }]
    });

    if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });

    const card = scan.proofCards.find(c => c.issueId === cardId || (c._id && c._id.toString() === cardId));
    if (!card) return res.status(404).json({ success: false, message: 'Proof Card not found' });

    if (action === 'Approve_Finding') {
      card.verificationStatus = 'Verified_Mismatch';
    } else if (action === 'Reject_Finding') {
      card.verificationStatus = 'Rejected_Finding';
    } else if (action === 'Approve_Correction') {
      card.verificationStatus = 'Approved_Correction';
    } else if (action === 'Edit_Correction' && editedCorrection) {
      card.suggestedCorrection = editedCorrection;
      card.verificationStatus = 'Approved_Correction';
    }

    if (comment) card.adminComment = comment;

    scan.auditTrail.push({
      action: `PROOF_CARD_${action.toUpperCase()}`,
      performedBy: req.user ? req.user.name : 'Admin',
      role: req.user ? req.user.role : 'Admin',
      timestamp: new Date(),
      note: `Action ${action} executed on Proof Card ${card.issueId}. ${comment ? 'Comment: ' + comment : ''}`,
    });

    await scan.save();

    return res.json({ success: true, message: `Proof Card ${card.issueId} updated successfully.`, card, scan });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Admin Final Approval / Decision Gate
 */
export const makeAdminDecision = async (req, res) => {
  try {
    const { id } = req.params;
    const { decision, comment } = req.body;

    if (req.user && !['Admin', 'Manager'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Security Policy: Only an authorized Admin or Manager can execute campaign approval decisions.',
      });
    }

    const deciderName = req.user ? req.user.name : 'Admin';
    const deciderRole = req.user ? req.user.role : 'Admin';

    let scan = null;

    if (!isDbConnected()) {
      scan = (store.data.scans || []).find(s => s.scanId === id || s._id === id);
      if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });

      if (decision === 'Final_Approve') {
        scan.status = 'APPROVED_FOR_PUBLICATION';
        scan.trustReceiptId = `TR-${Date.now()}-${Math.floor(10000 + Math.random() * 90000)}`;
      } else if (decision === 'Request_Changes') {
        scan.status = 'CORRECTION_REQUIRED';
      } else if (decision === 'Reject_Campaign') {
        scan.status = 'REJECTED';
      }

      scan.adminDecision = {
        decision,
        comment: comment || 'Official review completed.',
        decidedBy: deciderName,
        decidedAt: new Date(),
        reason: comment,
      };

      scan.auditTrail.push({
        action: `ADMIN_DECISION_${decision.toUpperCase()}`,
        performedBy: deciderName,
        role: deciderRole,
        timestamp: new Date(),
        note: `Admin decision: ${decision}. Comment: ${comment || 'No note attached.'}`,
      });

      store.save();
      return res.json({ success: true, message: `Campaign status updated to ${scan.status}.`, scan });
    }

    scan = await ComplianceScan.findOne({
      $or: [{ scanId: id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }]
    });

    if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });

    if (decision === 'Final_Approve') {
      scan.status = 'APPROVED_FOR_PUBLICATION';
      scan.trustReceiptId = `TR-${Date.now()}-${Math.floor(10000 + Math.random() * 90000)}`;
    } else if (decision === 'Request_Changes') {
      scan.status = 'CORRECTION_REQUIRED';
    } else if (decision === 'Reject_Campaign') {
      scan.status = 'REJECTED';
    }

    scan.adminDecision = {
      decision,
      comment: comment || 'Official review completed.',
      decidedBy: deciderName,
      decidedAt: new Date(),
      reason: comment,
    };

    if (req.user) scan.reviewedBy = req.user._id;

    scan.auditTrail.push({
      action: `ADMIN_DECISION_${decision.toUpperCase()}`,
      performedBy: deciderName,
      role: deciderRole,
      timestamp: new Date(),
      note: `Admin decision: ${decision}. Reason: ${comment || 'Standard brand compliance gate decision.'}`,
    });

    await scan.save();

    logAuditEvent({
      userId: req.user ? req.user._id.toString() : 'guest',
      userName: deciderName,
      userRole: deciderRole,
      category: 'APPROVAL',
      action: `ADMIN_DECISION_${decision.toUpperCase()}`,
      entityType: 'ComplianceScan',
      entityId: scan._id.toString(),
      details: `Compliance scan ${scan.scanId} marked ${scan.status} by ${deciderName}.`,
    }).catch(e => console.error('[AuditLog]', e.message));

    return res.json({ success: true, message: `Campaign status updated to ${scan.status}.`, scan });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
