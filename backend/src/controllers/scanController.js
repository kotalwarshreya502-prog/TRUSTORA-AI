import fs from 'fs';
import path from 'path';
import { ComplianceScan } from '../models/ComplianceScan.js';
import { Campaign } from '../models/Campaign.js';
import { CampaignAsset } from '../models/CampaignAsset.js';
import { ProofCard } from '../models/ProofCard.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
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

const scanQueryFilter = (id) => {
  if (id && /^[0-9a-fA-F]{24}$/.test(id)) {
    return { $or: [{ scanId: id }, { _id: id }] };
  }
  return { scanId: id };
};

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
        samplePresetKey: filePath ? '' : samplePresetKey,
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
      totalProofCards: comparisonResults.totalProofCards || (comparisonResults.proofCards?.length || 0),
      verificationCoverage: comparisonResults.verificationCoverage || 95,
      unverifiedElementsCount: comparisonResults.unverifiedElementsCount || 0,
      inspectedPages: comparisonResults.inspectedPages || extractedWebsite.inspectedPages || [],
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
      details: `Analysis complete for ${companyName}. Score: ${comparisonResults.complianceScore || 0}%. ${comparisonResults.proofCards?.length || 0} Proof Cards generated.`,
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
    let resolvedCompanyName = companyName;
    try {
      const urlToCheck = websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`;
      const parsed = new URL(urlToCheck);
      const domainParts = parsed.hostname.replace(/^www\./, '').split('.');
      if (domainParts[0] && domainParts[0].length >= 3) {
        const inferred = domainParts[0].charAt(0).toUpperCase() + domainParts[0].slice(1);
        if (!companyName || companyName === 'TechNova Global') {
          resolvedCompanyName = inferred;
        }
      }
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
    let posterUrl = req.file ? `${serverBase}/uploads/${req.file.filename}` : (req.body.posterUrl || null);
    let posterFileName = req.file ? req.file.originalname : (req.body.posterFileName || '');
    let posterFileType = req.file ? req.file.mimetype : 'image/png';
    let filePath = req.file ? req.file.path : null;

    // Base64 image extraction if posterUrl is data:image
    if (!filePath && req.body.posterUrl && typeof req.body.posterUrl === 'string' && req.body.posterUrl.startsWith('data:image')) {
      try {
        const matches = req.body.posterUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
        if (matches) {
          const rawExt = matches[1].toLowerCase();
          const ext = rawExt.includes('jpeg') ? '.jpg' : (rawExt.includes('png') ? '.png' : (rawExt.includes('webp') ? '.webp' : '.png'));
          const filename = `${Date.now()}-uploaded_poster${ext}`;
          const uploadsDir = path.resolve('uploads');
          if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
          }
          const targetPath = path.join(uploadsDir, filename);
          fs.writeFileSync(targetPath, Buffer.from(matches[2], 'base64'));
          filePath = targetPath;
          posterUrl = `${serverBase}/uploads/${filename}`;
          if (!posterFileName) posterFileName = `uploaded_poster${ext}`;
          posterFileType = `image/${ext.replace('.', '')}`;
        }
      } catch (err) {
        console.warn('[ScanController] Failed to write base64 poster to disk:', err.message);
      }
    }

    const isExplicitDemoPreset = (req.body.isDemoPreset === 'true' || req.body.isDemoPreset === true) && !filePath && !req.file;
    const finalPresetKey = isExplicitDemoPreset ? (samplePresetKey || '') : '';

    if (!posterFileName) {
      if (isExplicitDemoPreset) {
        posterFileName = finalPresetKey === 'clean' ? 'Demo_Clean_Campaign.png' : 'Demo_Violations_Poster.png';
      } else {
        posterFileName = filePath ? path.basename(filePath) : 'uploaded_poster.png';
      }
    }

    const submitterName = req.user ? req.user.name : 'Guest';
    const submitterRole = req.user ? req.user.role : 'Creator';
    const submitterId = req.user ? req.user._id : null;

    // Build the initial scan record (status: PENDING — no analysis yet)
    const initialScanData = {
      scanId,
      companyName: resolvedCompanyName,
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
      ...(submitterId && { submittedBy: submitterId, creator: submitterId }),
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
        finalPresetKey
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

    const pendingReviews = scans.filter(s => ['PENDING_ADMIN_REVIEW', 'UNDER_ADMIN_REVIEW', 'SUBMITTED_FOR_REVIEW', 'PENDING_REVIEWER', 'Pending_Reviewer', 'PENDING_MANAGER_APPROVAL', 'Pending_Manager_Approval', 'In_Review', 'NEEDS_REVIEW'].includes(s.status)).length;
    const completedScans = scans.filter(s => ['APPROVED', 'APPROVED_FOR_PUBLICATION', 'REJECTED'].includes(s.status)).length;
    const newRequests = scans.filter(s => ['PENDING_ADMIN_REVIEW', 'SUBMITTED_FOR_REVIEW', 'PENDING_REVIEWER', 'Pending_Reviewer'].includes(s.status)).length;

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

    const scan = await ComplianceScan.findOne(scanQueryFilter(id))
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

      if (action === 'Approve_Finding' || action === 'Mark_Valid' || action === 'Valid') {
        card.verificationStatus = 'Verified_Mismatch';
      } else if (action === 'Reject_Finding' || action === 'Mark_Invalid' || action === 'Invalid') {
        card.verificationStatus = 'Rejected_Finding';
      } else if (action === 'Clarification_Needed' || action === 'Needs_Clarification') {
        card.verificationStatus = 'Uncertain';
      } else if (action === 'Approve_Correction') {
        card.verificationStatus = 'Approved_Correction';
      } else if (action === 'Edit_Correction' && editedCorrection) {
        card.suggestedCorrection = editedCorrection;
        card.verificationStatus = 'Approved_Correction';
      }

      if (comment) card.adminComment = comment;

      scan.auditTrail.push({
        action: `PROOF_CARD_${action.toUpperCase()}`,
        performedBy: req.user ? req.user.name : 'Reviewer',
        role: req.user ? req.user.role : 'Reviewer',
        timestamp: new Date(),
        note: `Action ${action} executed on Proof Card ${card.issueId}. ${comment ? 'Comment: ' + comment : ''}`,
      });

      store.save();
      return res.json({ success: true, message: `Proof Card ${card.issueId} updated successfully.`, card, scan });
    }

    scan = await ComplianceScan.findOne(scanQueryFilter(id));

    if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });

    const card = scan.proofCards.find(c => c.issueId === cardId || (c._id && c._id.toString() === cardId));
    if (!card) return res.status(404).json({ success: false, message: 'Proof Card not found' });

    if (action === 'Approve_Finding' || action === 'Mark_Valid' || action === 'Valid') {
      card.verificationStatus = 'Verified_Mismatch';
    } else if (action === 'Reject_Finding' || action === 'Mark_Invalid' || action === 'Invalid') {
      card.verificationStatus = 'Rejected_Finding';
    } else if (action === 'Clarification_Needed' || action === 'Needs_Clarification') {
      card.verificationStatus = 'Uncertain';
    } else if (action === 'Approve_Correction') {
      card.verificationStatus = 'Approved_Correction';
    } else if (action === 'Edit_Correction' && editedCorrection) {
      card.suggestedCorrection = editedCorrection;
      card.verificationStatus = 'Approved_Correction';
    }

    if (comment) card.adminComment = comment;

    scan.auditTrail.push({
      action: `PROOF_CARD_${action.toUpperCase()}`,
      performedBy: req.user ? req.user.name : 'Reviewer',
      role: req.user ? req.user.role : 'Reviewer',
      timestamp: new Date(),
      note: `Action ${action} executed on Proof Card ${card.issueId}. ${comment ? 'Comment: ' + comment : ''}`,
    });

    await scan.save();

    // Also update matching ProofCard document in MongoDB collection if it exists
    try {
      await ProofCard.updateMany(
        { findingId: card.issueId },
        {
          $set: {
            status: card.verificationStatus === 'Rejected_Finding' ? 'Dismissed' : (card.verificationStatus === 'Approved_Correction' ? 'Resolved' : 'In_Review'),
            humanResolutionNote: comment || card.adminComment || '',
            resolvedBy: req.user ? req.user.name : 'Reviewer',
            resolvedAt: new Date(),
          }
        }
      );
    } catch (e) {
      // non-fatal
    }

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

    scan = await ComplianceScan.findOne(scanQueryFilter(id));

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

/**
 * Submit Scan for Review (Creator Action)
 * Transitions scan to SUBMITTED_FOR_REVIEW / Pending_Reviewer, auto-assigns reviewer, creates Campaign & ProofCard records in MongoDB
 */
export const submitScanForReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes, comments, reviewerId } = req.body;
    const reviewNote = notes || comments || 'Scan submitted for human reviewer brand verification';

    let scan = null;
    if (isDbConnected()) {
      scan = await ComplianceScan.findOne(scanQueryFilter(id));
    } else {
      scan = (store.data.scans || []).find(s => s.scanId === id || s._id === id);
    }

    if (!scan) {
      return res.status(404).json({ success: false, message: 'Scan not found' });
    }

    const creatorUser = req.user || {
      _id: scan.submittedBy || scan.creator,
      name: 'Lead Creator',
      role: 'Creator',
      email: 'creator@technova.io'
    };

    // Find default reviewer
    let reviewer = null;
    if (isDbConnected()) {
      if (reviewerId) {
        reviewer = await User.findById(reviewerId);
      }
      if (!reviewer) {
        reviewer = await User.findOne({ role: 'Reviewer', isActive: true }) || await User.findOne({ role: 'Admin' });
      }
    } else {
      reviewer = (store.data.users || []).find(u => u.role === 'Reviewer') || {
        _id: 'usr_rev_1',
        name: 'Dhanashri Dilip Bhakare',
        role: 'Reviewer',
        email: 'reviewer@technova.io'
      };
    }

    // Update scan status
    scan.status = 'SUBMITTED_FOR_REVIEW';
    scan.submissionTime = new Date();
    if (reviewer) {
      scan.assignedReviewer = reviewer._id;
    }
    if (!scan.reviewerComments) scan.reviewerComments = [];
    scan.reviewerComments.push({
      author: creatorUser.name,
      role: creatorUser.role,
      comment: reviewNote,
      timestamp: new Date()
    });

    const auditEntry = {
      action: 'SCAN_SUBMITTED_FOR_REVIEW',
      performedBy: creatorUser.name,
      role: creatorUser.role,
      timestamp: new Date(),
      note: `Creator ${creatorUser.name} submitted scan for review. Note: "${reviewNote}". Assigned to Reviewer: ${reviewer ? reviewer.name : 'Queue'}.`,
    };
    if (scan.auditTrail) {
      scan.auditTrail.push(auditEntry);
    }

    // Also sync or create Campaign in MongoDB
    let campaign = null;
    if (isDbConnected()) {
      campaign = await Campaign.findOne({
        $or: [
          { name: scan.campaignName },
          { websiteUrl: scan.websiteUrl, creator: creatorUser._id }
        ]
      });

      if (!campaign) {
        campaign = await Campaign.create({
          name: scan.campaignName,
          description: scan.campaignDescription || 'Pre-publication brand compliance audit',
          websiteUrl: scan.websiteUrl,
          targetAudience: 'Enterprise Technology Buyers & Decision Makers',
          marketingChannel: 'Multi-Channel (Instagram, Web, Facebook, Email, Marathi)',
          language: 'English & Marathi',
          status: 'Pending_Reviewer',
          complianceScore: scan.complianceScore || 0,
          criticalIssuesCount: scan.criticalCount || 0,
          prePublishGatePassed: (scan.criticalCount || 0) === 0,
          creator: creatorUser._id,
          assignedReviewer: reviewer ? reviewer._id : undefined,
          submissionTime: new Date(),
          reviewerComments: [{
            author: creatorUser.name,
            role: creatorUser.role,
            comment: reviewNote,
            timestamp: new Date()
          }],
          versions: [{
            versionNumber: 1,
            createdAt: new Date(),
            createdBy: creatorUser.name,
            changeSummary: 'Initial scan submitted for review',
            complianceScore: scan.complianceScore || 0,
            assetsCount: 1,
          }]
        });

        // Create CampaignAsset for the poster
        if (scan.posterUrl) {
          await CampaignAsset.create({
            campaign: campaign._id,
            version: 1,
            name: scan.posterFileName || 'Advertising Poster',
            channel: 'General',
            assetType: 'image',
            fileUrl: scan.posterUrl,
            rawContent: scan.extractedPosterData?.rawText || '',
            ocrExtractedText: scan.extractedPosterData?.rawText || '',
            imageMeta: { dominantColor: scan.extractedPosterData?.dominantColor || '#7764B8' },
            language: 'English',
          });
        }

        // Sync proof cards from scan into ProofCard model
        if (scan.proofCards && scan.proofCards.length > 0) {
          for (const pc of scan.proofCards) {
            await ProofCard.create({
              findingId: pc.issueId,
              campaign: campaign._id,
              title: pc.title,
              category: pc.category || 'compliance_mismatch',
              severity: pc.severity || 'Medium',
              channel: 'Instagram',
              originalContent: pc.extractedPosterText || pc.posterEvidence?.text || pc.title,
              approvedSourceContent: pc.verifiedWebsiteInfo || pc.websiteEvidence?.text || '',
              detectedProblem: pc.explanation || pc.title,
              explanation: pc.explanation || '',
              recommendedCorrection: pc.suggestedCorrection || '',
              status: 'Open',
              assignedReviewer: reviewer ? reviewer.name : 'Dhanashri Dilip Bhakare',
            });
          }
        }
      } else {
        campaign.status = 'Pending_Reviewer';
        campaign.complianceScore = scan.complianceScore || campaign.complianceScore;
        campaign.criticalIssuesCount = scan.criticalCount || campaign.criticalIssuesCount;
        campaign.submissionTime = new Date();
        if (reviewer) campaign.assignedReviewer = reviewer._id;
        campaign.reviewerComments.push({
          author: creatorUser.name,
          role: creatorUser.role,
          comment: reviewNote,
          timestamp: new Date()
        });
        await campaign.save();
      }

      await scan.save();

      // Notifications for Reviewer and Manager
      if (reviewer) {
        await Notification.create({
          userId: reviewer._id,
          recipientRole: 'Reviewer',
          title: 'New Campaign Submitted for Review',
          message: `Creator ${creatorUser.name} submitted "${scan.campaignName}" for compliance review.`,
          type: 'campaign_submitted',
          campaignId: campaign ? campaign._id.toString() : scan.scanId,
          link: `/dashboard/scans/${scan.scanId}`,
        });
      }

      const managers = await User.find({ role: 'Manager', isActive: true });
      for (const m of managers) {
        await Notification.create({
          userId: m._id,
          recipientRole: 'Manager',
          title: 'New Campaign in Governance Pipeline',
          message: `Creator ${creatorUser.name} submitted "${scan.campaignName}". Assigned to ${reviewer ? reviewer.name : 'Reviewer Queue'}.`,
          type: 'campaign_submitted',
          campaignId: campaign ? campaign._id.toString() : scan.scanId,
          link: `/dashboard/scans/${scan.scanId}`,
        });
      }

      await logAuditEvent({
        userId: creatorUser._id ? creatorUser._id.toString() : 'creator',
        userName: creatorUser.name,
        userEmail: creatorUser.email || '',
        userRole: creatorUser.role,
        category: 'Workflow',
        action: 'CAMPAIGN_SUBMITTED_FOR_REVIEW',
        entityType: 'ComplianceScan',
        entityId: scan.scanId,
        campaignId: campaign ? campaign._id.toString() : scan.scanId,
        previousValue: { status: 'PENDING_ADMIN_REVIEW' },
        newValue: { status: 'SUBMITTED_FOR_REVIEW', assignedReviewer: reviewer ? reviewer.name : 'Reviewer Queue' },
        details: `Creator ${creatorUser.name} submitted scan "${scan.campaignName}" for compliance review. Note: "${reviewNote}".`,
      });
    } else {
      store.save();
    }

    return res.json({
      success: true,
      message: 'Campaign scan submitted for compliance review successfully!',
      scan,
      campaign
    });
  } catch (error) {
    console.error('Submit scan for review error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Reviewer Forwards Scan to Manager with recommendation
 */
export const forwardScanToManager = async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;
    const reviewerUser = req.user || { name: 'Lead Brand Reviewer', role: 'Reviewer', _id: 'usr_rev' };

    let scan = null;
    if (isDbConnected()) {
      scan = await ComplianceScan.findOne(scanQueryFilter(id));
    } else {
      scan = (store.data.scans || []).find(s => s.scanId === id || s._id === id);
    }

    if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });

    scan.status = 'PENDING_MANAGER_APPROVAL';
    scan.reviewRecommendation = {
      recommendedBy: reviewerUser._id,
      recommendedAt: new Date(),
      comment: comments || 'Compliance checks verified. Recommended for Manager sign-off.',
    };

    scan.auditTrail.push({
      action: 'SCAN_FORWARDED_TO_MANAGER',
      performedBy: reviewerUser.name,
      role: reviewerUser.role,
      timestamp: new Date(),
      note: `Reviewer ${reviewerUser.name} recommended campaign for final sign-off. Note: "${comments || 'All checks verified'}"`,
    });

    if (isDbConnected()) {
      await scan.save();

      // Also update linked Campaign if exists
      const campaign = await Campaign.findOne({ name: scan.campaignName });
      if (campaign) {
        campaign.status = 'Pending_Manager_Approval';
        campaign.reviewRecommendation = {
          recommendedBy: reviewerUser._id,
          recommendedAt: new Date(),
          comment: comments || 'Compliance checks verified. Recommended for Manager sign-off.',
        };
        await campaign.save();
      }

      // Notify Managers
      const managers = await User.find({ role: { $in: ['Manager', 'Admin'] }, isActive: true });
      for (const m of managers) {
        await Notification.create({
          userId: m._id,
          recipientRole: 'Manager',
          title: 'Campaign Ready for Manager Final Sign-Off',
          message: `Reviewer ${reviewerUser.name} recommended "${scan.campaignName}" for approval.`,
          type: 'campaign_recommended',
          campaignId: campaign ? campaign._id.toString() : scan.scanId,
          link: `/dashboard/scans/${scan.scanId}`,
        });
      }

      await logAuditEvent({
        userId: reviewerUser._id.toString(),
        userName: reviewerUser.name,
        userEmail: reviewerUser.email || '',
        userRole: reviewerUser.role,
        category: 'Workflow',
        action: 'FORWARDED_TO_MANAGER',
        entityType: 'ComplianceScan',
        entityId: scan.scanId,
        campaignId: campaign ? campaign._id.toString() : scan.scanId,
        details: `Reviewer ${reviewerUser.name} recommended campaign "${scan.campaignName}" and forwarded to Manager for final decision.`,
      });
    } else {
      store.save();
    }

    return res.json({
      success: true,
      message: 'Campaign verified and forwarded to Manager for final sign-off!',
      scan,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Reviewer or Manager Requests Changes on Scan
 */
export const requestChangesOnScan = async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;
    const actor = req.user || { name: 'Reviewer', role: 'Reviewer', _id: 'usr_rev' };

    let scan = null;
    if (isDbConnected()) {
      scan = await ComplianceScan.findOne(scanQueryFilter(id));
    } else {
      scan = (store.data.scans || []).find(s => s.scanId === id || s._id === id);
    }

    if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });

    scan.status = 'CORRECTION_REQUIRED';
    if (!scan.reviewerComments) scan.reviewerComments = [];
    scan.reviewerComments.push({
      author: actor.name,
      role: actor.role,
      comment: comments || 'Please resolve flagged proof cards and adjust claims.',
      timestamp: new Date()
    });

    scan.auditTrail.push({
      action: 'CHANGES_REQUESTED',
      performedBy: actor.name,
      role: actor.role,
      timestamp: new Date(),
      note: `${actor.role} ${actor.name} requested changes: "${comments || 'Please address flagged Proof Cards.'}"`,
    });

    if (isDbConnected()) {
      await scan.save();

      // Also update linked Campaign if exists
      const campaign = await Campaign.findOne({ name: scan.campaignName });
      if (campaign) {
        campaign.status = 'Changes_Requested';
        campaign.prePublishGatePassed = false;
        campaign.reviewerComments.push({
          author: actor.name,
          role: actor.role,
          comment: comments || 'Please address flagged Proof Cards.',
          timestamp: new Date()
        });
        await campaign.save();
      }

      // Notify Creator
      const creatorId = scan.submittedBy || scan.creator || (campaign && campaign.creator);
      if (creatorId) {
        await Notification.create({
          userId: creatorId,
          recipientRole: 'Creator',
          title: 'Changes Requested on Your Campaign',
          message: `${actor.role} ${actor.name} requested changes on "${scan.campaignName}": "${comments || 'Revisions required'}"`,
          type: 'changes_requested',
          campaignId: campaign ? campaign._id.toString() : scan.scanId,
          link: `/dashboard/scans/${scan.scanId}`,
        });
      }

      await logAuditEvent({
        userId: actor._id.toString(),
        userName: actor.name,
        userEmail: actor.email || '',
        userRole: actor.role,
        category: 'Workflow',
        action: 'CHANGES_REQUESTED',
        entityType: 'ComplianceScan',
        entityId: scan.scanId,
        campaignId: campaign ? campaign._id.toString() : scan.scanId,
        details: `${actor.role} ${actor.name} requested changes on campaign "${scan.campaignName}".`,
      });
    } else {
      store.save();
    }

    return res.json({
      success: true,
      message: 'Changes requested from Creator successfully.',
      scan,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Manager forwards verified scan to Admin Gate
 */
export const forwardScanToAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;
    const actor = req.user || { name: 'Manager', role: 'Manager', _id: 'usr_mgr' };

    let scan = null;
    if (isDbConnected()) {
      scan = await ComplianceScan.findOne(scanQueryFilter(id));
    } else {
      scan = (store.data.scans || []).find(s => s.scanId === id || s._id === id);
    }

    if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });

    scan.status = 'PENDING_ADMIN_REVIEW';
    scan.auditTrail.push({
      action: 'FORWARDED_TO_ADMIN',
      performedBy: actor.name,
      role: actor.role,
      timestamp: new Date(),
      note: comments || 'Manager verified recommendations and forwarded to Admin Gate',
    });

    if (isDbConnected()) {
      await scan.save();

      const campaign = await Campaign.findOne({ name: scan.campaignName });
      if (campaign) {
        campaign.status = 'Pending_Admin_Review';
        await campaign.save();
      }

      const admins = await User.find({ role: 'Admin', isActive: true });
      for (const a of admins) {
        await Notification.create({
          userId: a._id,
          recipientRole: 'Admin',
          title: 'Campaign at Admin Approval Gate',
          message: `Manager ${actor.name} forwarded scan "${scan.campaignName}" for Admin sign-off.`,
          type: 'campaign_submitted',
          campaignId: scan.scanId,
          link: `/admin/dashboard`,
        });
      }

      await logAuditEvent({
        userId: actor._id.toString(),
        userName: actor.name,
        userEmail: actor.email || '',
        userRole: actor.role,
        category: 'Workflow',
        action: 'FORWARDED_TO_ADMIN',
        entityType: 'ComplianceScan',
        entityId: scan.scanId,
        details: `Manager ${actor.name} forwarded scan "${scan.campaignName}" to Admin Gate. Note: ${comments || 'Verified recommendations'}`
      });
    }

    return res.json({
      success: true,
      message: 'Scan forwarded to Admin Approval Gate successfully.',
      scan
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Assign Reviewer to Scan (Manager Action)
 */
export const assignReviewerToScan = async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewerId, note } = req.body;
    const actor = req.user || { name: 'Manager', role: 'Manager', _id: 'usr_mgr' };

    let scan = null;
    if (isDbConnected()) {
      scan = await ComplianceScan.findOne(scanQueryFilter(id));
    } else {
      scan = (store.data.scans || []).find(s => s.scanId === id || s._id === id);
    }

    if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });

    let reviewer = null;
    if (isDbConnected()) {
      if (reviewerId) reviewer = await User.findById(reviewerId);
      if (!reviewer) reviewer = await User.findOne({ role: 'Reviewer', isActive: true });
    } else {
      reviewer = (store.data.users || []).find(u => u.role === 'Reviewer');
    }

    if (!reviewer) return res.status(404).json({ success: false, message: 'Reviewer not found' });

    scan.assignedReviewer = reviewer._id;
    scan.status = 'PENDING_REVIEWER';
    scan.auditTrail.push({
      action: 'REVIEWER_ASSIGNED',
      performedBy: actor.name,
      role: actor.role,
      timestamp: new Date(),
      note: `Assigned to Reviewer ${reviewer.name}. Note: ${note || 'Standard assignment'}`
    });

    if (isDbConnected()) {
      await scan.save();

      const campaign = await Campaign.findOne({ name: scan.campaignName });
      if (campaign) {
        campaign.assignedReviewer = reviewer._id;
        campaign.status = 'Pending_Reviewer';
        await campaign.save();
      }

      await Notification.create({
        userId: reviewer._id,
        recipientRole: 'Reviewer',
        title: 'New Campaign Assigned for Compliance Review',
        message: `${actor.role} ${actor.name} assigned "${scan.campaignName}" to you for compliance verification.`,
        type: 'campaign_submitted',
        campaignId: scan.scanId,
        link: `/dashboard/scans/${scan.scanId}`,
      });

      await logAuditEvent({
        userId: actor._id.toString(),
        userName: actor.name,
        userEmail: actor.email || '',
        userRole: actor.role,
        category: 'Workflow',
        action: 'REVIEWER_ASSIGNED',
        entityType: 'ComplianceScan',
        entityId: scan.scanId,
        details: `${actor.role} ${actor.name} assigned reviewer ${reviewer.name} to "${scan.campaignName}".`
      });
    }

    return res.json({
      success: true,
      message: `Reviewer ${reviewer.name} assigned to scan successfully.`,
      scan
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
