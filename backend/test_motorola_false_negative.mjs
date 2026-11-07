import assert from 'assert';
import { analyzePosterAsset } from './src/services/posterAnalyzer.js';
import { scrapeWebsiteBrandData } from './src/services/websiteScraper.js';
import { compareWebsiteAndPoster } from './src/services/complianceComparator.js';

console.log('─────────────────────────────────────────────────────────────────────────────');
console.log('🧪 TEST SUITE: MOTOROLA G MAX FALSE-NEGATIVE DETECTION & AUDIT ACCURACY');
console.log('─────────────────────────────────────────────────────────────────────────────\n');

async function runTests() {
  let passed = 0;
  let total = 0;

  function test(desc, fn) {
    total++;
    try {
      fn();
      console.log(`  ✅ PASS: ${desc}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${desc}`);
      console.error(`     Error: ${err.message}`);
    }
  }

  // ── TEST 1: OCR Extraction of Motorola G Max, Specs, and Prices ───────────
  const motorolaPosterText = `
    Flipkart
    Big Billion Days Special
    Motorola G Max
    Only ₹30,000
    MRP ₹34,999
    50% OFF on first 1000 orders!
    Battery: 6000mAh TurboPower
    Camera: 50MP AI Quad Pixel with OIS
    Display: 6.8-inch FHD+ 120Hz
    RAM: 8GB RAM | 128GB Storage
    Shop Now on flipkart.com
  `;

  const posterData = await analyzePosterAsset({
    posterUrl: 'https://example.com/motorola-ad.png',
    fileName: 'motorola_g_max_ad.png',
    fileBuffer: null,
    filePath: null,
    samplePresetKey: '',
    companyNameHint: 'Flipkart',
  });

  // Mock text for unit testing extractor functions
  const { extractSpecifications, extractPriceDetails, extractProducts } = await import('./src/services/posterAnalyzer.js');
  const specs = extractSpecifications(motorolaPosterText);
  const priceDetails = extractPriceDetails(motorolaPosterText);
  const products = extractProducts(motorolaPosterText, 'Flipkart');

  test('1. Extracts Battery specification (6000mAh)', () => {
    assert.strictEqual(specs.battery, '6000mAh');
  });

  test('2. Extracts Camera specification (50MP AI)', () => {
    assert.ok(specs.camera.includes('50MP AI'));
  });

  test('3. Extracts Display specification (6.8-inch FHD+)', () => {
    assert.ok(specs.display.includes('6.8-inch'));
  });

  test('4. Extracts RAM and Storage specs', () => {
    assert.strictEqual(specs.ram, '8GB');
    assert.strictEqual(specs.storage, '128GB');
  });

  test('5. Distinguishes selling price (₹30,000) and MRP (₹34,999)', () => {
    assert.strictEqual(priceDetails.sellingPrice, '₹30,000');
    assert.strictEqual(priceDetails.originalPrice, '₹34,999');
    assert.strictEqual(priceDetails.calculatedDiscount, 14); // (34999-30000)/34999 = 14.28%
  });

  test('6. Extracts product model title "Motorola G Max"', () => {
    assert.ok(products.some(p => p.toLowerCase().includes('motorola g max')));
  });

  // ── TEST 2: Scraper Search Query Handling ────────────────────────────────
  const websiteData = await scrapeWebsiteBrandData('https://www.flipkart.com/search?q=motorola+g+max', 'Flipkart');

  test('7. Identifies search target product "motorola g max" from URL query', () => {
    assert.strictEqual(websiteData.searchedProduct, 'motorola g max');
    assert.strictEqual(websiteData.isSearchQuery, true);
  });

  test('8. Recognizes Flipkart brand from domain', () => {
    assert.strictEqual(websiteData.brandName, 'Flipkart');
  });

  // ── TEST 3: Multi-Check Comparison Against Flipkart ─────────────────────
  const fullPosterData = {
    brandName: 'Flipkart',
    logoDetected: true,
    logoUrl: 'https://example.com/flipkart-logo.png',
    products: ['Motorola G Max', 'Smartphones'],
    prices: ['₹30,000', '₹34,999'],
    priceDetails,
    specifications: specs,
    discounts: ['50% OFF'],
    claims: ['Free Delivery', '7-Day Replacement'],
    contactInfo: { email: '', phone: '', websiteUrl: 'flipkart.com' },
    dominantColor: '#2874F0',
    rawText: motorolaPosterText,
    ocrFailed: false,
    ocrSource: 'tesseract_file',
  };

  const comparison = compareWebsiteAndPoster({
    websiteData,
    posterData: fullPosterData,
    scanId: 'SCN-MOTO-TEST',
  });

  test('9. DOES NOT report false 100/100 score (Score is penalized)', () => {
    assert.ok(comparison.complianceScore < 100, `Expected score < 100, got ${comparison.complianceScore}`);
  });

  test('10. Generates Proof Cards (Total Proof Cards > 0)', () => {
    assert.ok(comparison.proofCards.length > 0, `Expected > 0 proof cards, got ${comparison.proofCards.length}`);
  });

  test('11. Detects Misleading Discount: 50% claimed vs 14% actual price savings', () => {
    const hasDiscountCard = comparison.proofCards.some(pc => pc.category === 'misleading_discount_claim');
    assert.ok(hasDiscountCard, 'Expected a misleading discount proof card');
  });

  test('12. Includes Hardware Specifications check in detected issues', () => {
    const hasSpecIssue = comparison.detectedIssuesSummary.some(iss => iss.type === 'product_specifications');
    assert.ok(hasSpecIssue, 'Expected product_specifications in detectedIssuesSummary');
  });

  test('13. Side-by-Side matrix includes specifications attribute', () => {
    assert.ok(comparison.sideBySideComparison.specifications, 'Expected specifications in sideBySideComparison');
    assert.ok(comparison.sideBySideComparison.specifications.poster.includes('6000mAh'));
  });

  test('14. Does not report false "Match" on unverified hardware specifications', () => {
    assert.notStrictEqual(comparison.sideBySideComparison.specifications.status, 'Match');
  });

  // ── TEST 4: Abstract Image (Zero Text) Truthfulness ─────────────────────
  const abstractComparison = compareWebsiteAndPoster({
    websiteData,
    posterData: {
      brandName: '',
      logoDetected: false,
      products: [],
      prices: [],
      discounts: [],
      claims: [],
      contactInfo: { email: '', phone: '', websiteUrl: '' },
      rawText: '',
      ocrFailed: false,
      ocrSource: 'tesseract_file',
    },
    scanId: 'SCN-ABSTRACT-TEST',
  });

  test('15. Abstract poster produces 0 fake mismatches', () => {
    assert.strictEqual(abstractComparison.criticalCount, 0);
  });

  test('16. Brand Name status is "Unable to Verify" for textless creative', () => {
    assert.strictEqual(abstractComparison.sideBySideComparison.brandName.status, 'Unable to Verify');
  });

  test('17. Generates truthful Needs_Verification card for manual visual review', () => {
    assert.strictEqual(abstractComparison.proofCards.length, 1);
    assert.strictEqual(abstractComparison.proofCards[0].verificationStatus, 'Needs_Verification');
  });

  console.log(`\n─────────────────────────────────────────────────────────────────────────────`);
  console.log(`📊 RESULTS: ${passed} of ${total} tests passed.`);
  console.log(`─────────────────────────────────────────────────────────────────────────────\n`);

  if (passed === total) {
    console.log('🎉 ALL TESTS PASSED! False-negative bug and audit accuracy verified successfully.\n');
  } else {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});
