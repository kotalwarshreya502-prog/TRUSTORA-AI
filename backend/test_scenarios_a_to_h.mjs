import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { scrapeWebsiteBrandData } from './src/services/websiteScraper.js';
import { analyzePosterAsset } from './src/services/posterAnalyzer.js';
import { compareWebsiteAndPoster } from './src/services/complianceComparator.js';
import { User } from './src/models/User.js';
import { ComplianceScan } from './src/models/ComplianceScan.js';
import { Campaign } from './src/models/Campaign.js';
import { AuditLog } from './src/models/AuditLog.js';
import { ActivityLog } from './src/models/ActivityLog.js';
import { logActivity } from './src/services/activityLogger.js';
import { logAuditEvent } from './src/services/auditLogger.js';
import { verifyAuditChain } from './src/controllers/auditLogController.js';

dotenv.config();

async function runScenarios() {
  console.log('=====================================================');
  console.log('  TRUSTORA AI — SECTION 11 TEST SCENARIOS (A TO H)   ');
  console.log('=====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(` [PASS] ${testName}`);
      passed++;
    } else {
      console.error(` [FAIL] ${testName}`);
      failed++;
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SCENARIO A: Myntra website + Amazon poster
  // ─────────────────────────────────────────────────────────────
  console.log('--- SCENARIO A: Myntra Website + Amazon Poster ---');
  const webA = await scrapeWebsiteBrandData('https://www.myntra.com/', 'Myntra');
  const posterA = await analyzePosterAsset({ samplePresetKey: 'amazon_festival', companyNameHint: 'Myntra' });
  const cmpA = compareWebsiteAndPoster({ websiteData: webA, posterData: posterA, scanId: 'SCN-TEST-A' });

  const hasBrandMismatchA = cmpA.proofCards.some(p => p.category === 'brand_name_mismatch');
  const hasLogoMismatchA = cmpA.proofCards.some(p => p.category === 'logo_mismatch');
  const hasUrlMismatchA = cmpA.proofCards.some(p => p.category === 'incorrect_website_url');
  const hasCampaignMismatchA = cmpA.proofCards.some(p => p.category === 'campaign_theme_mismatch');

  assert(hasBrandMismatchA, 'TEST A.1: Brand name conflict detected (Amazon ≠ Myntra)');
  assert(hasLogoMismatchA, 'TEST A.2: Logo brandmark mismatch detected');
  assert(hasUrlMismatchA, 'TEST A.3: Destination URL redirection to amazon.in detected');
  assert(hasCampaignMismatchA, 'TEST A.4: Unauthorized campaign theme (Great Indian Festival) detected');
  assert(cmpA.proofCards.length >= 8, `TEST A.5: Generates multiple distinct proof cards (Found: ${cmpA.proofCards.length} cards)`);
  assert(cmpA.complianceScore <= 35, `TEST A.6: Compliance score flags severe blocker (Score: ${cmpA.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // SCENARIO B: Myntra website + Genuine Myntra poster
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO B: Myntra Website + Genuine Myntra Poster ---');
  const posterB = await analyzePosterAsset({ samplePresetKey: 'myntra_festival', companyNameHint: 'Myntra' });
  const cmpB = compareWebsiteAndPoster({ websiteData: webA, posterData: posterB, scanId: 'SCN-TEST-B' });

  const hasBrandMismatchB = cmpB.proofCards.some(p => p.category === 'brand_name_mismatch');
  const hasLogoMismatchB = cmpB.proofCards.some(p => p.category === 'logo_mismatch');

  assert(!hasBrandMismatchB, 'TEST B.1: No false brand name mismatch on genuine Myntra creative');
  assert(!hasLogoMismatchB, 'TEST B.2: No false logo mismatch on genuine Myntra creative');
  assert(cmpB.complianceScore >= 80, `TEST B.3: High compliance score for genuine Myntra creative (${cmpB.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // SCENARIO C: Amazon website + Amazon poster
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO C: Amazon Website + Amazon Poster ---');
  const webC = await scrapeWebsiteBrandData('https://www.amazon.in/', 'Amazon');
  const posterC = await analyzePosterAsset({ samplePresetKey: 'amazon_festival', companyNameHint: 'Amazon' });
  const cmpC = compareWebsiteAndPoster({ websiteData: webC, posterData: posterC, scanId: 'SCN-TEST-C' });

  const hasBrandMismatchC = cmpC.proofCards.some(p => p.category === 'brand_name_mismatch');
  const hasLogoMismatchC = cmpC.proofCards.some(p => p.category === 'logo_mismatch');
  const hasUrlMismatchC = cmpC.proofCards.some(p => p.category === 'incorrect_website_url');

  assert(!hasBrandMismatchC, 'TEST C.1: Correct brand identity recognized (Amazon = Amazon)');
  assert(!hasLogoMismatchC, 'TEST C.2: Correct logo recognized for Amazon creative');
  assert(!hasUrlMismatchC, 'TEST C.3: amazon.in URL verified against Amazon domain');
  assert(cmpC.complianceScore >= 85, `TEST C.4: High compliance score for genuine Amazon creative (${cmpC.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // SCENARIO D: Same website + Poster containing incorrect discount
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO D: Same Website + Poster with Exaggerated Discount ---');
  const webD = {
    brandName: 'TechNova',
    contactInfo: { websiteUrl: 'https://technova.io' },
    discounts: ['20% OFF (Authorized Cap)'],
    policies: {},
    dominantColor: '#7764B8'
  };
  const posterD = {
    brandName: 'TechNova',
    headline: 'Q4 Promotion',
    discounts: ['90% OFF'],
    rawText: 'TechNova Q4 Mega Blowout! 90% OFF everything! Visit https://technova.io',
    urls: ['https://technova.io'],
    dominantColor: '#7764B8',
    products: ['TechNova Cloud']
  };
  const cmpD = compareWebsiteAndPoster({ websiteData: webD, posterData: posterD, scanId: 'SCN-TEST-D' });

  const hasPriceMismatchD = cmpD.proofCards.some(p => p.category === 'price_mismatch');
  assert(hasPriceMismatchD, 'TEST D.1: Unauthorized 90% discount detected as price_mismatch');

  // ─────────────────────────────────────────────────────────────
  // SCENARIO E: Same website + Fabricated superlative claim
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO E: Same Website + Fabricated Superlative Claim ---');
  const posterE = {
    brandName: 'TechNova',
    headline: 'Enterprise Cloud',
    rawText: 'TechNova Cloud: The World\'s only 100% unbreakable server! 100% zero defects guaranteed! Visit https://technova.io',
    urls: ['https://technova.io'],
    dominantColor: '#7764B8',
    products: ['TechNova Cloud']
  };
  const cmpE = compareWebsiteAndPoster({ websiteData: webD, posterData: posterE, scanId: 'SCN-TEST-E' });

  const hasClaimMismatchE = cmpE.proofCards.some(p => p.category === 'unauthorized_claim');
  assert(hasClaimMismatchE, 'TEST E.1: Unsubstantiated superlative claim detected and flagged for review');

  // ─────────────────────────────────────────────────────────────
  // SCENARIO F: Broken website URL
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO F: Broken Website URL ---');
  const webF = await scrapeWebsiteBrandData('https://nonexistent-broken-domain-999-xyz.org', 'BrokenBrand');
  const posterF = { brandName: 'BrokenBrand', rawText: 'BrokenBrand poster content' };
  const cmpF = compareWebsiteAndPoster({ websiteData: webF, posterData: posterF, scanId: 'SCN-TEST-F' });

  assert(webF.isBrokenUrl === true, 'TEST F.1: Scraper identifies broken URL DNS failure');
  assert(webF.crawlStatus === 'FAILED', 'TEST F.2: Scraper sets crawlStatus to FAILED');
  const hasBrokenCardF = cmpF.proofCards.some(p => p.title.includes('Domain Unreachable'));
  assert(hasBrokenCardF, 'TEST F.3: Proof Card generated documenting domain resolution failure');

  // ─────────────────────────────────────────────────────────────
  // SCENARIO G & H: Role status transition & Persistent Audit Logs
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO G & H: Workflow Persistence & Cryptographic Audit Logs ---');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });

  const creator = await User.findOne({ email: 'creator@technova.io' });
  const reviewer = await User.findOne({ email: 'reviewer@technova.io' });
  const manager = await User.findOne({ email: 'manager@technova.io' });

  // 1. Create test scan and submit
  const testScanId = `SCN-E2E-${Date.now()}`;
  const scanDoc = await ComplianceScan.create({
    scanId: testScanId,
    companyName: 'Myntra',
    campaignName: 'Diwali Festive Test',
    websiteUrl: 'https://www.myntra.com/',
    status: 'SUBMITTED_FOR_REVIEW',
    submittedBy: creator._id,
    creator: creator._id,
    proofCards: cmpA.proofCards,
    complianceScore: cmpA.complianceScore,
  });

  // 2. Log activity & audit trail for Creator
  await logActivity({
    userId: creator._id.toString(),
    userName: creator.name,
    userEmail: creator.email,
    role: creator.role,
    action: 'CAMPAIGN_SUBMISSION',
    description: `Creator submitted scan ${testScanId} for review`,
    campaignId: testScanId,
    scanId: testScanId
  });

  // 3. Reviewer reviews Proof Cards & recommends approval
  scanDoc.status = 'PENDING_MANAGER_APPROVAL';
  scanDoc.reviewedBy = reviewer._id;
  scanDoc.auditTrail.push({
    action: 'REVIEWER_RECOMMENDED',
    performedBy: reviewer.name,
    role: reviewer.role,
    timestamp: new Date(),
    note: 'Reviewer completed proof card evaluation and forwarded to Manager.'
  });
  await scanDoc.save();

  await logActivity({
    userId: reviewer._id.toString(),
    userName: reviewer.name,
    userEmail: reviewer.email,
    role: reviewer.role,
    action: 'REVIEWER_VERIFICATION_COMPLETE',
    description: `Reviewer verified proof cards for scan ${testScanId} and forwarded to Manager`,
    campaignId: testScanId,
    scanId: testScanId
  });

  // 4. Verify Creator & Manager see updated status in Atlas
  const reloadedScan = await ComplianceScan.findOne({ scanId: testScanId });
  assert(reloadedScan && reloadedScan.status === 'PENDING_MANAGER_APPROVAL', 'TEST G.1: Reviewer update transitions scan to PENDING_MANAGER_APPROVAL in Atlas');
  assert(reloadedScan.auditTrail.length > 0, 'TEST G.2: Reviewer audit note saved in MongoDB');

  // 5. Manager sign-off
  reloadedScan.status = 'APPROVED_FOR_PUBLICATION';
  reloadedScan.trustReceiptId = `TR-TEST-${Date.now()}`;
  await reloadedScan.save();

  await logAuditEvent({
    userId: manager._id.toString(),
    userName: manager.name,
    userRole: manager.role,
    category: 'GOVERNANCE',
    action: 'MANAGER_FINAL_SIGN_OFF',
    entityType: 'ComplianceScan',
    entityId: testScanId,
    details: `Manager granted final release sign-off for scan ${testScanId}.`
  });

  // 6. Test persistent Audit Log retrieval & Cryptographic Hash Chain
  const recentLogs = await AuditLog.find({ entityId: testScanId });
  assert(recentLogs.length > 0, 'TEST H.1: Audit log persisted in MongoDB Atlas');
  assert(recentLogs[0].tamperHash && recentLogs[0].tamperHash.length === 64, 'TEST H.2: SHA-256 tamper hash computed and chained');

  const chainCheck = await new Promise(resolve => {
    verifyAuditChain({}, {
      json: data => resolve(data),
      status: () => ({ json: data => resolve(data) })
    });
  });
  assert(chainCheck.verified === true && chainCheck.tamperDetected === false, 'TEST H.3: Cryptographic audit hash chain fully verified (no tampering detected)');

  const creatorActs = await ActivityLog.find({ userId: creator._id.toString() });
  assert(creatorActs.length > 0, 'TEST H.4: Creator Activity Log persisted in MongoDB Atlas');

  console.log('\n=====================================================');
  console.log(` SCENARIOS SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log('=====================================================');

  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

runScenarios().catch(err => {
  console.error('Scenario test error:', err);
  process.exit(1);
});
