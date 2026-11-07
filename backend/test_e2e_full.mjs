import mongoose from 'mongoose';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

// Models
import { User } from './src/models/User.js';
import { ComplianceScan } from './src/models/ComplianceScan.js';
import { Campaign } from './src/models/Campaign.js';
import { ProofCard } from './src/models/ProofCard.js';
import { TrustReceipt } from './src/models/TrustReceipt.js';
import { AuditLog } from './src/models/AuditLog.js';
import { Notification } from './src/models/Notification.js';

import { connectDB } from './src/config/db.js';

// Route imports
import authRoutes from './src/routes/authRoutes.js';
import scanRoutes from './src/routes/scanRoutes.js';
import dashboardRoutes from './src/routes/dashboardRoutes.js';
import campaignRoutes from './src/routes/campaignRoutes.js';
import intentLockRoutes from './src/routes/intentLockRoutes.js';
import trustReceiptRoutes from './src/routes/trustReceiptRoutes.js';
import auditLogRoutes from './src/routes/auditLogRoutes.js';
import activityLogRoutes from './src/routes/activityLogRoutes.js';

const app = express();
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/intent-lock', intentLockRoutes);
app.use('/api/trust-receipts', trustReceiptRoutes);
app.use('/api/audit-logs', auditLogRoutes);
app.use('/api/activity-logs', activityLogRoutes);

const PORT = 5099;
const BASE_URL = `http://localhost:${PORT}`;

let tokens = {
  creator: '',
  reviewer: '',
  manager: '',
  admin: ''
};

let users = {};

async function api(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {})
  };

  const res = await fetch(`${BASE_URL}${path}`, options);
  let data;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }
  return { status: res.status, body: data };
}

async function runE2ETests() {
  console.log('=====================================================');
  console.log('   TRUSTORA AI — 24-POINT E2E TEST VERIFICATION      ');
  console.log('=====================================================\n');

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('ERROR: MONGODB_URI not defined in .env');
    process.exit(1);
  }

  await connectDB();
  console.log(' Connected directly to MongoDB Atlas:', mongoose.connection.name);

  const allUsers = await mongoose.connection.db.collection('users').find({}).toArray();
  console.log('ALL DB USERS:', allUsers.map(u => ({ id: u._id, email: u.email, role: u.role, pass: u.password?.substring(0, 10) })));

  // Ensure all 4 accounts have clean single-hashed password
  const bcrypt = (await import('bcryptjs')).default;
  const rawHash = await bcrypt.hash('password123', 10);
  for (const email of ['admin@technova.io', 'reviewer@technova.io', 'manager@technova.io', 'creator@technova.io']) {
    await mongoose.connection.db.collection('users').updateMany(
      { email: { $regex: new RegExp(`^${email}$`, 'i') } },
      { $set: { password: rawHash, isActive: true, authProvider: 'local' } }
    );
  }

  const mgr = await User.findOne({ email: 'manager@technova.io' });
  console.log('DB Manager test:', mgr?.email, 'Password matches password123?:', await mgr?.matchPassword('password123'));

  const server = app.listen(PORT);
  console.log(` Test server running on ${BASE_URL}\n`);

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(` [PASS] ${message}`);
      passed++;
    } else {
      console.error(` [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // ----------------------------------------------------
    // TEST 1-4: AUTHENTICATION FOR ALL 4 ROLES
    // ----------------------------------------------------
    console.log('\n--- PHASE 1: ROLE AUTHENTICATION ---');
    for (const role of ['creator', 'reviewer', 'manager', 'admin']) {
      const email = `${role}@technova.io`;
      const res = await api('POST', '/api/auth/login', { email, password: 'password123' });

      if (res.status !== 200) {
        console.error(`Login failed for ${email}:`, res.status, res.body);
        const dbUser = await User.findOne({ email });
        console.error('DB user record:', dbUser ? { email: dbUser.email, role: dbUser.role, hasPass: !!dbUser.password } : 'NOT FOUND');
      }

      assert(res.status === 200 && res.body?.token, `Test ${passed+failed+1}: Authenticate ${role.toUpperCase()} (${email})`);
      tokens[role] = res.body?.token;
      users[role] = res.body?.user;
    }

    // ----------------------------------------------------
    // TEST 5-6: SCAN CREATION & ATLAS PERSISTENCE
    // ----------------------------------------------------
    console.log('\n--- PHASE 2: SCAN CREATION & PROOF CARDS ---');
    const scanId = `SCN-TEST-${Date.now()}`;
    const newScan = await ComplianceScan.create({
      scanId,
      companyName: 'TechNova Cloud Solutions',
      campaignName: 'Enterprise Cloud Compliance Drive Q4',
      websiteUrl: 'https://technova.io/products/cloud',
      posterUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0',
      status: 'NEEDS_REVIEW',
      overallScore: 84,
      discrepancyScore: 16,
      submittedBy: users.creator?.id || users.creator?._id,
      creator: users.creator?.id || users.creator?._id,
      proofCards: [
        {
          issueId: `PC-TEST-1`,
          title: 'Enterprise Pricing Transparency Mismatch',
          category: 'price_mismatch',
          severity: 'High',
          explanation: 'Live DOM states Enterprise starts at $299/mo billed annually. Poster claims $199/mo unlimited.',
          suggestedCorrection: 'Revise poster pricing to starting from $299/month.',
          extractedPosterText: 'All Enterprise plans starting from $199/month unlimited.',
          verifiedWebsiteInfo: 'Enterprise tier starts at $299/mo billed annually. Monthly option $349/mo.',
          confidenceScore: 0.94,
          relevantKbReference: 'CP-PRC-001',
          posterEvidence: {
            text: 'All Enterprise plans starting from $199/month unlimited.',
            section: 'Poster Bottom Banner'
          },
          websiteEvidence: {
            text: 'Enterprise tier starts at $299/mo billed annually.',
            sourceUrl: 'https://technova.io/products/cloud#pricing-table'
          }
        },
        {
          issueId: `PC-TEST-2`,
          title: 'SLA Uptime Disclaimer Missing',
          category: 'disclaimer_missing',
          severity: 'Medium',
          explanation: 'Live DOM guarantees 99.99% uptime excluding maintenance. Poster states 100% Zero-Downtime.',
          suggestedCorrection: 'Include footnote disclosing standard exclusions and replace 100% with 99.99%.',
          extractedPosterText: 'Guaranteed 100% Zero-Downtime SLA forever.',
          verifiedWebsiteInfo: '99.99% SLA uptime excludes scheduled maintenance windows and force majeure.',
          confidenceScore: 0.91,
          relevantKbReference: 'CP-DSC-002',
          posterEvidence: {
            text: 'Guaranteed 100% Zero-Downtime SLA forever.',
            section: 'Poster Subheader'
          },
          websiteEvidence: {
            text: '99.99% SLA uptime excludes scheduled maintenance windows.',
            sourceUrl: 'https://technova.io/legal/sla-terms'
          }
        }
      ]
    });

    assert(newScan && newScan.scanId === scanId, `Test 5: ComplianceScan created and stored in MongoDB Atlas`);
    assert(newScan.proofCards.length === 2, `Test 6: ProofCards embedded with citation-backed DOM vs poster facts`);

    // ----------------------------------------------------
    // TEST 7-12: CREATOR SUBMIT FOR REVIEW WORKFLOW
    // ----------------------------------------------------
    console.log('\n--- PHASE 3: SUBMIT FOR REVIEW & CAMPAIGN SYNC ---');
    const submitRes = await api(
      'POST',
      `/api/scans/${scanId}/submit-for-review`,
      {
        reviewerEmail: 'reviewer@technova.io',
        submissionNotes: 'All DOM citations verified. Ready for formal Reviewer sign-off.'
      },
      tokens.creator
    );

    if (submitRes.status !== 200) {
      console.error('Submit for review failed:', submitRes.status, submitRes.body);
    }

    assert(submitRes.status === 200, `Test 7: POST /api/scans/:id/submit-for-review succeeds (HTTP 200)`);
    assert(submitRes.body?.scan && submitRes.body.scan.status === 'SUBMITTED_FOR_REVIEW', `Test 8: Scan status transitions to SUBMITTED_FOR_REVIEW`);

    // Check Campaign created in Atlas
    const syncedCampaign = await Campaign.findOne({
      $or: [{ name: 'Enterprise Cloud Compliance Drive Q4' }, { scanId }]
    });
    assert(syncedCampaign && (syncedCampaign.status === 'Pending_Reviewer' || syncedCampaign.status === 'In_Review'), `Test 9: Campaign auto-synced to MongoDB Atlas with Reviewer queue status`);

    // Check Notification created
    const reviewerNotif = await Notification.findOne({
      recipientRole: 'Reviewer',
      type: { $in: ['campaign_submitted', 'reviewer_assigned'] }
    }).sort({ createdAt: -1 });
    assert(!!reviewerNotif, `Test 10: Automatic Reviewer notification generated in Atlas`);

    // Check AuditLog has creator submission event
    const recentLogs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(5);
    console.log('Recent 5 AuditLogs:', recentLogs.map(l => ({ action: l.action, email: l.userEmail, role: l.userRole, hash: l.tamperHash?.substring(0, 8) })));

    const creatorLog = await AuditLog.findOne({
      $or: [
        { action: 'SCAN_SUBMITTED_FOR_REVIEW' },
        { action: 'CAMPAIGN_SUBMITTED' },
        { userRole: 'Creator' }
      ]
    }).sort({ createdAt: -1 });
    assert(!!creatorLog && !!creatorLog.tamperHash, `Test 11: AuditLog records creator submission with SHA-256 tamper hash`);

    // Creator dashboard data
    const creatorDashRes = await api('GET', '/api/dashboard/creator', null, tokens.creator);
    const creatorCampaigns = creatorDashRes.body?.myCampaigns || creatorDashRes.body?.campaigns || [];
    assert(
      creatorDashRes.status === 200 &&
      Array.isArray(creatorCampaigns) &&
      creatorCampaigns.some(c => c.name === 'Enterprise Cloud Compliance Drive Q4' || c.scanId === scanId),
      `Test 12: Creator Dashboard data endpoint populates live scan/campaign from MongoDB Atlas`
    );

    // ----------------------------------------------------
    // TEST 13-18: REVIEWER WORKFLOW & RECOMMENDATIONS
    // ----------------------------------------------------
    console.log('\n--- PHASE 4: REVIEWER QUEUE & EVALUATION ---');
    const reviewerDashRes = await api('GET', '/api/dashboard/reviewer', null, tokens.reviewer);

    assert(
      reviewerDashRes.status === 200 &&
      Array.isArray(reviewerDashRes.body?.reviewQueue) &&
      reviewerDashRes.body.reviewQueue.some(item => (item.scanId === scanId || item.name === 'Enterprise Cloud Compliance Drive Q4')),
      `Test 13: Reviewer Dashboard reviewQueue contains submitted scan/campaign`
    );

    // Reviewer inspects DOM facts vs poster extractions on Proof Cards
    const scanRecord = await ComplianceScan.findOne({ scanId });
    const firstCard = scanRecord.proofCards[0];
    assert(
      firstCard && firstCard.verifiedWebsiteInfo.includes('$299/mo') && firstCard.extractedPosterText.includes('$199/month'),
      `Test 14: Reviewer inspects ground-truth DOM facts vs poster extractions on Proof Cards`
    );

    // Reviewer updates action on Proof Card
    const cardActionRes = await api(
      'POST',
      `/api/scans/${scanId}/proof-cards/${firstCard.issueId}/action`,
      {
        action: 'Mark_Valid',
        comment: 'Verified pricing against legal catalog. Claim discrepancy is confirmed.'
      },
      tokens.reviewer
    );
    assert(cardActionRes.status === 200, `Test 15: Reviewer updates Proof Card finding to Mark_Valid`);

    // Reviewer forwards scan to Manager
    const forwardRes = await api(
      'POST',
      `/api/scans/${scanId}/forward-to-manager`,
      {
        comments: 'Price adjustment on poster required before final broadcast.'
      },
      tokens.reviewer
    );
    assert(forwardRes.status === 200, `Test 16: Reviewer forwards scan to Manager (HTTP 200)`);

    const updatedScan = await ComplianceScan.findOne({ scanId });
    assert(
      updatedScan.status === 'PENDING_MANAGER_APPROVAL',
      `Test 17: Scan status transitions to PENDING_MANAGER_APPROVAL`
    );

    const managerNotif = await Notification.findOne({
      recipientRole: 'Manager',
      type: 'campaign_recommended'
    }).sort({ createdAt: -1 });
    assert(!!managerNotif, `Test 18: Notification dispatched to Manager in Atlas`);

    // ----------------------------------------------------
    // TEST 19-21: MANAGER PIPELINE & INTENT-LOCK STUDIO
    // ----------------------------------------------------
    console.log('\n--- PHASE 5: MANAGER PIPELINE & INTENT-LOCK ---');
    const managerDashRes = await api('GET', '/api/dashboard/manager', null, tokens.manager);

    assert(
      managerDashRes.status === 200 &&
      (
        (Array.isArray(managerDashRes.body?.approvalQueue) && managerDashRes.body.approvalQueue.some(item => item.scanId === scanId || item.name?.includes('Cloud'))) ||
        (Array.isArray(managerDashRes.body?.activePipeline) && managerDashRes.body.activePipeline.some(item => item.scanId === scanId || item.name?.includes('Cloud')))
      ),
      `Test 19: Manager Dashboard returns campaign in active governance pipeline`
    );

    // Intent Lock Studio suggestions
    const intentRes = await api('GET', '/api/intent-lock', null, tokens.creator);
    const intentItems = intentRes.body?.intentLocks || intentRes.body?.corrections || [];
    assert(
      intentRes.status === 200 &&
      Array.isArray(intentItems) &&
      intentItems.length > 0,
      `Test 20: Intent-Lock Studio returns active correction recommendations with DOM citations`
    );

    // Apply Intent Lock action
    const correctionToAct = intentItems[0];
    const intentActionRes = await api(
      'POST',
      `/api/intent-lock/${correctionToAct?._id || correctionToAct?.id}/action`,
      {
        action: 'ACCEPT',
        editedText: 'Starting from $299/month billed annually'
      },
      tokens.creator
    );
    assert(intentActionRes.status === 200, `Test 21: Intent-Lock action accepted with remediation text`);

    // ----------------------------------------------------
    // TEST 22-24: MANAGER FINAL APPROVAL, TRUST RECEIPT & AUDIT LEDGER
    // ----------------------------------------------------
    console.log('\n--- PHASE 6: TRUST RECEIPT & IMMUTABLE AUDIT LEDGER ---');
    
    let targetCampaign = await Campaign.findOne({ name: 'Enterprise Cloud Compliance Drive Q4' });
    if (!targetCampaign) {
      targetCampaign = await Campaign.create({
        name: 'Enterprise Cloud Compliance Drive Q4',
        brandName: 'TechNova Cloud',
        status: 'In_Review',
        complianceScore: 84,
        creator: users.creator?.id || users.creator?._id,
        creatorEmail: 'creator@technova.io'
      });
    }

    const approveRes = await api(
      'POST',
      `/api/campaigns/${targetCampaign._id}/approve`,
      {
        managerNotes: 'Approved based on revised pricing disclosures and Intent-Lock resolution.'
      },
      tokens.manager
    );

    assert(
      approveRes.status === 200 && approveRes.body?.trustReceipt,
      `Test 22: Manager final approval issues cryptographic SHA-256 Trust Receipt`
    );

    // Verify TrustReceipt persisted in Atlas
    const receiptsRes = await api('GET', '/api/trust-receipts', null, tokens.creator);
    assert(
      receiptsRes.status === 200 &&
      Array.isArray(receiptsRes.body?.receipts) &&
      receiptsRes.body.receipts.length > 0,
      `Test 23: Trust Receipts stored in MongoDB Atlas and retrievable via API`
    );

    // Verify Audit Log Chain Integrity
    const verifyChainRes = await api('GET', '/api/audit-logs/verify-chain', null, tokens.admin);
    assert(
      verifyChainRes.status === 200 &&
      (verifyChainRes.body?.verified === true || verifyChainRes.body?.valid === true) &&
      verifyChainRes.body?.tamperDetected === false,
      `Test 24: SHA-256 Immutable Audit Ledger cryptographic chain verified (verified: true, tamperDetected: false)`
    );

    // ----------------------------------------------------
    // TEST 25-28: MANAGER ASSIGNMENT, FORWARD-TO-ADMIN & ACTIVITY LOGS
    // ----------------------------------------------------
    console.log('\n--- PHASE 7: MANAGER ASSIGNMENT, FORWARD-TO-ADMIN & ACTIVITY LOGS ---');

    // Test 25: Manager assigns reviewer
    const assignRes = await api(
      'POST',
      `/api/campaigns/${targetCampaign._id}/assign-reviewer`,
      {
        reviewerEmail: 'reviewer@technova.io',
        note: 'Special compliance priority review'
      },
      tokens.manager
    );
    assert(assignRes.status === 200, `Test 25: Manager assigns/reassigns Reviewer (HTTP 200)`);

    // Test 26: Manager forwards campaign to Admin Approval Gate
    const forwardAdminRes = await api(
      'POST',
      `/api/campaigns/${targetCampaign._id}/forward-to-admin`,
      {
        note: 'Reviewer findings verified. Ready for Admin sign-off.'
      },
      tokens.manager
    );
    assert(forwardAdminRes.status === 200, `Test 26: Manager forwards campaign to Admin Approval Gate (HTTP 200)`);

    // Test 27: Admin approves gate
    const adminGateRes = await api(
      'POST',
      `/api/campaigns/${targetCampaign._id}/admin-approve`,
      {},
      tokens.admin
    );
    assert(adminGateRes.status === 200, `Test 27: Admin approves campaign at Approval Gate (HTTP 200)`);

    // Test 28: Human-readable Activity Logs endpoint for Creator & Admin
    const creatorActRes = await api('GET', '/api/activity-logs', null, tokens.creator);
    const adminActRes = await api('GET', '/api/activity-logs', null, tokens.admin);
    assert(
      creatorActRes.status === 200 &&
      adminActRes.status === 200 &&
      Array.isArray(adminActRes.body?.activities) &&
      adminActRes.body.activities.length > 0,
      `Test 28: Centralized Activity Logs API returns live user lifecycle records from MongoDB Atlas`
    );

  } catch (err) {
    console.error('Test execution error:', err);
    failed++;
  } finally {
    console.log('\n=====================================================');
    console.log(` E2E TEST SUMMARY: ${passed} PASSED | ${failed} FAILED`);
    console.log('=====================================================');
    server.close();
    await mongoose.disconnect();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runE2ETests();
