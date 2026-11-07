import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });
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

async function runFullSuite() {
  console.log('===========================================================');
  console.log('  TRUSTORA AI — MANDATORY SCENARIOS SUITE (A THROUGH J)    ');
  console.log('===========================================================\n');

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
  // SCENARIO A: Brand Mismatch (Myntra website + Amazon poster)
  // ─────────────────────────────────────────────────────────────
  console.log('--- SCENARIO A: Brand Mismatch (Myntra Website + Amazon Poster) ---');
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
  assert(hasCampaignMismatchA, 'TEST A.4: Unauthorized competitor campaign theme detected');
  assert(cmpA.proofCards.length >= 8, `TEST A.5: Generates comprehensive distinct proof cards (${cmpA.proofCards.length} generated)`);
  assert(cmpA.complianceScore <= 35, `TEST A.6: Severe blocker lowers compliance score (${cmpA.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // SCENARIO B: Discount Mismatch (Official 20% cap vs Poster 90%)
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO B: Discount Mismatch (Official 20% vs Poster 90%) ---');
  const webB = {
    brandName: 'TechNova',
    contactInfo: { websiteUrl: 'https://technova.io' },
    discounts: ['20% OFF (Authorized Cap)'],
    policies: { returns: '14-day standard return policy' },
    dominantColor: '#7764B8'
  };
  const posterB = {
    brandName: 'TechNova',
    headline: 'Q4 Promotion',
    discounts: ['90% OFF'],
    rawText: 'TechNova Q4 Mega Blowout! 90% OFF everything! Visit https://technova.io',
    urls: ['https://technova.io'],
    dominantColor: '#7764B8',
    products: ['TechNova Cloud']
  };
  const cmpB = compareWebsiteAndPoster({ websiteData: webB, posterData: posterB, scanId: 'SCN-TEST-B' });
  const hasDiscountMismatchB = cmpB.proofCards.some(p => p.category === 'price_mismatch');

  assert(hasDiscountMismatchB, 'TEST B.1: Unauthorized 90% discount detected as price_mismatch');
  assert(cmpB.proofCards.some(p => p.title.toLowerCase().includes('cap') || p.title.toLowerCase().includes('discount') || p.title.toLowerCase().includes('rate')), 'TEST B.2: Proof card cites discount cap violation');

  // ─────────────────────────────────────────────────────────────
  // SCENARIO C: Correct Information (Genuine poster matching facts)
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO C: Correct Information (Genuine Matching Creative) ---');
  const webC = await scrapeWebsiteBrandData('https://www.amazon.in/', 'Amazon');
  const posterC = await analyzePosterAsset({ samplePresetKey: 'amazon_festival', companyNameHint: 'Amazon' });
  const cmpC = compareWebsiteAndPoster({ websiteData: webC, posterData: posterC, scanId: 'SCN-TEST-C' });

  const hasBrandMismatchC = cmpC.proofCards.some(p => p.category === 'brand_name_mismatch');
  const hasLogoMismatchC = cmpC.proofCards.some(p => p.category === 'logo_mismatch');

  assert(!hasBrandMismatchC, 'TEST C.1: Brand match correctly recognized without false alarm');
  assert(!hasLogoMismatchC, 'TEST C.2: Brand logo verified without false alarm');
  assert(cmpC.complianceScore >= 85, `TEST C.3: High compliance score for matching creative (${cmpC.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // SCENARIO D: Sentence / Return Policy Mismatch
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO D: Sentence & Policy Mismatch ---');
  const webD = {
    brandName: 'BrandX',
    contactInfo: { websiteUrl: 'https://brandx.com' },
    policies: { returns: '14-day hassle-free return window for all orders' },
    discounts: ['15% OFF'],
    dominantColor: '#7764B8'
  };
  const posterD = {
    brandName: 'BrandX',
    headline: 'Holiday Special',
    returnClaims: ['Lifetime no-questions-asked refund policy'],
    rawText: 'BrandX Holiday Special! Lifetime no-questions-asked refund policy on all purchases.',
    urls: ['https://brandx.com'],
    dominantColor: '#7764B8'
  };
  const cmpD = compareWebsiteAndPoster({ websiteData: webD, posterData: posterD, scanId: 'SCN-TEST-D' });
  const hasReturnMismatchD = cmpD.proofCards.some(p => p.category === 'return_policy_mismatch');

  assert(hasReturnMismatchD, 'TEST D.1: Lifetime refund claim flagged against official 14-day policy');

  // ─────────────────────────────────────────────────────────────
  // SCENARIO E: Logo Mismatch
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO E: Logo & Visual Brandmark Mismatch ---');
  const webE = {
    brandName: 'TechNova',
    contactInfo: { websiteUrl: 'https://technova.io' },
    officialLogoUrl: 'https://technova.io/logo-v2.svg',
    discounts: []
  };
  const posterE = {
    brandName: 'TechNova',
    logoDetected: false,
    rawText: 'TechNova Promo Poster with alternative third-party icon'
  };
  const cmpE = compareWebsiteAndPoster({ websiteData: webE, posterData: posterE, scanId: 'SCN-TEST-E' });
  const hasLogoCardE = cmpE.proofCards.some(p => p.category === 'logo_mismatch');

  assert(hasLogoCardE, 'TEST E.1: Unapproved / missing brandmark correctly flagged as logo_mismatch');

  // ─────────────────────────────────────────────────────────────
  // SCENARIO F: Multiple Issues Matrix
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO F: Multiple Concurrent Issues Matrix ---');
  const webF = {
    brandName: 'TechNova',
    contactInfo: { websiteUrl: 'https://technova.io', email: 'legal@technova.io' },
    discounts: ['10% OFF'],
    policies: {
      delivery: 'Standard shipping 3-5 business days',
      returns: '30-day return policy'
    },
    dominantColor: '#7764B8'
  };
  const posterF = {
    brandName: 'MegaTech', // Brand mismatch
    headline: 'MegaTech Super Blowout',
    discounts: ['80% OFF'], // Price mismatch
    deliveryClaims: 'Instant 1-hour free aerial drone delivery', // Delivery mismatch
    returnClaims: 'No returns allowed all sales final', // Return mismatch
    rawText: 'MegaTech Super Blowout! 80% OFF! Instant 1-hour free aerial drone delivery. No returns allowed all sales final. Visit https://competitor.net',
    urls: ['https://competitor.net'], // URL mismatch
    dominantColor: '#FF0000'
  };
  const cmpF = compareWebsiteAndPoster({ websiteData: webF, posterData: posterF, scanId: 'SCN-TEST-F' });

  const categoriesF = new Set(cmpF.proofCards.map(p => p.category));
  assert(categoriesF.has('brand_name_mismatch'), 'TEST F.1: Multi-issue detects brand mismatch');
  assert(categoriesF.has('price_mismatch'), 'TEST F.2: Multi-issue detects price/discount violation');
  assert(categoriesF.has('delivery_claims_mismatch'), 'TEST F.3: Multi-issue detects drone delivery violation');
  assert(categoriesF.has('return_policy_mismatch'), 'TEST F.4: Multi-issue detects return policy conflict');
  assert(categoriesF.has('incorrect_website_url'), 'TEST F.5: Multi-issue detects competitor URL');
  assert(cmpF.proofCards.length >= 5, `TEST F.6: Generates distinct cards for all violations (${cmpF.proofCards.length} generated)`);

  // ─────────────────────────────────────────────────────────────
  // SCENARIO G: Knowledge Base Empty / Disabled Fallback
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO G: Empty Knowledge Base Fallback ---');
  const cmpG = compareWebsiteAndPoster({
    websiteData: { brandName: 'StandaloneBrand', contactInfo: { websiteUrl: 'https://standalone.com' }, discounts: [] },
    posterData: { brandName: 'StandaloneBrand', rawText: 'StandaloneBrand standard catalog' },
    scanId: 'SCN-TEST-G'
  });

  assert(cmpG !== null && cmpG.complianceScore !== undefined, 'TEST G.1: Scan completes normally when KB is empty');
  assert(Array.isArray(cmpG.proofCards), 'TEST G.2: Proof cards structure maintained with built-in compliance baseline');

  // ─────────────────────────────────────────────────────────────
  // SCENARIO H: Invalid Input & DNS Failure Graceful Recovery
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO H: Invalid Input & DNS Failure Recovery ---');
  const webH = await scrapeWebsiteBrandData('https://nonexistent-broken-domain-999-xyz.org', 'BrokenBrand');
  const cmpH = compareWebsiteAndPoster({
    websiteData: webH,
    posterData: { brandName: 'BrokenBrand', rawText: 'BrokenBrand poster text' },
    scanId: 'SCN-TEST-H'
  });

  assert(webH.isBrokenUrl === true, 'TEST H.1: Nonexistent URL flagged as broken without Node exception');
  assert(webH.crawlStatus === 'FAILED', 'TEST H.2: Scraper records FAILED crawl status');
  assert(cmpH.proofCards.some(p => p.title.includes('Domain Unreachable')), 'TEST H.3: Clean Proof Card generated for domain failure');

  // ─────────────────────────────────────────────────────────────
  // SCENARIO I: Scan Result Persistence & Refresh Integrity
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO I: MongoDB Atlas Persistence & Repeat Fetch Integrity ---');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });

  const creator = await User.findOne({ email: 'creator@technova.io' });
  const testScanId = `SCN-PERSIST-${Date.now()}`;

  const createdScan = await ComplianceScan.create({
    scanId: testScanId,
    companyName: 'TechNova',
    campaignName: 'Persistence Test Campaign',
    websiteUrl: 'https://technova.io',
    status: 'PENDING_REVIEW',
    submittedBy: creator._id,
    creator: creator._id,
    complianceScore: cmpF.complianceScore,
    proofCards: cmpF.proofCards,
    verificationCoverage: cmpF.verificationCoverage,
    unverifiedElementsCount: cmpF.unverifiedElementsCount,
    totalProofCards: cmpF.proofCards.length,
    inspectedPages: cmpF.inspectedPages,
    sideBySideComparison: cmpF.sideBySideComparison,
  });

  // Fetch 1: Verify saved data
  const fetch1 = await ComplianceScan.findOne({ scanId: testScanId }).lean();
  assert(fetch1 && fetch1.scanId === testScanId, 'TEST I.1: Scan successfully saved in MongoDB Atlas');
  assert(fetch1.proofCards.length === cmpF.proofCards.length, `TEST I.2: Proof card count perfectly preserved (${fetch1.proofCards.length})`);
  assert(fetch1.verificationCoverage === cmpF.verificationCoverage, 'TEST I.3: Verification coverage persisted');

  // Fetch 2 (simulating page reload after navigation)
  const fetch2 = await ComplianceScan.findOne({ scanId: testScanId }).lean();
  assert(fetch2.complianceScore === fetch1.complianceScore, 'TEST I.4: Compliance score identical after re-fetch / page reload');
  assert(JSON.stringify(fetch2.proofCards) === JSON.stringify(fetch1.proofCards), 'TEST I.5: Proof cards byte-identical across multiple requests');

  // ─────────────────────────────────────────────────────────────
  // SCENARIO J: Repeat Scans & Isolation (No Data Bleed)
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- SCENARIO J: Repeat Independent Scans Isolation ---');
  const scanId1 = `SCN-ISO-1-${Date.now()}`;
  const scanId2 = `SCN-ISO-2-${Date.now()}`;

  const scan1 = await ComplianceScan.create({
    scanId: scanId1,
    companyName: 'Brand Alpha',
    campaignName: 'Alpha Launch',
    websiteUrl: 'https://alpha.com',
    status: 'PENDING_REVIEW',
    complianceScore: 95,
    proofCards: [{
      issueId: 'ALPHA-001',
      title: 'Alpha Note',
      severity: 'Low',
      explanation: 'Alpha explanation rationale',
      suggestedCorrection: 'Alpha suggested correction'
    }]
  });

  const scan2 = await ComplianceScan.create({
    scanId: scanId2,
    companyName: 'Brand Beta',
    campaignName: 'Beta Launch',
    websiteUrl: 'https://beta.com',
    status: 'SUBMITTED_FOR_REVIEW',
    complianceScore: 40,
    proofCards: [{
      issueId: 'BETA-001',
      title: 'Beta Warning',
      severity: 'Critical',
      explanation: 'Beta explanation rationale',
      suggestedCorrection: 'Beta suggested correction'
    }]
  });

  const reloaded1 = await ComplianceScan.findOne({ scanId: scanId1 });
  const reloaded2 = await ComplianceScan.findOne({ scanId: scanId2 });

  assert(reloaded1.companyName === 'Brand Alpha' && reloaded1.complianceScore === 95, 'TEST J.1: Scan 1 retains its unique brand and score');
  assert(reloaded2.companyName === 'Brand Beta' && reloaded2.complianceScore === 40, 'TEST J.2: Scan 2 retains its unique brand and score');
  assert(reloaded1.proofCards[0].issueId === 'ALPHA-001', 'TEST J.3: Scan 1 proof cards not overwritten by Scan 2');
  assert(reloaded2.proofCards[0].issueId === 'BETA-001', 'TEST J.4: Scan 2 proof cards isolated from Scan 1');

  // Clean up test records
  await ComplianceScan.deleteMany({ scanId: { $in: [testScanId, scanId1, scanId2] } });

  console.log('\n===========================================================');
  console.log(` FINAL RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('===========================================================');

  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

runFullSuite().catch(err => {
  console.error('Test Suite Error:', err);
  process.exit(1);
});
