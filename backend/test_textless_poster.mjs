import { analyzePosterAsset } from './src/services/posterAnalyzer.js';
import { compareWebsiteAndPoster } from './src/services/complianceComparator.js';

async function run() {
  const imagePath = 'C:/Users/Asus/.gemini/antigravity/brain/98319435-1168-4af1-b466-c1f3e70009a6/.user_uploaded/media_1794061973533_4080d29c.jpg';
  
  console.log('Testing poster analysis on abstract image with no text...');
  const posterResult = await analyzePosterAsset({
    filePath: imagePath,
    fileName: 'TechNova_Abstract_Poster.jpg',
    fileMimeType: 'image/jpeg',
    companyNameHint: 'TechNova Global',
    samplePresetKey: 'violations', // Even if preset passed, since file exists it must NOT use preset!
  });

  console.log('--- Poster Analysis Result ---');
  console.log('rawText length:', posterResult.rawText.length);
  console.log('rawText value:', JSON.stringify(posterResult.rawText));
  console.log('brandName:', JSON.stringify(posterResult.brandName));
  console.log('ocrSource:', posterResult.ocrSource);
  console.log('ocrFailed:', posterResult.ocrFailed);
  console.log('headline:', JSON.stringify(posterResult.headline));
  console.log('discounts:', posterResult.discounts);
  console.log('prices:', posterResult.prices);
  console.log('claims:', posterResult.claims);

  const websiteData = {
    brandName: 'TechNova Global',
    legalName: 'TechNova Global Inc.',
    contactInfo: { websiteUrl: 'https://technova.io', email: 'contact@technova.io' },
    isCrawlBlocked: false,
    categories: ['Cloud Computing', 'AI Solutions'],
    products: ['TechNova Enterprise Cloud'],
    prices: [],
    discounts: [],
    hasPublishedPricing: false,
    hasPublishedDiscounts: false,
  };

  const comparison = compareWebsiteAndPoster({
    websiteData,
    posterData: posterResult,
    scanId: 'SCN-TEST-NOTEXT',
  });

  console.log('--- Comparison Result ---');
  console.log('Compliance Score:', comparison.complianceScore);
  console.log('Proof Cards Count:', comparison.proofCards.length);
  comparison.proofCards.forEach((c, idx) => {
    console.log(`Card ${idx + 1}: ${c.title} [${c.verificationStatus}] Severity: ${c.severity}`);
  });

  if (posterResult.rawText !== '') {
    throw new Error('FAILED: rawText should be empty for image without text!');
  }
  if (posterResult.brandName !== '') {
    throw new Error('FAILED: brandName should be empty on poster without text!');
  }
  if (comparison.proofCards.some(c => c.title.toLowerCase().includes('blowout') || c.title.includes('85%'))) {
    throw new Error('FAILED: fake blowout preset text was injected!');
  }
  console.log('✅ TEST PASSED: 100% Truthful OCR with zero fake text injection!');
}

run().catch(e => {
  console.error('TEST FAILED:', e);
  process.exit(1);
});
