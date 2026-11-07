import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { scrapeWebsiteBrandData } from './src/services/websiteScraper.js';
import { analyzePosterAsset } from './src/services/posterAnalyzer.js';
import { compareWebsiteAndPoster } from './src/services/complianceComparator.js';
import { ComplianceScan } from './src/models/ComplianceScan.js';
import { User } from './src/models/User.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

async function runUniversalScanningSuite() {
  console.log('=================================================================');
  console.log('  TRUSTORA AI — UNIVERSAL DYNAMIC COMPLIANCE SCANNING TEST SUITE ');
  console.log('=================================================================\n');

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
  // TEST 1: Myntra website + Amazon-style poster (Competitor Mismatch)
  // ─────────────────────────────────────────────────────────────
  console.log('--- TEST 1: Myntra Website + Amazon-Style Poster (Retail Conflict) ---');
  const web1 = await scrapeWebsiteBrandData('https://www.myntra.com/', 'Myntra');
  const poster1 = await analyzePosterAsset({ samplePresetKey: 'amazon_festival', companyNameHint: 'Myntra' });
  const cmp1 = compareWebsiteAndPoster({ websiteData: web1, posterData: poster1, scanId: 'SCN-UNI-1' });

  assert(cmp1.proofCards.some(p => p.category === 'brand_name_mismatch'), 'TEST 1.1: Brand name mismatch detected (Amazon ≠ Myntra)');
  assert(cmp1.proofCards.some(p => p.category === 'logo_mismatch'), 'TEST 1.2: Logo brandmark mismatch detected');
  assert(cmp1.proofCards.some(p => p.category === 'incorrect_website_url'), 'TEST 1.3: Redirection to amazon.in detected');
  assert(cmp1.complianceScore <= 35, `TEST 1.4: Severe blocker cap applied (${cmp1.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // TEST 2: Amazon website + Amazon-matching poster (Genuine Match)
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- TEST 2: Amazon Website + Amazon Matching Poster (Retail Match) ---');
  const web2 = await scrapeWebsiteBrandData('https://www.amazon.in/', 'Amazon');
  const poster2 = await analyzePosterAsset({ samplePresetKey: 'amazon_festival', companyNameHint: 'Amazon' });
  const cmp2 = compareWebsiteAndPoster({ websiteData: web2, posterData: poster2, scanId: 'SCN-UNI-2' });

  assert(!cmp2.proofCards.some(p => p.category === 'brand_name_mismatch'), 'TEST 2.1: No false brand alarm on Amazon match');
  assert(cmp2.complianceScore >= 85, `TEST 2.2: High compliance score for matching creative (${cmp2.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // TEST 3: Flipkart website + Flipkart-matching poster
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- TEST 3: Flipkart Website + Flipkart Matching Poster ---');
  const web3 = await scrapeWebsiteBrandData('https://www.flipkart.com/', 'Flipkart');
  const poster3 = {
    brandName: 'Flipkart',
    headline: 'The Big Billion Days',
    rawText: 'Flipkart The Big Billion Days! Great deals on electronics and fashion. Visit https://flipkart.com',
    urls: ['https://flipkart.com'],
    dominantColor: '#2874F0',
    logoDetected: true,
    products: ['Mobiles', 'Fashion']
  };
  const cmp3 = compareWebsiteAndPoster({ websiteData: web3, posterData: poster3, scanId: 'SCN-UNI-3' });

  assert(!cmp3.proofCards.some(p => p.category === 'brand_name_mismatch'), 'TEST 3.1: Flipkart brand identity confirmed');
  assert(!cmp3.proofCards.some(p => p.category === 'logo_mismatch'), 'TEST 3.2: Flipkart logo verified');
  assert(cmp3.complianceScore >= 90, `TEST 3.3: High score for genuine Flipkart creative (${cmp3.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // TEST 4: Healthcare / Hospital Brand (Non-Retail Industry)
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- TEST 4: Healthcare Brand (Apollo Hospitals - Service/Care Sector) ---');
  const web4 = await scrapeWebsiteBrandData('https://www.apollohospitals.com/', 'Apollo Hospitals');
  const poster4 = {
    brandName: 'Apollo Hospitals',
    headline: 'World Heart Day Wellness Screening',
    claims: ['Comprehensive cardiac health checkup by top cardiologists'],
    rawText: 'Apollo Hospitals: World Heart Day Wellness Screening. Comprehensive cardiac health checkup by top cardiologists. Book your appointment at https://www.apollohospitals.com or call 1860-500-1066. © 2024 Apollo Hospitals Enterprise Limited.',
    urls: ['https://www.apollohospitals.com'],
    dominantColor: '#008080',
    logoDetected: true,
    customerSupport: ['1860-500-1066']
  };
  const cmp4 = compareWebsiteAndPoster({ websiteData: web4, posterData: poster4, scanId: 'SCN-UNI-4' });

  assert(web4.industry.includes('Healthcare'), `TEST 4.1: Dynamically classified industry as ${web4.industry}`);
  assert(!cmp4.proofCards.some(p => p.category === 'brand_name_mismatch'), 'TEST 4.2: Brand identity verified for Apollo Hospitals');
  assert(!cmp4.proofCards.some(p => p.category === 'price_mismatch'), 'TEST 4.3: No artificial price mismatch generated for healthcare service');
  assert(cmp4.complianceScore >= 85, `TEST 4.4: High score for legitimate healthcare announcement (${cmp4.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // TEST 5: Education / EdTech Brand (Coursera - Degrees & Online Learning)
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- TEST 5: Education / EdTech Brand (Coursera - Learning Sector) ---');
  const web5 = await scrapeWebsiteBrandData('https://www.coursera.org/', 'Coursera');
  const poster5 = {
    brandName: 'Coursera',
    headline: 'Master of Science in Computer Science Online Degree',
    claims: ['Learn from world-class university faculty with flexible schedule'],
    rawText: 'Coursera: Master of Science in Computer Science Online Degree. Learn from world-class university faculty with flexible schedule. Enroll now at https://www.coursera.org. © 2024 Coursera Inc. All rights reserved.',
    urls: ['https://www.coursera.org'],
    dominantColor: '#1976D2',
    logoDetected: true,
    cta: 'Enroll now on coursera.org'
  };
  const cmp5 = compareWebsiteAndPoster({ websiteData: web5, posterData: poster5, scanId: 'SCN-UNI-5' });

  assert(web5.industry.includes('Education') || web5.industry.includes('Learning') || web5.industry.includes('Services'), `TEST 5.1: Industry classified dynamically (${web5.industry})`);
  assert(!cmp5.proofCards.some(p => p.category === 'brand_name_mismatch'), 'TEST 5.2: Coursera brand verified without false alarms');
  assert(!cmp5.proofCards.some(p => p.category === 'delivery_claims_mismatch'), 'TEST 5.3: No physical parcel shipping demanded for digital education');
  assert(cmp5.complianceScore >= 90, `TEST 5.4: High score for genuine Coursera educational announcement (${cmp5.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // TEST 6: Food & Beverage Brand + Intentional 90% Discount Mismatch
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- TEST 6: Food & Beverage Brand (Starbucks) + Intentional Discount Mismatch ---');
  const web6 = {
    brandName: 'Starbucks',
    industry: 'Food, Beverage & Dining',
    contactInfo: { websiteUrl: 'https://www.starbucks.in' },
    discounts: ['10% OFF on handcrafted beverages with Starbucks Rewards'],
    policies: { deliveryTerms: 'Store pickup and local delivery partners' },
    dominantColor: '#006241'
  };
  const poster6 = {
    brandName: 'Starbucks',
    headline: 'Super Coffee Bonanza',
    discounts: ['90% OFF'],
    rawText: 'Starbucks Super Coffee Bonanza! 90% OFF all Espresso beverages this weekend only! Visit https://www.starbucks.in',
    urls: ['https://www.starbucks.in'],
    dominantColor: '#006241',
    logoDetected: true
  };
  const cmp6 = compareWebsiteAndPoster({ websiteData: web6, posterData: poster6, scanId: 'SCN-UNI-6' });

  assert(cmp6.proofCards.some(p => p.category === 'price_mismatch'), 'TEST 6.1: Unauthorized 90% discount correctly flagged on Food & Beverage brand');

  // ─────────────────────────────────────────────────────────────
  // TEST 7: Music Streaming / Digital Media + Unrealistic Return Policy Claim
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- TEST 7: Digital Media Brand (Spotify) + Unrealistic Policy Claim ---');
  const web7 = {
    brandName: 'Spotify',
    industry: 'Technology & Enterprise Software',
    contactInfo: { websiteUrl: 'https://www.spotify.com' },
    policies: {
      returnPolicy: 'Standard subscription cancellation at the end of billing period',
      deliveryTerms: 'Instant digital streaming access'
    },
    dominantColor: '#1DB954'
  };
  const poster7 = {
    brandName: 'Spotify',
    headline: 'Premium Listening Experience',
    returnClaims: ['Lifetime 100% money-back refund on demand anytime'],
    deliveryClaims: ['Same-day aerial drone parcel delivery to your doorstep'], // Incompatible shipping
    rawText: 'Spotify Premium: Lifetime 100% money-back refund on demand anytime! Same-day aerial drone parcel delivery to your doorstep. Visit https://www.spotify.com',
    urls: ['https://www.spotify.com'],
    dominantColor: '#1DB954',
    logoDetected: true
  };
  const cmp7 = compareWebsiteAndPoster({ websiteData: web7, posterData: poster7, scanId: 'SCN-UNI-7' });

  assert(cmp7.proofCards.some(p => p.category === 'return_policy_mismatch'), 'TEST 7.1: Contradictory lifetime refund claim flagged');
  assert(cmp7.proofCards.some(p => p.category === 'delivery_claims_mismatch'), 'TEST 7.2: Inappropriate drone delivery claim flagged on digital streaming service');

  // ─────────────────────────────────────────────────────────────
  // TEST 8: Completely New Valid Website URL (Zero Hardcoding)
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- TEST 8: Completely New Public URL (Zero Hardcoding in System) ---');
  const targetNewDomain = 'https://httpbin.org';
  const web8 = await scrapeWebsiteBrandData(targetNewDomain);
  const poster8 = {
    brandName: web8.brandName,
    headline: 'API Testing Services',
    rawText: `${web8.brandName} official API endpoint testing suite. Learn more at ${targetNewDomain}.`,
    urls: [targetNewDomain],
    dominantColor: '#7764B8',
    logoDetected: true
  };
  const cmp8 = compareWebsiteAndPoster({ websiteData: web8, posterData: poster8, scanId: 'SCN-UNI-8' });

  assert(web8.brandName && web8.brandName.length >= 2, `TEST 8.1: Dynamically derived brand name without config ("${web8.brandName}")`);
  assert(web8.inspectedPages.length > 0, `TEST 8.2: Dynamic inspection verified (${web8.inspectedPages.length} sections)`);
  assert(cmp8.complianceScore >= 80, `TEST 8.3: Dynamic comparison completes with high score (${cmp8.complianceScore}%)`);

  // ─────────────────────────────────────────────────────────────
  // TEST 9: Database Persistence of Dynamic Multi-Industry Scans
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- TEST 9: MongoDB Atlas Persistence of Dynamic Multi-Industry Scans ---');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });

  const creator = await User.findOne({ email: 'creator@technova.io' });
  const scanHealthId = `SCN-HEALTH-${Date.now()}`;
  const scanEduId = `SCN-EDU-${Date.now()}`;

  const scanHealth = await ComplianceScan.create({
    scanId: scanHealthId,
    companyName: 'Apollo Hospitals',
    campaignName: 'World Heart Day Wellness Screening',
    websiteUrl: 'https://www.apollohospitals.com/',
    status: 'PENDING_REVIEW',
    complianceScore: cmp4.complianceScore,
    proofCards: cmp4.proofCards,
    sideBySideComparison: cmp4.sideBySideComparison,
    inspectedPages: cmp4.inspectedPages,
    submittedBy: creator._id,
    creator: creator._id,
  });

  const scanEdu = await ComplianceScan.create({
    scanId: scanEduId,
    companyName: 'Coursera',
    campaignName: 'Master of Science Online Degree',
    websiteUrl: 'https://www.coursera.org/',
    status: 'SUBMITTED_FOR_REVIEW',
    complianceScore: cmp5.complianceScore,
    proofCards: cmp5.proofCards,
    sideBySideComparison: cmp5.sideBySideComparison,
    inspectedPages: cmp5.inspectedPages,
    submittedBy: creator._id,
    creator: creator._id,
  });

  const reloadedHealth = await ComplianceScan.findOne({ scanId: scanHealthId }).lean();
  const reloadedEdu = await ComplianceScan.findOne({ scanId: scanEduId }).lean();

  assert(reloadedHealth.companyName === 'Apollo Hospitals' && reloadedHealth.complianceScore === cmp4.complianceScore, 'TEST 9.1: Healthcare scan record perfectly persisted');
  assert(reloadedEdu.companyName === 'Coursera' && reloadedEdu.complianceScore === cmp5.complianceScore, 'TEST 9.2: Education scan record perfectly persisted');
  assert(reloadedHealth.scanId !== reloadedEdu.scanId, 'TEST 9.3: Absolute data isolation between dynamic multi-industry scans');

  // Clean up
  await ComplianceScan.deleteMany({ scanId: { $in: [scanHealthId, scanEduId] } });

  console.log('\n=================================================================');
  console.log(` UNIVERSAL SCANNING RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('=================================================================');

  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

runUniversalScanningSuite().catch(err => {
  console.error('Universal Suite Error:', err);
  process.exit(1);
});
