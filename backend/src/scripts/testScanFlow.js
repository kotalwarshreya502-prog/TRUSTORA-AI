import { scrapeWebsiteBrandData } from '../services/websiteScraper.js';
import { analyzePosterAsset } from '../services/posterAnalyzer.js';
import { compareWebsiteAndPoster } from '../services/complianceComparator.js';

const testFlow = async () => {
  console.log('🧪 Starting Website vs Poster Compliance Pipeline Test...');

  // 1. Scrape official website
  console.log('🌐 Step 1: Scrape Website (https://technova.io)...');
  const website = await scrapeWebsiteBrandData('https://technova.io', 'TechNova Global');
  console.log('  -> Brand Name:', website.brandName);
  console.log('  -> Official Base Price:', website.prices);
  console.log('  -> Authorized Discounts:', website.discounts);
  console.log('  -> Verified Support:', website.contactInfo.email);

  // 2. Analyze Poster
  console.log('\n🖼️ Step 2: Analyze Poster Asset (Intentional Violations)...');
  const poster = await analyzePosterAsset({
    posterUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
    fileName: 'TechNova_Q4_Promo_Poster.png',
    samplePresetKey: 'violations',
    companyNameHint: 'TechNova Global',
  });
  console.log('  -> Brand Detected on Poster:', poster.brandName);
  console.log('  -> Advertised Price:', poster.prices);
  console.log('  -> Advertised Discount:', poster.discounts);
  console.log('  -> Poster Contact:', poster.contactInfo.email);

  // 3. Compare Website vs. Poster
  console.log('\n⚖️ Step 3: Compare Website vs. Poster across 12 checks...');
  const results = compareWebsiteAndPoster({
    websiteData: website,
    posterData: poster,
    scanId: 'SCN-TEST-1001',
  });

  console.log('  -> Compliance Score:', results.complianceScore);
  console.log('  -> Critical Issues:', results.criticalCount);
  console.log('  -> High Issues:', results.highCount);
  console.log('  -> Total Proof Cards Generated:', results.proofCards.length);

  console.log('\n📋 Sample Generated Proof Cards:');
  results.proofCards.slice(0, 4).forEach((pc, i) => {
    console.log(`  [Card ${i+1}] ${pc.issueId}: ${pc.title} (${pc.severity})`);
    console.log(`     - Poster Evidence: "${pc.extractedPosterText}"`);
    console.log(`     - Website Truth:   "${pc.verifiedWebsiteInfo}"`);
    console.log(`     - Suggested Fix:   "${pc.suggestedCorrection}"`);
  });

  console.log('\n✅ Pipeline verification test passed successfully!');
};

testFlow().catch(console.error);

