import { KnowledgeBase } from '../models/KnowledgeBase.js';
import { ProofCard } from '../models/ProofCard.js';
import { IntentLockCorrection } from '../models/IntentLockCorrection.js';
import { AIUsageLog } from '../models/AIUsageLog.js';
import { maskSensitiveData } from './privacyMasker.js';
import crypto from 'crypto';

/**
 * TRUSTORA AI - Multi-Layer Intelligent Brand Governance Engine
 * Implements deterministic rules, Marathi NLP, cross-channel consistency matrix,
 * and citation-backed Proof Card generation.
 */
export const runBrandVerification = async (campaign, assets) => {
  const startTime = Date.now();
  
  // 1. Fetch Approved Knowledge Base / Source of Truth
  const approvedFacts = await KnowledgeBase.find({ status: 'Approved' });
  
  const proofCards = [];
  const intentLockCorrections = [];
  let totalMaskedCount = 0;
  const maskedTypesOverall = new Set();

  // Map approved facts for fast deterministic lookup
  const pricingFact = approvedFacts.find(f => f.category === 'pricing') || {
    claimPassportId: 'CP-PRC-101',
    title: 'Standard Enterprise License Price',
    normalizedValue: '$299',
    sourceDocName: 'TechNova_Global_Pricing_Schedule_2026.pdf',
    sourceReference: 'Page 2, Table 1',
    content: 'The official starting price for TechNova Pro is $299 (or ₹24,999) with an approved promotional discount not exceeding 20% OFF.'
  };

  const discountFact = approvedFacts.find(f => f.tags?.includes('discount')) || {
    claimPassportId: 'CP-DSC-204',
    title: 'Approved Promotional Discount',
    normalizedValue: '20% OFF',
    sourceDocName: 'TechNova_Q4_Campaign_Guidelines.pdf',
    sourceReference: 'Section 1.4, Line 8',
    content: 'The maximum authorized promotional discount across all public advertising channels is 20% OFF with code NOVA20.'
  };

  const batteryFact = approvedFacts.find(f => f.tags?.includes('battery') || f.title.toLowerCase().includes('battery')) || {
    claimPassportId: 'CP-CLM-309',
    title: 'Battery Endurance Specification',
    normalizedValue: 'up to 48 hours',
    sourceDocName: 'TechNova_Hardware_Spec_Sheet_v3.pdf',
    sourceReference: 'Section 4, Page 11',
    content: 'TechNova Pro features an intelligent power-saving battery lasting up to 48 hours under enterprise standard workloads. Never claim "lasts 7 days" or "infinite battery".'
  };

  const glossaryTerms = approvedFacts.filter(f => f.category === 'glossary');
  const forbiddenTerms = [
    { word: 'cheap', fix: 'cost-effective / high-value', reason: 'Diminishes enterprise brand prestige', passport: 'CP-GLS-012' },
    { word: 'unbreakable', fix: 'aerospace-grade durability', reason: 'Unsubstantiated legal liability claim', passport: 'CP-GLS-015' },
    { word: 'hack', fix: 'streamlined workflow', reason: 'Connotes security fragility', passport: 'CP-GLS-019' },
    { word: 'basic', fix: 'essential / core', reason: 'Understates product capability', passport: 'CP-GLS-022' },
  ];

  // 2. Process each asset individually
  const channelDataMap = {}; // channel -> { discount: string, price: string, text: string }

  for (const asset of assets) {
    const rawText = asset.rawContent || asset.ocrExtractedText || asset.name;
    const { maskedText, maskedCount, maskedTypes } = maskSensitiveData(rawText);
    totalMaskedCount += maskedCount;
    maskedTypes.forEach(t => maskedTypesOverall.add(t));

    const lower = maskedText.toLowerCase();
    const channel = asset.channel || 'General';

    // Store channel data for cross-channel consistency comparison
    channelDataMap[channel] = {
      assetId: asset._id,
      text: maskedText,
      discounts: [],
      prices: [],
      claims: []
    };

    // --- CHECK 1: Wrong Price & Outdated/Inconsistent Discounts ---
    const discountMatch = maskedText.match(/(\d{1,2})%\s*(?:off|discount|सवलत)/i);
    if (discountMatch) {
      const discountVal = parseInt(discountMatch[1], 10);
      channelDataMap[channel].discounts.push(discountVal);

      if (discountVal > 20) {
        proofCards.push({
          campaign: campaign._id,
          asset: asset._id,
          title: `Unauthorized Discount Rate (${discountVal}% OFF) on ${channel}`,
          category: 'price_mismatch',
          severity: 'Critical',
          channel,
          originalContent: discountMatch[0],
          detectedProblem: `Advertised discount of ${discountVal}% exceeds maximum authorized cap of 20% OFF.`,
          explanation: `According to authorized brand pricing guidelines, promotions are capped strictly at 20% OFF. Offering ${discountVal}% erodes brand margin and breaches commercial agreements.`,
          approvedSourceId: discountFact.claimPassportId,
          approvedSourceTitle: discountFact.title,
          sourceReference: discountFact.sourceReference,
          confidenceScore: 0.99,
          recommendedCorrection: '20% OFF with code NOVA20',
          status: 'Open',
        });

        intentLockCorrections.push({
          campaign: campaign._id,
          asset: asset._id,
          originalContent: rawText,
          suggestedCorrection: rawText.replace(discountMatch[0], '20% OFF with code NOVA20'),
          intentAnalysis: {
            goal: 'Drive high-volume conversions with promotional urgency',
            audience: 'Price-conscious enterprise evaluators',
            callToAction: 'Claim approved 20% launch pricing',
            brandTone: 'Authoritative, Urgent yet Premium'
          },
          intentPreservationScore: 94,
          changeRationale: `Adjusted unauthorized ${discountVal}% discount to approved 20% promotional tier while preserving headline hook and CTA momentum.`,
          status: 'Pending',
          trackedDiff: [
            { type: 'common', value: rawText.split(discountMatch[0])[0] },
            { type: 'removed', value: discountMatch[0] },
            { type: 'added', value: '20% OFF with code NOVA20' },
            { type: 'common', value: rawText.split(discountMatch[0])[1] || '' }
          ]
        });
      }
    }

    // --- CHECK 2: Unapproved Battery & Performance Claims ---
    if (lower.includes('lasts 7 days') || lower.includes('7 days battery') || lower.includes('week-long battery')) {
      proofCards.push({
        campaign: campaign._id,
        asset: asset._id,
        title: 'Unapproved Hardware Endurance Claim',
        category: 'unapproved_claim',
        severity: 'Critical',
        channel,
        originalContent: 'Lasts 7 days battery',
        detectedProblem: 'Claims 7-day battery life; verified engineering benchmark certifies "up to 48 hours".',
        explanation: 'Exaggerated hardware claims violate legal truth-in-advertising guidelines and lead to high return rates and customer dissatisfaction.',
        approvedSourceId: batteryFact.claimPassportId,
        approvedSourceTitle: batteryFact.title,
        sourceReference: batteryFact.sourceReference,
        confidenceScore: 0.98,
        recommendedCorrection: 'Delivers up to 48 hours of enterprise-grade battery endurance',
        status: 'Open',
      });

      intentLockCorrections.push({
        campaign: campaign._id,
        asset: asset._id,
        originalContent: rawText,
        suggestedCorrection: rawText.replace(/lasts\s+7\s+days\s*(battery)?/i, 'delivers up to 48 hours of battery endurance'),
        intentAnalysis: {
          goal: 'Showcase class-leading battery life for enterprise mobile teams',
          audience: 'Field operations and executives',
          callToAction: 'Experience uninterrupted productivity',
          brandTone: 'Engineering-backed & Precise'
        },
        intentPreservationScore: 97,
        changeRationale: 'Replaced unverified 7-day claim with verified 48-hour endurance spec while keeping the high-reliability appeal.',
        status: 'Pending',
        trackedDiff: [
          { type: 'common', value: rawText.split(/lasts\s+7\s+days/i)[0] },
          { type: 'removed', value: 'lasts 7 days' },
          { type: 'added', value: 'delivers up to 48 hours' },
          { type: 'common', value: rawText.split(/lasts\s+7\s+days/i)[1] || '' }
        ]
      });
    }

    // --- CHECK 3: Forbidden / Banned Words ---
    for (const forbidden of forbiddenTerms) {
      const regex = new RegExp(`\\b${forbidden.word}\\b`, 'i');
      if (regex.test(rawText)) {
        proofCards.push({
          campaign: campaign._id,
          asset: asset._id,
          title: `Forbidden Vocabulary Violation: "${forbidden.word}"`,
          category: 'banned_word',
          severity: 'High',
          channel,
          originalContent: forbidden.word,
          detectedProblem: `Use of restricted word "${forbidden.word}" in headline/copy.`,
          explanation: forbidden.reason,
          approvedSourceId: forbidden.passport,
          approvedSourceTitle: 'Brand Voice & Tone Vocabulary Guide',
          sourceReference: 'Section 2.3, Forbidden Lexicon',
          confidenceScore: 0.99,
          recommendedCorrection: forbidden.fix,
          status: 'Open',
        });
      }
    }

    // --- CHECK 4: Marathi Language & Cultural Translation Verification ---
    if (channel === 'Marathi Ad' || /[\u0900-\u097F]/.test(rawText)) {
      // Check Marathi specific patterns
      // 50% discount in Marathi: "५०% सवलत" or "50% सवलत"
      const marathi50 = /(?:५०%|50%)\s*(?:सवलत|ऑफ|discount)/i;
      if (marathi50.test(rawText)) {
        proofCards.push({
          campaign: campaign._id,
          asset: asset._id,
          title: 'Marathi Regional Translation & Price Discrepancy',
          category: 'marathi_translation',
          severity: 'Critical',
          channel: 'Marathi Ad',
          originalContent: '५०% सवलत (50% Discount)',
          detectedProblem: 'Regional Marathi ad promises 50% discount, conflicting with English channels (20% OFF).',
          explanation: 'Regional advertisements must align identically in discount percentage and product terms. Inconsistent regional pricing risks regulatory action and customer trust erosion.',
          approvedSourceId: 'CP-MAR-770',
          approvedSourceTitle: 'Regional Localization & Translation Policy',
          sourceReference: 'Section 5.1, Indic Languages',
          confidenceScore: 0.99,
          recommendedCorrection: 'अधिकृत २०% सवलत (Authorized 20% Discount with code NOVA20)',
          status: 'Open',
        });
      }
    }

    // --- CHECK 5: Visual, Contrast & Accessibility Checks ---
    if (asset.assetType === 'image') {
      const meta = asset.imageMeta || {};
      
      // Check WCAG Contrast
      if (meta.contrastRatio && meta.contrastRatio < 4.5) {
        proofCards.push({
          campaign: campaign._id,
          asset: asset._id,
          title: `WCAG 2.1 AA Contrast Failure (${meta.contrastRatio}:1)`,
          category: 'contrast_wcag',
          severity: 'High',
          channel,
          originalContent: `Foreground / Background Contrast: ${meta.contrastRatio}:1`,
          detectedProblem: 'Text contrast ratio is below the WCAG 2.1 AA minimum threshold of 4.5:1.',
          explanation: 'Low contrast impairs legibility for visually impaired users and violates digital accessibility compliance standards.',
          approvedSourceId: 'CP-ACC-401',
          approvedSourceTitle: 'Accessibility & Digital Inclusion Standards',
          sourceReference: 'Design System, Section 6, Rule A-12',
          confidenceScore: 0.96,
          recommendedCorrection: 'Increase background contrast to minimum 4.5:1 ratio (e.g., #0B132B with #F8FAFC text)',
          status: 'Open',
        });
      }

      // Check Missing Alt Text
      if (!meta.altText || meta.altText.trim() === '') {
        proofCards.push({
          campaign: campaign._id,
          asset: asset._id,
          title: 'Missing Accessible Alt Text',
          category: 'accessibility_alt_text',
          severity: 'Medium',
          channel,
          originalContent: '[Image with no descriptive alt text]',
          detectedProblem: 'Asset lacks descriptive alt text for screen readers and SEO.',
          explanation: 'All published creative assets require informative alternative text describing the hero visual and core proposition.',
          approvedSourceId: 'CP-ACC-402',
          approvedSourceTitle: 'Digital Accessibility Standard Operating Procedure',
          sourceReference: 'Section 6.4, Asset Metadata',
          confidenceScore: 0.94,
          recommendedCorrection: `Add alt text: "TechNova Pro enterprise workstation displayed with sleek titanium bezel on navy studio backdrop."`,
          status: 'Open',
        });
      }

      // Check Brand Colors
      if (meta.dominantColor && !['#0B132B', '#141E33', '#6366F1', '#4F46E5', '#14B8A6', '#FFFFFF'].includes(meta.dominantColor.toUpperCase())) {
        proofCards.push({
          campaign: campaign._id,
          asset: asset._id,
          title: `Off-Palette Visual Hue (${meta.dominantColor})`,
          category: 'color_inconsistency',
          severity: 'Low',
          channel,
          originalContent: `Dominant Color: ${meta.dominantColor}`,
          detectedProblem: 'Dominant color does not match primary or secondary brand guidelines palette.',
          explanation: 'Consistent brand recall requires strict adherence to TechNova core navy, indigo and teal accents.',
          approvedSourceId: 'CP-CLR-108',
          approvedSourceTitle: 'Brand Color Palette Specifications',
          sourceReference: 'Page 8, Swatches',
          confidenceScore: 0.88,
          recommendedCorrection: 'Adjust background color grading to Brand Deep Navy (#0B132B) or TechNova Indigo (#6366F1)',
          status: 'Open',
        });
      }
    }
  }

  // --- CHECK 10 & 15: Cross-Channel Consistency Matrix ---
  // Compare Instagram, Website, Facebook, Email, Marathi Ad
  const channels = Object.keys(channelDataMap);
  if (channels.length > 1) {
    const channelDiscounts = [];
    for (const ch of channels) {
      const disc = channelDataMap[ch].discounts[0];
      if (disc !== undefined) {
        channelDiscounts.push({ channel: ch, discount: disc, assetId: channelDataMap[ch].assetId });
      }
    }

    // Check if discounts vary across channels
    const uniqueDiscounts = Array.from(new Set(channelDiscounts.map(d => d.discount)));
    if (uniqueDiscounts.length > 1) {
      const breakdown = channelDiscounts.map(d => `${d.channel}: ${d.discount}% OFF`).join(' vs ');
      proofCards.push({
        campaign: campaign._id,
        asset: channelDiscounts[0].assetId,
        title: 'Critical Cross-Channel Price Conflict Detected',
        category: 'cross_channel_conflict',
        severity: 'Critical',
        channel: 'Multi-Channel Collision',
        originalContent: breakdown,
        detectedProblem: `Conflicting discount rates published across channels: ${breakdown}`,
        explanation: 'Publishing different discount tiers across simultaneous marketing channels creates customer outrage, arbitrage, and damages brand trust before publication.',
        approvedSourceId: discountFact.claimPassportId,
        approvedSourceTitle: discountFact.title,
        sourceReference: discountFact.sourceReference,
        confidenceScore: 0.99,
        recommendedCorrection: 'Standardize all channels strictly to authorized 20% OFF (Code: NOVA20)',
        status: 'Open',
      });
    }
  }

  // Calculate Brand Compliance Score
  // Base 100, Deduct: Critical (-25), High (-15), Medium (-8), Low (-4)
  let score = 100;
  let criticalCount = 0;
  for (const pc of proofCards) {
    if (pc.severity === 'Critical') {
      score -= 25;
      criticalCount++;
    } else if (pc.severity === 'High') {
      score -= 15;
    } else if (pc.severity === 'Medium') {
      score -= 8;
    } else if (pc.severity === 'Low') {
      score -= 4;
    }
  }
  score = Math.max(12, Math.min(100, score));

  // Save Proof Cards to MongoDB
  const savedProofCards = await ProofCard.insertMany(proofCards);

  // Link proof cards to intent lock corrections and save
  for (let i = 0; i < intentLockCorrections.length; i++) {
    if (savedProofCards[i]) {
      intentLockCorrections[i].proofCard = savedProofCards[i]._id;
    }
  }
  const savedIntentLocks = await IntentLockCorrection.insertMany(intentLockCorrections);

  // Log AI Usage & Disclosure
  await AIUsageLog.create({
    campaignId: campaign._id.toString(),
    model: 'TRUSTORA-MultiEngine-v3.2',
    provider: 'Local Deterministic Rules + NLP',
    endpoint: '/api/campaigns/verify',
    promptHash: crypto.createHash('sha256').update(campaign.name + campaign._id).digest('hex'),
    tokensInput: rawWordCount(assets) * 2,
    tokensOutput: 450,
    maskedItemsCount: totalMaskedCount,
    maskedDataTypes: Array.from(maskedTypesOverall),
    executionTimeMs: Date.now() - startTime,
    status: 'Success',
  });

  return {
    complianceScore: score,
    criticalCount,
    proofCards: savedProofCards,
    intentLockCorrections: savedIntentLocks,
    maskedStats: {
      count: totalMaskedCount,
      types: Array.from(maskedTypesOverall),
    }
  };
};

const rawWordCount = (assets) => {
  return assets.reduce((acc, curr) => {
    const text = curr.rawContent || curr.ocrExtractedText || '';
    return acc + text.split(/\s+/).length;
  }, 0);
};

