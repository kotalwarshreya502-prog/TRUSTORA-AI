import { ComplianceScan } from '../models/ComplianceScan.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

export const getInsights = async (req, res) => {
  try {
    let scans = [];
    if (isDbConnected()) {
      scans = await ComplianceScan.find({}).lean();
    } else {
      scans = store.data.scans || [];
    }

    const completedScans = scans.filter(s => s.processingStatus === 'COMPLETED');
    const totalScans = scans.length;
    const approvedScans = completedScans.filter(s =>
      ['APPROVED_FOR_PUBLICATION', 'APPROVED'].includes(s.status)
    ).length;
    const pendingScans = completedScans.filter(s => s.status === 'PENDING_ADMIN_REVIEW').length;

    // Flatten all proof cards
    const allProofCards = completedScans.flatMap(s => s.proofCards || []);
    const criticalCount = allProofCards.filter(p => p.severity === 'Critical').length;
    const highCount = allProofCards.filter(p => p.severity === 'High').length;

    // Average compliance score
    const scoredScans = completedScans.filter(s => s.complianceScore > 0);
    const avgScore = scoredScans.length > 0
      ? Math.round(scoredScans.reduce((sum, s) => sum + s.complianceScore, 0) / scoredScans.length)
      : 0;

    // Category distribution from detectedIssuesSummary
    const categoryCounts = {};
    completedScans.forEach(scan => {
      (scan.detectedIssuesSummary || []).forEach(issue => {
        if (issue.status === 'Mismatch' || issue.status === 'Needs_Verification') {
          const cat = issue.title || issue.type || 'Other';
          categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        }
      });
    });

    const issueDistribution = Object.entries(categoryCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    if (issueDistribution.length === 0) {
      issueDistribution.push(
        { name: 'No Issues Yet', count: 0 }
      );
    }

    // Compliance trends from recent scans
    const complianceTrends = completedScans.slice(-6).map((s) => ({
      month: new Date(s.createdAt).toLocaleString('default', { month: 'short' }),
      score: s.complianceScore || 0,
      critical: s.criticalCount || 0,
      approved: ['APPROVED_FOR_PUBLICATION', 'APPROVED'].includes(s.status) ? 1 : 0,
    }));

    if (complianceTrends.length === 0) {
      complianceTrends.push({ month: 'Now', score: 0, critical: 0, approved: 0 });
    }

    // Guideline health from real proof card categories
    const guidelineHealth = {
      overallHealthScore: avgScore,
      frequentlyViolatedRules: [
        {
          rule: 'Discount Verification',
          passport: 'CP-PRC-101',
          violationsCount: allProofCards.filter(p => p.category === 'price_mismatch').length,
          status: 'Active',
          recommendation: 'Verify all discount claims against official website pricing before publishing.',
        },
        {
          rule: 'Brand Name Consistency',
          passport: 'CP-ENT-001',
          violationsCount: allProofCards.filter(p => p.category === 'brand_name_mismatch').length,
          status: 'Active',
          recommendation: 'Ensure exact brand entity name matches the registered trademark.',
        },
        {
          rule: 'URL & Domain Authenticity',
          passport: 'CP-SEC-033',
          violationsCount: allProofCards.filter(p => p.category === 'incorrect_website_url').length,
          status: 'Active',
          recommendation: 'Only official canonical domains should appear on advertising materials.',
        },
        {
          rule: 'Advertising Claims Substantiation',
          passport: 'CP-CLM-309',
          violationsCount: allProofCards.filter(p => p.category === 'unauthorized_claim').length,
          status: 'Active',
          recommendation: 'All superlative claims must be backed by verifiable technical specifications.',
        },
      ],
      conflictingGuidelines: [],
    };

    // Per-company performance
    const companyMap = {};
    completedScans.forEach(scan => {
      if (!companyMap[scan.companyName]) {
        companyMap[scan.companyName] = { scans: 0, totalScore: 0, issues: 0 };
      }
      companyMap[scan.companyName].scans++;
      companyMap[scan.companyName].totalScore += scan.complianceScore || 0;
      companyMap[scan.companyName].issues += (scan.proofCards || []).length;
    });

    const teamPerformance = Object.entries(companyMap).map(([name, data]) => ({
      name,
      role: 'Brand',
      campaignsApproved: data.scans,
      avgReviewHours: 0.05,
      avgScore: data.scans > 0 ? Math.round(data.totalScore / data.scans) : 0,
      issuesFlagged: data.issues,
    }));

    if (teamPerformance.length === 0) {
      teamPerformance.push({ name: 'No scans yet', role: 'N/A', campaignsApproved: 0, avgReviewHours: 0 });
    }

    return res.json({
      success: true,
      metrics: {
        totalScans,
        totalCampaigns: totalScans,
        approvedCampaigns: approvedScans,
        pendingReviews: pendingScans,
        criticalIssuesCount: criticalCount,
        highIssuesCount: highCount,
        overallComplianceScore: avgScore,
        totalProofCards: allProofCards.length,
      },
      issueDistribution,
      complianceTrends,
      languageStats: {
        marathiDiscrepanciesDetected: 0,
        crossChannelCollisions: 0,
        indicScriptAlignmentScore: 100,
        topRegionalViolation: allProofCards.length > 0 ? allProofCards[0].title : 'None detected',
      },
      guidelineHealth,
      teamPerformance,
    });
  } catch (error) {
    console.error('[InsightsController]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
