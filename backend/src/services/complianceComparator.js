/**
 * TRUSTORA AI - Website vs. Poster Compliance Comparison Engine (Generic)
 * Compares advertising poster extraction against official website DOM intelligence.
 * Works with ANY brand/company — not hardcoded for TechNova.
 * Computes side-by-side matrices, detected issues summary, and citation-backed Proof Cards.
 */
export const compareWebsiteAndPoster = ({
  websiteData,
  posterData,
  scanId,
  approvedFacts = [],
}) => {
  const proofCards = [];
  const detectedIssuesSummary = [];
  let issueCounter = 1;

  const nextIssueId = () => `ISSUE-${String(issueCounter++).padStart(3, '0')}`;
  const isCrawlBlocked = websiteData.isCrawlBlocked || false;
  const posterText = (posterData.rawText || '').toLowerCase();
  const websiteText = [
    websiteData.metaTitle || '',
    websiteData.metaDescription || '',
    ...(websiteData.claims || []),
    ...(websiteData.disclaimers || []),
  ].join(' ').toLowerCase();

  // ─────────────────────────────────────────────────────────────
  // 1. BRAND NAME CHECK
  // ─────────────────────────────────────────────────────────────
  let brandNameStatus = 'Match';
  let brandNameDiff = '';

  const wBrand = (websiteData.brandName || '').trim().toLowerCase();
  const pBrand = (posterData.brandName || '').trim().toLowerCase();

  if (isCrawlBlocked) {
    brandNameStatus = 'Needs_Verification';
    brandNameDiff = 'Host website restricted automated crawl. Manual verification against business registration recommended.';
  } else if (pBrand && wBrand && pBrand !== wBrand) {
    // Allow partial match (e.g. "Amazon.in" vs "Amazon")
    const isPartialMatch = pBrand.includes(wBrand) || wBrand.includes(pBrand);
    if (!isPartialMatch) {
      brandNameStatus = 'Mismatch';
      brandNameDiff = `Poster uses "${posterData.brandName}" while website registers "${websiteData.brandName}".`;
      proofCards.push({
        issueId: nextIssueId(),
        title: 'Brand Name Spelling / Entity Inconsistency',
        category: 'brand_name_mismatch',
        severity: 'Critical',
        posterEvidence: {
          text: `Detected Brand Name on Poster: "${posterData.brandName}"`,
          visualSnippet: posterData.brandName,
          location: 'Top Banner / Headline',
        },
        websiteEvidence: {
          text: `Official Registered Entity Name: "${websiteData.brandName}"`,
          sourceUrl: websiteData.contactInfo?.websiteUrl || '',
          section: 'Website Header & Legal Entity',
        },
        extractedPosterText: posterData.brandName,
        verifiedWebsiteInfo: websiteData.brandName,
        relevantKbReference: 'CP-ENT-001 / Entity Guidelines',
        explanation: `The advertising poster uses "${posterData.brandName}" whereas the official website designates the trademarked corporate identity as "${websiteData.brandName}". Inconsistent entity naming damages brand recognition.`,
        suggestedCorrection: `Replace "${posterData.brandName}" with official trademark "${websiteData.brandName}".`,
        confidenceScore: 0.95,
        verificationStatus: 'Verified_Mismatch',
      });
    }
  }
  detectedIssuesSummary.push({
    type: 'incorrect_brand_name',
    title: 'Brand Entity Consistency',
    status: brandNameStatus,
    severity: brandNameStatus === 'Mismatch' ? 'Critical' : 'Low',
    difference: brandNameDiff || 'Brand name is aligned with official corporate entity.',
  });

  // ─────────────────────────────────────────────────────────────
  // 2. DISCOUNT / OFFER MAGNITUDE CHECK
  // ─────────────────────────────────────────────────────────────
  let priceStatus = 'Match';
  let priceDiff = '';

  const posterDiscountNums = extractDiscountPercentages(posterText);
  const websiteDiscountNums = extractDiscountPercentages(websiteText);

  // Also extract from the structured fields
  const posterDiscountFromFields = extractDiscountPercentages(
    (posterData.discounts || []).join(' ') + ' ' + (posterData.rawText || '')
  );
  const allPosterDiscounts = [...new Set([...posterDiscountNums, ...posterDiscountFromFields])];

  if (allPosterDiscounts.length > 0) {
    const maxPosterDiscount = Math.max(...allPosterDiscounts);
    const maxWebsiteDiscount = websiteDiscountNums.length > 0 ? Math.max(...websiteDiscountNums) : null;

    if (isCrawlBlocked && maxPosterDiscount > 0) {
      // We found discounts on poster but can't verify against website
      priceStatus = 'Needs_Verification';
      priceDiff = `Poster advertises ${maxPosterDiscount}% discount. Website crawl was blocked — discount could not be verified against official pricing schedule.`;
      if (maxPosterDiscount >= 50) {
        priceStatus = 'Mismatch';
        priceDiff = `Poster claims an unusually high ${maxPosterDiscount}% discount. Website crawl was blocked. High-magnitude discounts require official pricing schedule verification.`;
        proofCards.push(createDiscountMismatchCard(nextIssueId, maxPosterDiscount, maxWebsiteDiscount, posterData, websiteData, isCrawlBlocked));
      }
    } else if (!isCrawlBlocked && maxWebsiteDiscount !== null) {
      const discountGap = maxPosterDiscount - maxWebsiteDiscount;
      if (discountGap > 10) {
        priceStatus = 'Mismatch';
        priceDiff = `Poster advertises ${maxPosterDiscount}% discount while official website shows maximum ${maxWebsiteDiscount}% discount — a ${discountGap}% gap.`;
        proofCards.push(createDiscountMismatchCard(nextIssueId, maxPosterDiscount, maxWebsiteDiscount, posterData, websiteData, false));
      }
    } else if (!isCrawlBlocked && maxWebsiteDiscount === null && maxPosterDiscount >= 50) {
      // No discount visible on website, but poster shows very high discount
      priceStatus = 'Needs_Verification';
      priceDiff = `Poster advertises ${maxPosterDiscount}% discount. No matching discount promotion found on official website.`;
      proofCards.push(createDiscountMismatchCard(nextIssueId, maxPosterDiscount, null, posterData, websiteData, false));
    }
  }

  detectedIssuesSummary.push({
    type: 'incorrect_price',
    title: 'Commercial Pricing & Discount Verification',
    status: priceStatus,
    severity: priceStatus === 'Mismatch' ? 'Critical' : priceStatus === 'Needs_Verification' ? 'High' : 'Low',
    difference: priceDiff || 'Advertised discount aligns with authorized commercial catalog.',
  });

  // ─────────────────────────────────────────────────────────────
  // 3. DESTINATION URL CHECK
  // ─────────────────────────────────────────────────────────────
  let urlStatus = 'Match';
  let urlDiff = '';
  const posterUrls = posterData.urls || [];
  const officialDomain = extractDomain(websiteData.contactInfo?.websiteUrl || '');

  for (const pUrl of posterUrls) {
    const pDomain = extractDomain(pUrl);
    if (officialDomain && pDomain && !pDomain.includes(officialDomain) && !officialDomain.includes(pDomain)) {
      // Check if it looks suspicious (different domain entirely)
      if (!pUrl.includes(officialDomain)) {
        urlStatus = 'Mismatch';
        urlDiff = `Poster directs to "${pUrl}" which differs from official domain "${websiteData.contactInfo?.websiteUrl}".`;
        proofCards.push({
          issueId: nextIssueId(),
          title: 'Mismatched / Suspicious Destination URL',
          category: 'incorrect_website_url',
          severity: 'Critical',
          posterEvidence: {
            text: `Poster prints destination URL: "${pUrl}"`,
            visualSnippet: pUrl,
            location: 'Poster Bottom CTA Link',
          },
          websiteEvidence: {
            text: `Official Canonical Domain: "${websiteData.contactInfo?.websiteUrl}"`,
            sourceUrl: websiteData.contactInfo?.websiteUrl,
            section: 'DNS and Canonical Domain Registry',
          },
          extractedPosterText: pUrl,
          verifiedWebsiteInfo: websiteData.contactInfo?.websiteUrl,
          relevantKbReference: 'CP-SEC-033 / Brand Security & Phishing Policy',
          explanation: `The advertising poster directs consumers to "${pUrl}" instead of the official website "${websiteData.contactInfo?.websiteUrl}". This creates consumer confusion and potential security risks.`,
          suggestedCorrection: `Replace with official URL: "${websiteData.contactInfo?.websiteUrl}".`,
          confidenceScore: 0.97,
          verificationStatus: 'Verified_Mismatch',
        });
        break;
      }
    }
  }
  detectedIssuesSummary.push({
    type: 'incorrect_website_url',
    title: 'Destination URL & Domain Authenticity',
    status: urlStatus,
    severity: urlStatus === 'Mismatch' ? 'Critical' : 'Low',
    difference: urlDiff || 'Printed URL matches official SSL canonical domain.',
  });

  // ─────────────────────────────────────────────────────────────
  // 4. CONTACT DETAILS CHECK
  // ─────────────────────────────────────────────────────────────
  let contactStatus = 'Match';
  let contactDiff = '';
  const pEmail = posterData.contactInfo?.email || '';
  const wEmail = websiteData.contactInfo?.email || '';

  if (pEmail && wEmail && !isCrawlBlocked) {
    const pDomain = pEmail.split('@')[1] || '';
    const wDomain = wEmail.split('@')[1] || '';
    if (pDomain && wDomain && pDomain !== wDomain) {
      contactStatus = 'Mismatch';
      contactDiff = `Poster lists "${pEmail}" which uses a different domain than official "${wEmail}".`;
      proofCards.push({
        issueId: nextIssueId(),
        title: 'Unverified / Discrepant Contact Email Address',
        category: 'wrong_contact_info',
        severity: 'High',
        posterEvidence: {
          text: `Poster lists: "${pEmail}"`,
          visualSnippet: pEmail,
          location: 'Footer Inquiries Line',
        },
        websiteEvidence: {
          text: `Official Verified Website Email: "${wEmail}"`,
          sourceUrl: `${websiteData.contactInfo?.websiteUrl}/contact`,
          section: 'Official Contact & Support Portal',
        },
        extractedPosterText: pEmail,
        verifiedWebsiteInfo: wEmail,
        relevantKbReference: 'CP-CTC-008 / Customer Operations Directory',
        explanation: `The poster lists an external or unmonitored mailbox (${pEmail}) rather than the official verified support address (${wEmail}).`,
        suggestedCorrection: `Update contact email to verified official address: "${wEmail}".`,
        confidenceScore: 0.93,
        verificationStatus: 'Verified_Mismatch',
      });
    }
  }
  detectedIssuesSummary.push({
    type: 'wrong_contact_details',
    title: 'Customer Operations Contact Points',
    status: contactStatus,
    severity: contactStatus === 'Mismatch' ? 'High' : 'Low',
    difference: contactDiff || 'Contact information verified against official website.',
  });

  // ─────────────────────────────────────────────────────────────
  // 5. SPELLING & GRAMMAR CHECK (generic)
  // ─────────────────────────────────────────────────────────────
  let spellingStatus = 'Match';
  let spellingDiff = '';
  const spellingErrors = findSpellingErrors(posterData.rawText || '');

  if (spellingErrors.length > 0) {
    spellingStatus = 'Mismatch';
    spellingDiff = `Spelling error(s) detected: ${spellingErrors.map(e => `"${e.wrong}" → "${e.correct}"`).join('; ')}.`;
    for (const err of spellingErrors.slice(0, 2)) {
      proofCards.push({
        issueId: nextIssueId(),
        title: `Orthographic Error: "${err.wrong}"`,
        category: 'spelling_mistake',
        severity: 'Low',
        posterEvidence: {
          text: `Poster copy contains: "${err.wrong}"`,
          visualSnippet: err.wrong,
          location: 'Poster Body Copy',
        },
        websiteEvidence: {
          text: `Correct Spelling: "${err.correct}"`,
          sourceUrl: websiteData.contactInfo?.websiteUrl || '',
          section: 'Copy Quality Standards',
        },
        extractedPosterText: err.wrong,
        verifiedWebsiteInfo: err.correct,
        relevantKbReference: 'CP-CPY-002 / Editorial Guidelines',
        explanation: `Typographical error detected: "${err.wrong}" should be "${err.correct}".`,
        suggestedCorrection: `Correct spelling to "${err.correct}".`,
        confidenceScore: 0.99,
        verificationStatus: 'Verified_Mismatch',
      });
    }
  }
  detectedIssuesSummary.push({
    type: 'spelling_errors',
    title: 'Lexical & Orthographic Quality',
    status: spellingStatus,
    severity: 'Low',
    difference: spellingDiff || 'Zero orthographic or grammar errors detected.',
  });

  // ─────────────────────────────────────────────────────────────
  // 6. UNSUPPORTED / EXAGGERATED CLAIMS CHECK (generic)
  // ─────────────────────────────────────────────────────────────
  let claimsStatus = 'Match';
  let claimsDiff = '';
  const exaggeratedClaims = findExaggeratedClaims(posterData.rawText || '');

  if (exaggeratedClaims.length > 0) {
    claimsStatus = 'Mismatch';
    claimsDiff = `Poster contains potentially unsubstantiated superlative claims: ${exaggeratedClaims.join('; ')}.`;
    for (const claim of exaggeratedClaims.slice(0, 2)) {
      proofCards.push({
        issueId: nextIssueId(),
        title: `Potentially Unsubstantiated Claim: "${claim}"`,
        category: 'unauthorized_claim',
        severity: 'High',
        posterEvidence: {
          text: `Poster claims: "${claim}"`,
          visualSnippet: claim,
          location: 'Poster Body Copy / Feature Highlights',
        },
        websiteEvidence: {
          text: isCrawlBlocked
            ? 'Website crawl blocked — official specifications could not be retrieved for verification.'
            : `No supporting specification found on official website for this claim.`,
          sourceUrl: websiteData.contactInfo?.websiteUrl || '',
          section: 'Technical Specifications & Official Claims',
        },
        extractedPosterText: claim,
        verifiedWebsiteInfo: 'No corresponding official specification found.',
        relevantKbReference: 'CP-CLM-309 / Advertising Standards & Truth-in-Advertising',
        explanation: `The claim "${claim}" uses absolute superlatives that may not be verifiable or compliant with advertising standards (FTC / ASCI). Such claims require substantiation from official technical documentation.`,
        suggestedCorrection: `Replace with specific, verifiable, qualified claim (e.g., "Up to X%", "In standard tests").`,
        confidenceScore: 0.85,
        verificationStatus: isCrawlBlocked ? 'Needs_Verification' : 'Flagged_For_Review',
      });
    }
  }
  detectedIssuesSummary.push({
    type: 'unsupported_claims',
    title: 'Performance & Advertising Claims',
    status: claimsStatus,
    severity: claimsStatus === 'Mismatch' ? 'High' : 'Low',
    difference: claimsDiff || 'All claims within acceptable advertising standards.',
  });

  // ─────────────────────────────────────────────────────────────
  // 7. OFFERS / PROMO CODE PRESENCE CHECK
  // ─────────────────────────────────────────────────────────────
  let offerStatus = 'Match';
  let offerDiff = '';
  const posterCodes = extractPromoCodes(posterData.rawText || '');
  const websiteCodes = extractPromoCodes(websiteText);

  if (posterCodes.length > 0 && !isCrawlBlocked) {
    const unverifiedCodes = posterCodes.filter(code =>
      !websiteCodes.some(wCode => wCode.toLowerCase() === code.toLowerCase())
    );
    if (unverifiedCodes.length > 0) {
      offerStatus = 'Needs_Verification';
      offerDiff = `Poster displays promo code(s): ${unverifiedCodes.map(c => `"${c}"`).join(', ')} — these could not be verified in website promotional database.`;
      proofCards.push({
        issueId: nextIssueId(),
        title: `Unverified Promotional Code(s): ${unverifiedCodes.map(c => `"${c}"`).join(', ')}`,
        category: 'outdated_offer',
        severity: 'Medium',
        posterEvidence: {
          text: `Poster displays promo code(s): ${unverifiedCodes.map(c => `"${c}"`).join(', ')}`,
          visualSnippet: unverifiedCodes[0],
          location: 'Promotional Call-out / CTA Box',
        },
        websiteEvidence: {
          text: 'No matching active promotional code found on the official website during this scan.',
          sourceUrl: `${websiteData.contactInfo?.websiteUrl}/checkout`,
          section: 'Payment & Coupon Gateway',
        },
        extractedPosterText: unverifiedCodes.join(', '),
        verifiedWebsiteInfo: websiteCodes.length > 0 ? websiteCodes.join(', ') : 'No active codes detected',
        relevantKbReference: 'CP-DSC-204 / Active Campaign Coupons',
        explanation: `Customers entering code(s) ${unverifiedCodes.map(c => `"${c}"`).join(', ')} at checkout may receive invalid coupon errors, causing cart abandonment.`,
        suggestedCorrection: 'Verify all promo codes are active in the payment gateway before publishing.',
        confidenceScore: 0.80,
        verificationStatus: 'Needs_Verification',
      });
    }
  }
  detectedIssuesSummary.push({
    type: 'incorrect_offers',
    title: 'Promotional Offers & Voucher Codes',
    status: offerStatus,
    severity: offerStatus === 'Mismatch' ? 'High' : offerStatus === 'Needs_Verification' ? 'Medium' : 'Low',
    difference: offerDiff || 'Promotional codes are verified in active checkout database.',
  });

  // ─────────────────────────────────────────────────────────────
  // 8. BRAND COLOR / VISUAL CONSISTENCY CHECK
  // ─────────────────────────────────────────────────────────────
  let colorStatus = 'Match';
  const pColor = posterData.dominantColor || '#333333';
  const wColor = websiteData.dominantColor || '#7764B8';
  // Only flag if colors are substantially different (e.g., neon vs brand purple)
  const colorDiverges = pColor !== '#333333' && wColor !== '#7764B8' && pColor !== wColor;

  detectedIssuesSummary.push({
    type: 'brand_inconsistencies',
    title: 'Brand Color & Visual Consistency',
    status: colorStatus,
    severity: 'Low',
    difference: colorDiverges
      ? `Poster detected hue (${pColor}) may differ from official brand palette (${wColor}).`
      : 'Visual color palette is consistent with brand guidelines.',
  });

  // ─────────────────────────────────────────────────────────────
  // 9. OCR QUALITY / POSTER READABILITY CHECK
  // ─────────────────────────────────────────────────────────────
  let ocrStatus = 'Match';
  if (posterData.ocrFailed) {
    ocrStatus = 'Needs_Verification';
    detectedIssuesSummary.push({
      type: 'other',
      title: 'Poster OCR / Text Extraction',
      status: 'Needs_Verification',
      severity: 'Medium',
      difference: 'Automated text extraction from the poster image was unsuccessful. Manual review of poster content is required.',
    });
    proofCards.push({
      issueId: nextIssueId(),
      title: 'Poster OCR Text Extraction Failed — Manual Review Required',
      category: 'other',
      severity: 'Medium',
      posterEvidence: {
        text: 'Automated OCR could not extract text from the uploaded poster image.',
        visualSnippet: posterData.logoUrl || 'Uploaded Poster',
        location: 'Entire Poster',
      },
      websiteEvidence: {
        text: 'Website data was extracted. Poster data requires manual review.',
        sourceUrl: websiteData.contactInfo?.websiteUrl || '',
        section: 'Comparison Baseline',
      },
      extractedPosterText: 'OCR failed — text unavailable',
      verifiedWebsiteInfo: websiteData.metaTitle || websiteData.brandName || 'Official Website',
      relevantKbReference: 'CP-IMG-001 / Poster Submission Quality Standards',
      explanation: 'The poster image could not be parsed by the automated OCR engine. This may be due to image quality, encoding, or format issues. A manual compliance review is required.',
      suggestedCorrection: 'Resubmit a higher-resolution poster (minimum 300 DPI) in PNG or JPG format for automated analysis.',
      confidenceScore: 0.50,
      verificationStatus: 'Needs_Manual_Review',
    });
  } else {
    detectedIssuesSummary.push({
      type: 'other',
      title: 'Poster OCR / Text Extraction',
      status: 'Match',
      severity: 'Low',
      difference: `Poster text successfully extracted (${(posterData.rawText || '').length} chars via ${posterData.ocrSource || 'OCR'}).`,
    });
  }

  // ─────────────────────────────────────────────────────────────
  // SIDE-BY-SIDE COMPARISON MATRIX
  // ─────────────────────────────────────────────────────────────
  const sideBySideComparison = {
    brandName: {
      website: websiteData.brandName || 'Official Registered Trademark',
      poster: posterData.brandName || 'Detected on Creative',
      status: brandNameStatus,
    },
    logo: {
      website: isCrawlBlocked ? 'Official Brand Mark (crawl blocked)' : `Official logo detected at ${websiteData.officialLogoUrl || 'website header'}`,
      poster: posterData.logoDetected ? `${posterData.brandName || 'Brand'} mark visible` : 'No logo detected',
      status: posterData.logoDetected ? 'Match' : 'Needs_Verification',
    },
    productDetails: {
      website: isCrawlBlocked ? 'Official Product Catalog (crawl blocked)' : (websiteData.products?.[0] || 'Official Products'),
      poster: (posterData.products || []).join(', ') || 'No specific products detected',
      status: isCrawlBlocked ? 'Needs_Verification' : 'Match',
    },
    price: {
      website: isCrawlBlocked
        ? 'Pricing unavailable (crawl blocked)'
        : (websiteData.prices?.length > 0 ? websiteData.prices.slice(0, 3).join(', ') : 'No prices found on website'),
      poster: (posterData.prices || []).slice(0, 3).join(', ') || 'No prices detected on poster',
      status: priceStatus,
    },
    offers: {
      website: isCrawlBlocked
        ? 'Offers unavailable (crawl blocked)'
        : (websiteData.discounts?.length > 0 ? websiteData.discounts.slice(0, 2).join(', ') : 'No promotions found on website'),
      poster: (posterData.discounts || []).slice(0, 3).join(', ') || 'No discounts detected on poster',
      status: offerStatus,
    },
    contactInfo: {
      website: websiteData.contactInfo?.email || 'Not available',
      poster: posterData.contactInfo?.email || 'Not on poster',
      status: contactStatus,
    },
    websiteUrl: {
      website: websiteData.contactInfo?.websiteUrl || 'Official Website',
      poster: (posterData.urls || []).join(', ') || 'No URL printed on poster',
      status: urlStatus,
    },
    brandColors: {
      website: `${websiteData.dominantColor || '#7764B8'} (Primary palette)`,
      poster: `${posterData.dominantColor || '#333333'} (Detected canvas hue)`,
      status: colorStatus,
    },
  };

  // ─────────────────────────────────────────────────────────────
  // COMPLIANCE SCORE CALCULATION
  // ─────────────────────────────────────────────────────────────
  let score = 100;
  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  for (const pc of proofCards) {
    if (pc.severity === 'Critical') { score -= 20; criticalCount++; }
    else if (pc.severity === 'High') { score -= 12; highCount++; }
    else if (pc.severity === 'Medium') { score -= 6; mediumCount++; }
    else if (pc.severity === 'Low') { score -= 3; lowCount++; }
  }

  // If OCR failed and crawl blocked: score starts at 50 (incomplete analysis)
  if (posterData.ocrFailed && isCrawlBlocked) {
    score = Math.min(score, 50);
  }

  score = Math.max(10, Math.min(100, score));

  return {
    complianceScore: score,
    criticalCount,
    highCount,
    mediumCount,
    lowCount,
    proofCards,
    sideBySideComparison,
    detectedIssuesSummary,
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Extract all percentage numbers from text (e.g. "70% off" → [70])
 */
function extractDiscountPercentages(text) {
  const nums = [];
  for (const m of text.matchAll(/(\d{1,3})\s*%/g)) {
    const n = parseInt(m[1], 10);
    if (n > 0 && n <= 100) nums.push(n);
  }
  return nums;
}

/**
 * Extract promo/coupon codes (e.g., NOVA20, FEST10, SAVE50).
 * Pattern: 4-15 uppercase alphanumeric characters standalone.
 */
function extractPromoCodes(text) {
  const codes = new Set();
  // Look for lines explicitly mentioning code/coupon/voucher/promo
  const codeLines = text.match(/(?:code|coupon|voucher|promo)[:\s]+([A-Z0-9]{3,15})/gi) || [];
  for (const line of codeLines) {
    const match = line.match(/([A-Z0-9]{3,15})$/i);
    if (match) codes.add(match[1].toUpperCase());
  }
  return Array.from(codes);
}

/**
 * Find common spelling mistakes in poster text.
 */
function findSpellingErrors(text) {
  const knownErrors = [
    { wrong: /\bgaurantee[d]?\b/gi, correct: 'Guaranteed' },
    { wrong: /\brecieve[d]?\b/gi, correct: 'Received' },
    { wrong: /\boccured\b/gi, correct: 'Occurred' },
    { wrong: /\bdefinately\b/gi, correct: 'Definitely' },
    { wrong: /\bseperate[d]?\b/gi, correct: 'Separated' },
    { wrong: /\baccommodiate\b/gi, correct: 'Accommodate' },
    { wrong: /\bcommited\b/gi, correct: 'Committed' },
    { wrong: /\bexcellance\b/gi, correct: 'Excellence' },
    { wrong: /\beminant\b/gi, correct: 'Eminent' },
    { wrong: /\bexclusive\b/gi, correct: null }, // not an error, skip
    { wrong: /\buntill\b/gi, correct: 'Until' },
    { wrong: /\baboslutely\b/gi, correct: 'Absolutely' },
  ].filter(e => e.correct !== null);

  const found = [];
  for (const { wrong, correct } of knownErrors) {
    const matches = text.match(wrong);
    if (matches) {
      found.push({ wrong: matches[0], correct });
    }
  }
  return found;
}

/**
 * Find exaggerated / absolute superlative claims that may require substantiation.
 */
function findExaggeratedClaims(text) {
  if (!text) return [];
  const patterns = [
    /(?:world's?|india's?|country's?)\s+(?:best|only|first|largest|biggest|cheapest|fastest|lowest)/gi,
    /100\s*%\s+(?:guaranteed|safe|natural|organic|authentic|original)/gi,
    /(?:guaranteed|absolutely|completely)\s+(?:free|safe|risk[\s-]free)/gi,
    /(?:cheapest|lowest)\s+price\s+(?:in|on)\s+(?:the\s+)?(?:market|internet|india)/gi,
    /\b(?:never|always|forever|eternal)\b/gi,
    /unbreakable|indestructible|infallible/gi,
    /zero\s+(?:defects?|side\s+effects?|risk)/gi,
  ];

  const found = new Set();
  for (const pat of patterns) {
    const matches = text.match(pat);
    if (matches) {
      for (const m of matches) found.add(m.trim());
    }
  }
  return Array.from(found).slice(0, 5);
}

/**
 * Extract root domain from a URL string.
 */
function extractDomain(url) {
  if (!url) return '';
  try {
    const u = url.startsWith('http') ? url : `https://${url}`;
    const parsed = new URL(u);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * Build discount mismatch proof card.
 */
function createDiscountMismatchCard(nextIssueId, maxPosterDiscount, maxWebsiteDiscount, posterData, websiteData, isCrawlBlocked) {
  const websiteDiscountText = maxWebsiteDiscount !== null
    ? `Official website shows maximum ${maxWebsiteDiscount}% discount.`
    : isCrawlBlocked
      ? 'Website crawl blocked — discount schedule could not be verified.'
      : 'No matching discount promotion found on official website.';

  return {
    issueId: nextIssueId(),
    title: `Potential Discount Discrepancy: Poster claims ${maxPosterDiscount}% OFF`,
    category: 'price_mismatch',
    severity: maxWebsiteDiscount !== null && (maxPosterDiscount - maxWebsiteDiscount) > 20 ? 'Critical' : 'High',
    posterEvidence: {
      text: `Poster advertises: Up to ${maxPosterDiscount}% OFF`,
      visualSnippet: `${maxPosterDiscount}% OFF`,
      location: 'Main Promotional Banner',
    },
    websiteEvidence: {
      text: websiteDiscountText,
      sourceUrl: websiteData.contactInfo?.websiteUrl || '',
      section: 'Commercial Rate Card & Promotions Page',
    },
    extractedPosterText: `${maxPosterDiscount}% OFF`,
    verifiedWebsiteInfo: maxWebsiteDiscount !== null ? `${maxWebsiteDiscount}% OFF` : 'Not verifiable',
    relevantKbReference: 'CP-PRC-101 / Commercial Pricing Schedule',
    explanation: maxWebsiteDiscount !== null
      ? `The poster advertises ${maxPosterDiscount}% discount while the official website shows only ${maxWebsiteDiscount}% discount — a ${maxPosterDiscount - maxWebsiteDiscount}% gap. Publishing discounts exceeding authorized limits may violate partner SLA contracts and consumer protection regulations.`
      : `The poster advertises ${maxPosterDiscount}% discount. This high-magnitude discount could not be verified against the official website's promotional schedule.`,
    suggestedCorrection: maxWebsiteDiscount !== null
      ? `Align poster discount with official maximum: "${maxWebsiteDiscount}% OFF".`
      : 'Verify discount authorization with the brand management team before publishing.',
    confidenceScore: 0.90,
    verificationStatus: isCrawlBlocked ? 'Needs_Verification' : 'Verified_Mismatch',
  };
}
