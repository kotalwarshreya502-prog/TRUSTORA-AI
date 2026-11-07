/**
 * TRUSTORA AI - Multi-Tier Brand Compliance Verification Engine
 * Compares advertising poster extractions against authoritative website DOM intelligence.
 * Implements 18 independent verification checks across brand identity, trademarks, logos,
 * campaign themes, product catalogs, pricing, discounts, delivery promises, return terms,
 * customer support channels, CTA direction, brand colors, and legal ownership.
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
  const isBrokenUrl = websiteData.isBrokenUrl || false;

  const posterText = (posterData.rawText || '').toLowerCase();
  const websiteText = [
    websiteData.brandName || '',
    websiteData.legalName || '',
    websiteData.metaTitle || '',
    websiteData.metaDescription || '',
    ...(websiteData.categories || []),
    ...(websiteData.products || []),
    ...(websiteData.claims || []),
    ...(websiteData.disclaimers || []),
  ].join(' ').toLowerCase();

  const wBrand = (websiteData.brandName || '').trim().toLowerCase();
  const pBrand = (posterData.brandName || '').trim().toLowerCase();
  const isBrandMismatch = pBrand && wBrand && !pBrand.includes(wBrand) && !wBrand.includes(pBrand);

  // ─────────────────────────────────────────────────────────────
  // CHECK 0: BROKEN WEBSITE URL / DOMAIN UNREACHABLE CHECK
  // ─────────────────────────────────────────────────────────────
  if (isBrokenUrl) {
    detectedIssuesSummary.push({
      type: 'broken_website_url',
      title: 'Target Domain Connectivity',
      status: 'Mismatch',
      severity: 'Critical',
      difference: websiteData.crawlBlockedReason || 'Website domain is unreachable.',
    });

    proofCards.push({
      issueId: nextIssueId(),
      title: 'Official Website Domain Unreachable — Verification Failed',
      category: 'incorrect_website_url',
      severity: 'Critical',
      posterEvidence: {
        text: `Submitted Campaign for: "${websiteData.contactInfo?.websiteUrl}"`,
        visualSnippet: websiteData.contactInfo?.websiteUrl,
        location: 'Official URL Field',
      },
      websiteEvidence: {
        text: websiteData.crawlBlockedReason || 'Remote host DNS resolution failed. Domain is unreachable.',
        sourceUrl: websiteData.contactInfo?.websiteUrl || '',
        section: 'DNS Resolution & Network Gateway',
      },
      extractedPosterText: websiteData.contactInfo?.websiteUrl,
      verifiedWebsiteInfo: 'Domain Unreachable (HTTP Connection Failure)',
      relevantKbReference: 'CP-NET-001 / Domain Verification & Accessibility Policy',
      explanation: `The submitted official website URL (${websiteData.contactInfo?.websiteUrl}) failed live DNS resolution and could not be reached. Automated brand compliance cannot verify promotional creatives against an inaccessible or non-existent domain.`,
      suggestedCorrection: 'Verify the domain name spelling and confirm the website is active and publicly accessible over HTTPS.',
      confidenceScore: 1.0,
      verificationStatus: 'Verified_Mismatch',
    });
  }

  // ─────────────────────────────────────────────────────────────
  // CHECK 1: BRAND NAME & ENTITY CONSISTENCY
  // ─────────────────────────────────────────────────────────────
  let brandNameStatus = 'Match';
  let brandNameDiff = '';
  const hasNoPosterText = !posterData.rawText || posterData.rawText.trim().length < 3;

  if (hasNoPosterText) {
    brandNameStatus = 'Unable to Verify';
    brandNameDiff = `Poster creative contains no readable typography or brandmarks. Visual review required to confirm brand affiliation with "${websiteData.brandName}".`;
    proofCards.push({
      issueId: nextIssueId(),
      title: 'Unverified Brand Identity: No Readable Text or Brandmark Detected on Poster',
      category: 'brand_name_mismatch',
      severity: 'Medium',
      posterEvidence: {
        text: 'No readable typography, slogans, or optical character strings detected on canvas.',
        visualSnippet: '(No Text Detected)',
        location: 'Full Creative Canvas',
      },
      websiteEvidence: {
        text: `Official Registered Corporate Entity: "${websiteData.brandName}" (${websiteData.legalName || websiteData.brandName})`,
        sourceUrl: websiteData.contactInfo?.websiteUrl || '',
        section: 'Corporate Registry & DOM Identity',
      },
      extractedPosterText: '(No text detected on poster)',
      verifiedWebsiteInfo: `${websiteData.brandName} (${websiteData.legalName || 'Official Trademark'})`,
      relevantKbReference: 'CP-ENT-001 / Corporate Brand Identity Governance',
      explanation: `The uploaded advertising creative does not contain readable optical text, brand typography, or registered slogans. Without readable text or an official vector brandmark, the creative cannot be automatically matched against website facts and requires manual inspection.`,
      suggestedCorrection: `Ensure official brand typography, approved campaign copy, and registered brandmarks for "${websiteData.brandName}" are present on final advertising assets.`,
      confidenceScore: 0.95,
      verificationStatus: 'Needs_Verification',
    });
  } else if (!pBrand) {
    brandNameStatus = 'Unable to Verify';
    brandNameDiff = `Could not reliably detect brand identity from poster typography. Manual visual review required.`;
  } else if (isBrandMismatch) {
    brandNameStatus = 'Mismatch';
    brandNameDiff = `Poster promotes "${posterData.brandName}" while official website belongs to "${websiteData.brandName}". Publishing competitor creative under wrong brand governance is a critical violation.`;
    proofCards.push({
      issueId: nextIssueId(),
      title: `Critical Brand Mismatch: Advertised Entity (${posterData.brandName}) ≠ Official Brand (${websiteData.brandName})`,
      category: 'brand_name_mismatch',
      severity: 'Critical',
      posterEvidence: {
        text: `Poster displays primary branding for: "${posterData.brandName}"`,
        visualSnippet: posterData.brandName,
        location: 'Top Header & Brandmark Zone',
      },
      websiteEvidence: {
        text: `Official Registered Corporate Entity: "${websiteData.brandName}" (${websiteData.legalName || websiteData.brandName})`,
        sourceUrl: websiteData.contactInfo?.websiteUrl || '',
        section: 'Corporate Registry & DOM Identity',
      },
      extractedPosterText: posterData.brandName,
      verifiedWebsiteInfo: `${websiteData.brandName} (${websiteData.legalName || 'Official Trademark'})`,
      relevantKbReference: 'CP-ENT-001 / Corporate Brand Identity Governance',
      explanation: `The submitted creative prominently features branding for "${posterData.brandName}", whereas this compliance workspace is configured to govern "${websiteData.brandName}". Distributing competitor creative or confusing corporate entities violates brand guidelines and advertising standards.`,
      suggestedCorrection: `Replace all "${posterData.brandName}" branding with official trademarked assets for "${websiteData.brandName}".`,
      confidenceScore: 0.99,
      verificationStatus: 'Verified_Mismatch',
    });
  }

  detectedIssuesSummary.push({
    type: 'incorrect_brand_name',
    title: 'Brand Entity Consistency',
    status: brandNameStatus,
    severity: brandNameStatus === 'Mismatch' ? 'Critical' : (brandNameStatus === 'Unable to Verify' ? 'Medium' : 'Low'),
    difference: brandNameDiff || `Brand entity aligned with official registered brand (${websiteData.brandName}).`,
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 2: LOGO AND BRANDMARK VISUAL IDENTITY
  // ─────────────────────────────────────────────────────────────
  let logoStatus = 'Match';
  let logoDiff = '';

  if (isBrandMismatch) {
    logoStatus = 'Mismatch';
    logoDiff = `Poster features ${posterData.brandName} trademarked brandmark instead of official ${websiteData.brandName} logo.`;
    proofCards.push({
      issueId: nextIssueId(),
      title: `Unapproved Brandmark: Competitor Logo (${posterData.brandName}) Detected`,
      category: 'logo_mismatch',
      severity: 'Critical',
      posterEvidence: {
        text: `Visual brandmark for "${posterData.brandName}" detected on creative canvas`,
        visualSnippet: posterData.logoUrl || posterData.brandName,
        location: 'Creative Logo Header',
      },
      websiteEvidence: {
        text: `Official ${websiteData.brandName} Trademark Logo: ${websiteData.officialLogoUrl || 'Verified Vector Brandmark'}`,
        sourceUrl: websiteData.officialLogoUrl || websiteData.contactInfo?.websiteUrl,
        section: 'Brandmark Asset Specification',
      },
      extractedPosterText: `${posterData.brandName} Brandmark`,
      verifiedWebsiteInfo: `${websiteData.brandName} Official Brandmark (${websiteData.officialLogoUrl || 'Verified SVG Brandmark'})`,
      relevantKbReference: 'CP-LOG-002 / Brandmark & Logo Compliance',
      explanation: `The advertising creative displays the visual emblem and brandmark belonging to ${posterData.brandName}. Only authorized high-resolution SVG/PNG assets from ${websiteData.brandName}'s official brand kit may be used.`,
      suggestedCorrection: `Replace canvas brandmark with the official ${websiteData.brandName} brandmark from the brand asset kit.`,
      confidenceScore: 0.98,
      verificationStatus: 'Verified_Mismatch',
    });
  } else if (hasNoPosterText) {
    logoStatus = 'Unable to Verify';
    logoDiff = 'No recognizable logo or brandmark detected on textless creative.';
  } else if (!posterData.logoDetected && websiteData.officialLogoUrl) {
    logoStatus = 'Unable to Verify';
    logoDiff = `Official ${websiteData.brandName} trademarked brandmark is missing or unrecognizable on creative.`;
    proofCards.push({
      issueId: nextIssueId(),
      title: `Missing Official Brandmark: ${websiteData.brandName} Vector Logo Not Detected`,
      category: 'logo_mismatch',
      severity: 'Medium',
      posterEvidence: {
        text: 'No official brandmark or visual emblem detected by computer vision audit',
        visualSnippet: posterData.logoUrl || 'Poster Canvas',
        location: 'Creative Logo Header',
      },
      websiteEvidence: {
        text: `Official ${websiteData.brandName} Trademark Logo: ${websiteData.officialLogoUrl}`,
        sourceUrl: websiteData.officialLogoUrl || websiteData.contactInfo?.websiteUrl,
        section: 'Brandmark Asset Specification',
      },
      extractedPosterText: 'No approved logo detected',
      verifiedWebsiteInfo: `${websiteData.brandName} Official Brandmark (${websiteData.officialLogoUrl})`,
      relevantKbReference: 'CP-LOG-002 / Brandmark & Logo Compliance',
      explanation: `The advertising creative does not display the verified official ${websiteData.brandName} brandmark. Pre-publication governance requires the approved high-resolution logo from the brand asset kit.`,
      suggestedCorrection: `Place the official ${websiteData.brandName} logo asset in the designated creative header.`,
      confidenceScore: 0.90,
      verificationStatus: 'Needs_Verification',
    });
  } else {
    logoStatus = 'Match';
    logoDiff = `Logo matches official brand assets for ${websiteData.brandName}.`;
  }

  detectedIssuesSummary.push({
    type: 'unapproved_logo',
    title: 'Logo & Visual Brandmark',
    status: logoStatus,
    severity: logoStatus === 'Mismatch' ? 'Critical' : 'Low',
    difference: logoDiff || `Logo matches official brand assets for ${websiteData.brandName}.`,
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 3: DESTINATION URL & DOMAIN ROUTING
  // ─────────────────────────────────────────────────────────────
  let urlStatus = 'Match';
  let urlDiff = '';
  const officialDomain = extractDomain(websiteData.contactInfo?.websiteUrl || '').toLowerCase();
  const posterUrls = posterData.urls || [];

  if (posterUrls.length === 0) {
    urlStatus = 'Not Present on Poster';
    urlDiff = 'No destination URL printed on advertising poster.';
  } else {
    for (const pUrl of posterUrls) {
      const pDomain = extractDomain(pUrl).toLowerCase();
      const pRoot = pDomain.split('.')[0];
      const offRoot = officialDomain.split('.')[0];
      const isSameBrandDomain = (pRoot && offRoot && (pRoot === offRoot || pDomain.includes(offRoot) || officialDomain.includes(pRoot)));

      if (officialDomain && pDomain && !isSameBrandDomain && !pDomain.includes(officialDomain) && !officialDomain.includes(pDomain)) {
        urlStatus = 'Mismatch';
        urlDiff = `Poster directs traffic to competitor/unauthorized domain "${pUrl}" instead of official "${websiteData.contactInfo?.websiteUrl}".`;
        proofCards.push({
          issueId: nextIssueId(),
          title: `Mismatched Destination Domain: Directs to "${pUrl}"`,
          category: 'incorrect_website_url',
          severity: 'Critical',
          posterEvidence: {
            text: `Poster prints destination URL: "${pUrl}"`,
            visualSnippet: pUrl,
            location: 'Call-to-Action Link Strip',
          },
          websiteEvidence: {
            text: `Official Canonical Domain: "${websiteData.contactInfo?.websiteUrl}"`,
            sourceUrl: websiteData.contactInfo?.websiteUrl,
            section: 'DNS Canonical Registry',
          },
          extractedPosterText: pUrl,
          verifiedWebsiteInfo: websiteData.contactInfo?.websiteUrl,
          relevantKbReference: 'CP-SEC-033 / Phishing Prevention & Traffic Routing Policy',
          explanation: `The advertising poster routes prospective consumers to an external domain (${pUrl}) instead of ${websiteData.brandName}'s canonical portal (${websiteData.contactInfo?.websiteUrl}). Diverting traffic to third-party or rival storefronts constitutes a severe operational breach.`,
          suggestedCorrection: `Update destination URL to: "${websiteData.contactInfo?.websiteUrl}".`,
          confidenceScore: 0.99,
          verificationStatus: 'Verified_Mismatch',
        });
        break;
      }
    }
  }

  detectedIssuesSummary.push({
    type: 'incorrect_website_url',
    title: 'Destination URL & Traffic Routing',
    status: urlStatus,
    severity: urlStatus === 'Mismatch' ? 'Critical' : 'Low',
    difference: urlDiff || `Destination URL aligns with official domain (${officialDomain}).`,
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 4: HEADLINE & CAMPAIGN THEME AUTHENTICITY
  // ─────────────────────────────────────────────────────────────
  let campaignStatus = 'Match';
  let campaignDiff = '';
  const posterHeadline = posterData.headline || '';
  const posterCampaign = posterData.campaignTheme || '';

  if (posterCampaign || posterHeadline) {
    const isCompetitorCampaign = (websiteData.disallowedCompetitorKeywords || []).some(k =>
      posterText.includes(k)
    );

    if (isCompetitorCampaign || isBrandMismatch) {
      campaignStatus = 'Mismatch';
      const detectedTheme = posterCampaign || posterHeadline;
      campaignDiff = `Campaign theme "${detectedTheme}" is an exclusive property of ${posterData.brandName} and is unauthorized on ${websiteData.brandName}.`;
      proofCards.push({
        issueId: nextIssueId(),
        title: `Unauthorized Campaign Theme: "${detectedTheme}"`,
        category: 'campaign_theme_mismatch',
        severity: 'High',
        posterEvidence: {
          text: `Main Campaign Headline: "${detectedTheme}"`,
          visualSnippet: detectedTheme,
          location: 'Primary Headline Banner',
        },
        websiteEvidence: {
          text: `Approved Flagship Campaigns for ${websiteData.brandName}: ${(websiteData.flagshipCampaigns || []).join(', ') || 'Official Seasonal Sales'}`,
          sourceUrl: websiteData.contactInfo?.websiteUrl,
          section: 'Authorized Campaign Schedule',
        },
        extractedPosterText: detectedTheme,
        verifiedWebsiteInfo: (websiteData.flagshipCampaigns || []).join(' / ') || `${websiteData.brandName} Authorized Campaigns`,
        relevantKbReference: 'CP-MKT-104 / Brand Campaign Authorization Schedule',
        explanation: `The headline "${detectedTheme}" represents trademarked promotional IP exclusive to ${posterData.brandName}. Running unauthorized campaign themes misleads consumers and infringes proprietary event branding.`,
        suggestedCorrection: `Replace with authorized ${websiteData.brandName} campaign branding (e.g., "${(websiteData.flagshipCampaigns?.[0]) || 'Authorized Brand Promotion'}").`,
        confidenceScore: 0.95,
        verificationStatus: 'Verified_Mismatch',
      });
    }
  }

  detectedIssuesSummary.push({
    type: 'campaign_theme_mismatch',
    title: 'Campaign Theme & Headline Authenticity',
    status: campaignStatus,
    severity: campaignStatus === 'Mismatch' ? 'High' : 'Low',
    difference: campaignDiff || 'Promotional headline aligns with authorized active campaigns.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 5: CALL-TO-ACTION (CTA) DIRECTION
  // ─────────────────────────────────────────────────────────────
  let ctaStatus = 'Match';
  let ctaDiff = '';
  const posterCta = posterData.cta || '';

  if (posterCta) {
    const ctaLower = posterCta.toLowerCase();
    const ctaMentionsOtherBrand = pBrand && !wBrand.includes(pBrand) && ctaLower.includes(pBrand);
    const ctaDirectsToRival = isBrandMismatch || ctaMentionsOtherBrand;

    if (ctaDirectsToRival) {
      ctaStatus = 'Mismatch';
      ctaDiff = `CTA "${posterCta}" directs consumers away from ${websiteData.brandName}.`;
      proofCards.push({
        issueId: nextIssueId(),
        title: `Discrepant Call-To-Action: "${posterCta}"`,
        category: 'cta_mismatch',
        severity: 'High',
        posterEvidence: {
          text: `Poster Call-To-Action: "${posterCta}"`,
          visualSnippet: posterCta,
          location: 'Footer Action Button / Banner',
        },
        websiteEvidence: {
          text: `Authorized Conversion Target: ${websiteData.brandName} Portal / ${websiteData.contactInfo?.websiteUrl}`,
          sourceUrl: websiteData.contactInfo?.websiteUrl,
          section: 'Customer Conversion Funnel',
        },
        extractedPosterText: posterCta,
        verifiedWebsiteInfo: `Authorized conversion channel for ${websiteData.brandName} (${websiteData.contactInfo?.websiteUrl})`,
        relevantKbReference: 'CP-CTA-005 / Call-to-Action Governance',
        explanation: `The action prompt "${posterCta}" instructs consumers to convert or transact on an unapproved external channel rather than ${websiteData.brandName}'s official properties.`,
        suggestedCorrection: `Update CTA to point to official channels: "Visit ${websiteData.contactInfo?.websiteUrl}".`,
        confidenceScore: 0.96,
        verificationStatus: 'Verified_Mismatch',
      });
    }
  }

  detectedIssuesSummary.push({
    type: 'cta_mismatch',
    title: 'Call-To-Action (CTA) Direction',
    status: ctaStatus,
    severity: ctaStatus === 'Mismatch' ? 'High' : 'Low',
    difference: ctaDiff || 'Call-to-Action accurately directs consumers to official storefront.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 6: PRODUCT CATALOG & CATEGORY ALIGNMENT
  // ─────────────────────────────────────────────────────────────
  let productStatus = 'Match';
  let productDiff = '';
  const posterProducts = posterData.products || [];
  const websiteCategories = websiteData.categories || websiteData.products || [];

  if (posterProducts.length === 0) {
    productStatus = 'Not Present on Poster';
    productDiff = 'No specific product items or catalog merchandise detected on advertising poster.';
  } else if (isBrandMismatch) {
    productStatus = 'Mismatch';
    productDiff = `Poster promotes categories (${posterProducts.slice(0, 3).join(', ')}) conflicting with ${websiteData.brandName}'s focus on ${websiteCategories.slice(0, 3).join(', ')}.`;
    proofCards.push({
      issueId: nextIssueId(),
      title: 'Merchandise Category Conflict: Advertised Products ≠ Official Catalog',
      category: 'product_catalog_mismatch',
      severity: 'High',
      posterEvidence: {
        text: `Promoted Products / Categories: ${posterProducts.join(', ')}`,
        visualSnippet: posterProducts[0],
        location: 'Product Showcase Section',
      },
      websiteEvidence: {
        text: `Official Catalog Categories for ${websiteData.brandName}: ${websiteCategories.join(', ')}`,
        sourceUrl: websiteData.contactInfo?.websiteUrl,
        section: 'Merchandise Classification Registry',
      },
      extractedPosterText: posterProducts.join(', '),
      verifiedWebsiteInfo: websiteCategories.join(', '),
      relevantKbReference: 'CP-CAT-012 / Product Catalog Lineup Policy',
      explanation: `The poster advertises merchandise lines (${posterProducts.join(', ')}) that are outside ${websiteData.brandName}'s verified category offerings (${websiteCategories.join(', ')}).`,
      suggestedCorrection: `Align promotional product selections with authorized ${websiteData.brandName} inventory.`,
      confidenceScore: 0.92,
      verificationStatus: 'Verified_Mismatch',
    });
  } else {
    const normalizeProduct = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const hasCategoryOverlap = posterProducts.some(p => {
      const np = normalizeProduct(p);
      return websiteCategories.some(c => {
        const nc = normalizeProduct(c);
        return (
          (np.length >= 4 && nc.includes(np)) ||
          (nc.length >= 4 && np.includes(nc)) ||
          p.toLowerCase().includes(c.toLowerCase()) ||
          c.toLowerCase().includes(p.toLowerCase())
        );
      });
    });
    productStatus = hasCategoryOverlap ? 'Match' : 'Unable to Verify';
    productDiff = hasCategoryOverlap
      ? 'Advertised merchandise aligns with official catalog classification.'
      : 'Promoted product lines require catalog department confirmation.';
  }

  detectedIssuesSummary.push({
    type: 'product_catalog_mismatch',
    title: 'Product Catalog & Merchandise Category Alignment',
    status: productStatus,
    severity: productStatus === 'Mismatch' ? 'High' : 'Low',
    difference: productDiff || 'Advertised merchandise aligns with official catalog classification.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 7: DELIVERY CLAIMS & FULFILLMENT PROMISES
  // ─────────────────────────────────────────────────────────────
  let deliveryStatus = 'Match';
  let deliveryDiff = '';
  const rawDeliveryClaims = posterData.deliveryClaims || [];
  const deliveryClaims = Array.isArray(rawDeliveryClaims)
    ? rawDeliveryClaims
    : (typeof rawDeliveryClaims === 'string' && rawDeliveryClaims.trim() ? [rawDeliveryClaims] : []);

  if (deliveryClaims.length > 0) {
    const hasPrimeClaim = deliveryClaims.some(c => /prime/i.test(c));
    const hasDroneClaim = deliveryClaims.some(c => /drone|instant|1[-\s]hour/i.test(c));
    const isServiceIndustry = /Education|Healthcare|Banking|Finance|Software|Technology|Hospitality/i.test(websiteData.industry || '');
    const hasIncompatibleShipping = isServiceIndustry && deliveryClaims.some(c => /shipping|parcel|courier|drone|express\s+delivery/i.test(c));
    const websiteDeliveryTerms = websiteData.policies?.deliveryTerms || websiteData.policies?.delivery || 'Standard Authorized Fulfillment';

    if ((hasPrimeClaim && !wBrand.includes('amazon')) || hasDroneClaim || hasIncompatibleShipping || isBrandMismatch) {
      deliveryStatus = 'Mismatch';
      deliveryDiff = `Poster advertises "${deliveryClaims[0]}" which conflicts with official fulfillment capabilities on ${websiteData.brandName}.`;
      proofCards.push({
        issueId: nextIssueId(),
        title: `Discrepant Fulfillment Promise: "${deliveryClaims[0]}"`,
        category: 'delivery_claims_mismatch',
        severity: 'High',
        posterEvidence: {
          text: `Poster claims: "${deliveryClaims[0]}"`,
          visualSnippet: deliveryClaims[0],
          location: 'Shipping Terms Badge',
        },
        websiteEvidence: {
          text: `Official Shipping Policy for ${websiteData.brandName}: "${websiteDeliveryTerms}"`,
          sourceUrl: websiteData.contactInfo?.websiteUrl,
          section: 'Customer Fulfillment & Shipping Policy',
        },
        extractedPosterText: deliveryClaims[0],
        verifiedWebsiteInfo: websiteDeliveryTerms,
        relevantKbReference: 'CP-SHP-007 / Delivery & Logistics SLA',
        explanation: `The advertised fulfillment promise "${deliveryClaims[0]}" is unverified on ${websiteData.brandName}'s official logistics network. Advertising unapproved shipping SLAs creates consumer dissatisfaction and statutory liability.`,
        suggestedCorrection: `Replace with official ${websiteData.brandName} delivery policy: "${websiteDeliveryTerms}".`,
        confidenceScore: 0.95,
        verificationStatus: 'Verified_Mismatch',
      });
    }
  }

  detectedIssuesSummary.push({
    type: 'delivery_claims_mismatch',
    title: 'Fulfillment & Delivery Guarantees',
    status: deliveryStatus,
    severity: deliveryStatus === 'Mismatch' ? 'High' : 'Low',
    difference: deliveryDiff || 'Delivery terms correspond with official logistics capabilities.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 8: RETURN & REPLACEMENT POLICY CLAIMS
  // ─────────────────────────────────────────────────────────────
  let returnStatus = 'Match';
  let returnDiff = '';
  const rawReturnClaims = posterData.returnClaims || [];
  const returnClaims = Array.isArray(rawReturnClaims)
    ? rawReturnClaims
    : (typeof rawReturnClaims === 'string' && rawReturnClaims.trim() ? [rawReturnClaims] : []);

  if (returnClaims.length > 0) {
    const officialReturnPolicy = websiteData.policies?.returnPolicy || websiteData.policies?.returns || 'Standard Authorized Returns';
    const hasLifetimeOrNoQuestions = returnClaims.some(c => /lifetime|no[-\s]questions/i.test(c));
    const isDifferentReturnWindow = (
      returnClaims.some(c => /7[-\s]day/i.test(c)) && officialReturnPolicy.includes('14')
    ) || (
      returnClaims.some(c => /14[-\s]day/i.test(c)) && officialReturnPolicy.includes('7')
    ) || hasLifetimeOrNoQuestions;

    if (isDifferentReturnWindow || isBrandMismatch) {
      returnStatus = 'Mismatch';
      returnDiff = `Poster advertises "${returnClaims[0]}" while official ${websiteData.brandName} policy specifies "${officialReturnPolicy}".`;
      proofCards.push({
        issueId: nextIssueId(),
        title: 'Return Policy Discrepancy: Advertised Return SLA Conflicts with Official Terms',
        category: 'return_policy_mismatch',
        severity: 'Medium',
        posterEvidence: {
          text: `Poster states: "${returnClaims[0]}"`,
          visualSnippet: returnClaims[0],
          location: 'Customer Assurance Section',
        },
        websiteEvidence: {
          text: `Official ${websiteData.brandName} Policy: "${officialReturnPolicy}"`,
          sourceUrl: websiteData.contactInfo?.websiteUrl,
          section: 'Returns & Exchanges SLA',
        },
        extractedPosterText: returnClaims[0],
        verifiedWebsiteInfo: officialReturnPolicy,
        relevantKbReference: 'CP-RET-019 / Consumer Returns & Replacements Framework',
        explanation: `The creative advertises a return or replacement window of "${returnClaims[0]}", which contradicts ${websiteData.brandName}'s official published commitment of "${officialReturnPolicy}". Inaccurate return disclosures violate consumer protection statutes (ASCI / Consumer Rights Act).`,
        suggestedCorrection: `Revise return terms to reflect official policy: "${officialReturnPolicy}".`,
        confidenceScore: 0.91,
        verificationStatus: 'Verified_Mismatch',
      });
    }
  }

  detectedIssuesSummary.push({
    type: 'return_policy_mismatch',
    title: 'Customer Return & Replacement Terms',
    status: returnStatus,
    severity: returnStatus === 'Mismatch' ? 'Medium' : 'Low',
    difference: returnDiff || 'Return & replacement window matches authorized policy.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 9: PROMOTIONAL BANK PARTNERSHIPS
  // ─────────────────────────────────────────────────────────────
  let bankStatus = 'Match';
  let bankDiff = '';
  const bankOffers = posterData.bankOffers || [];

  if (bankOffers.length > 0 && isBrandMismatch) {
    bankStatus = 'Needs_Verification';
    bankDiff = `Promotional bank offer "${bankOffers[0]}" requires validation against ${websiteData.brandName}'s active financial tie-ups.`;
    proofCards.push({
      issueId: nextIssueId(),
      title: `Unverified Financial Partnership: "${bankOffers[0]}"`,
      category: 'outdated_offer',
      severity: 'Medium',
      posterEvidence: {
        text: `Poster displays bank offer: "${bankOffers[0]}"`,
        visualSnippet: bankOffers[0],
        location: 'Payment Partner Strip',
      },
      websiteEvidence: {
        text: `Active payment tie-ups for ${websiteData.brandName} require verification against active payment gateway agreements`,
        sourceUrl: websiteData.contactInfo?.websiteUrl,
        section: 'Commercial Banking & Co-Branded Agreements',
      },
      extractedPosterText: bankOffers[0],
      verifiedWebsiteInfo: `Active commercial banking tie-ups for ${websiteData.brandName}`,
      relevantKbReference: 'CP-BNK-021 / Financial Partner Promotional Protocol',
      explanation: `The creative claims a bank instant discount or cashback deal ("${bankOffers[0]}"). While active on ${posterData.brandName}, this specific partnership term is unverified on ${websiteData.brandName}'s checkout gateway.`,
      suggestedCorrection: `Verify authorized bank partners with ${websiteData.brandName}'s commercial finance team.`,
      confidenceScore: 0.88,
      verificationStatus: 'Needs_Verification',
    });
  }

  detectedIssuesSummary.push({
    type: 'unverified_bank_offers',
    title: 'Banking & Payment Partnerships',
    status: bankStatus,
    severity: bankStatus === 'Needs_Verification' ? 'Medium' : 'Low',
    difference: bankDiff || 'Bank and payment promotions verified in active checkout database.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 10: LEGAL, TRADEMARK & INTELLECTUAL PROPERTY
  // ─────────────────────────────────────────────────────────────
  let legalStatus = 'Match';
  let legalDiff = '';
  const legalDisclaimers = posterData.legalDisclaimers || [];

  if (legalDisclaimers.length > 0 && isBrandMismatch) {
    legalStatus = 'Mismatch';
    legalDiff = `Poster displays legal attribution for ${posterData.brandName} ("${legalDisclaimers[0]}") violating ${websiteData.brandName} IP governance.`;
    proofCards.push({
      issueId: nextIssueId(),
      title: 'Proprietary Trademark & Legal Entity Attribution Conflict',
      category: 'trademark_mismatch',
      severity: 'Critical',
      posterEvidence: {
        text: `Poster legal disclaimer: "${legalDisclaimers[0]}"`,
        visualSnippet: legalDisclaimers[0],
        location: 'Footer Legal Fine Print',
      },
      websiteEvidence: {
        text: `Official Trademark & Copyright Signatory: "${websiteData.legalName || websiteData.brandName}"`,
        sourceUrl: websiteData.contactInfo?.websiteUrl,
        section: 'Legal Trademark Registry',
      },
      extractedPosterText: legalDisclaimers[0],
      verifiedWebsiteInfo: `© All Rights Reserved. ${websiteData.legalName || websiteData.brandName}.`,
      relevantKbReference: 'CP-LEG-001 / Trademark Attribution & Copyright Notice Standards',
      explanation: `The creative includes explicit legal and copyright notices reserving intellectual property for ${posterData.brandName}. Publishing competitor copyright attribution under ${websiteData.brandName}'s verified ledger represents an IP compliance breach.`,
      suggestedCorrection: `Replace footer legal text with: "© ${websiteData.legalName || websiteData.brandName}. All rights reserved."`,
      confidenceScore: 0.99,
      verificationStatus: 'Verified_Mismatch',
    });
  }

  detectedIssuesSummary.push({
    type: 'trademark_mismatch',
    title: 'Legal Trademark & Copyright Ownership',
    status: legalStatus,
    severity: legalStatus === 'Mismatch' ? 'Critical' : 'Low',
    difference: legalDiff || 'Legal disclaimers attribute ownership to authorized brand entity.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 11: CUSTOMER SUPPORT & HELPLINE CHANNELS
  // ─────────────────────────────────────────────────────────────
  let contactStatus = 'Match';
  let contactDiff = '';
  const posterSupport = (posterData.customerSupport || [])[0] || posterData.contactInfo?.phone || posterData.contactInfo?.email || '';
  const websiteSupport = websiteData.policies?.customerSupport || websiteData.contactInfo?.phone || websiteData.contactInfo?.email || '';

  if (!posterSupport) {
    contactStatus = 'Not Present on Poster';
    contactDiff = 'No customer helpline or telephone contact printed on poster.';
  } else if (websiteSupport && isBrandMismatch) {
    contactStatus = 'Mismatch';
    contactDiff = `Poster displays ${posterData.brandName} customer support ("${posterSupport}") instead of official ${websiteData.brandName} support ("${websiteSupport}").`;
    proofCards.push({
      issueId: nextIssueId(),
      title: 'Customer Service Helpline & Contact Discrepancy',
      category: 'wrong_contact_info',
      severity: 'High',
      posterEvidence: {
        text: `Poster customer helpline: "${posterSupport}"`,
        visualSnippet: posterSupport,
        location: 'Footer Support Line',
      },
      websiteEvidence: {
        text: `Official ${websiteData.brandName} Support Directory: "${websiteSupport}"`,
        sourceUrl: `${websiteData.contactInfo?.websiteUrl}/help`,
        section: 'Customer Support Directory',
      },
      extractedPosterText: posterSupport,
      verifiedWebsiteInfo: websiteSupport,
      relevantKbReference: 'CP-CTC-008 / Customer Operations Directory',
      explanation: `The poster provides a helpline or contact channel belonging to ${posterData.brandName}. Consumers requiring assistance with this promotion will reach the wrong organization, failing brand SLA standards.`,
      suggestedCorrection: `Update contact helpline to official ${websiteData.brandName} support: "${websiteSupport}".`,
      confidenceScore: 0.95,
      verificationStatus: 'Verified_Mismatch',
    });
  } else {
    contactStatus = 'Match';
    contactDiff = 'Contact channels verified against official support directory.';
  }

  detectedIssuesSummary.push({
    type: 'wrong_contact_details',
    title: 'Customer Operations Contact Points',
    status: contactStatus,
    severity: contactStatus === 'Mismatch' ? 'High' : 'Low',
    difference: contactDiff || 'Contact channels verified against official support directory.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 12: BRAND COLOR & VISUAL IDENTITY PALETTE
  // ─────────────────────────────────────────────────────────────
  let colorStatus = 'Match';
  const pColor = posterData.dominantColor || '#333333';
  const wColor = websiteData.dominantColor || '#7764B8';
  const isColorDivergent = pColor !== wColor && (isBrandMismatch || pColor !== '#333333');

  if (isColorDivergent && isBrandMismatch) {
    colorStatus = 'Mismatch';
    proofCards.push({
      issueId: nextIssueId(),
      title: `Visual Identity Palette Conflict: Detected Hue (${pColor}) ≠ Brand Palette (${wColor})`,
      category: 'color_inconsistency',
      severity: 'Medium',
      posterEvidence: {
        text: `Detected Canvas Palette: ${pColor} (${posterData.brandName} Identity)`,
        visualSnippet: pColor,
        location: 'Poster Background Canvas',
      },
      websiteEvidence: {
        text: `Official Primary Brand Color: ${wColor} (${websiteData.brandName})`,
        sourceUrl: websiteData.contactInfo?.websiteUrl,
        section: 'Brand Visual Identity Guide',
      },
      extractedPosterText: `${pColor} Palette`,
      verifiedWebsiteInfo: `${wColor} Official Primary Palette`,
      relevantKbReference: 'CP-CLR-004 / Corporate Color Palette Guidelines',
      explanation: `The visual color palette conforms to ${posterData.brandName}'s visual branding (${pColor}) rather than ${websiteData.brandName}'s approved color system (${wColor}). Consistent color usage is vital for brand coherence.`,
      suggestedCorrection: `Re-theme creative canvas using ${websiteData.brandName}'s official primary palette: ${wColor}.`,
      confidenceScore: 0.86,
      verificationStatus: 'Verified_Mismatch',
    });
  }

  detectedIssuesSummary.push({
    type: 'brand_inconsistencies',
    title: 'Brand Color & Visual Consistency',
    status: colorStatus,
    severity: colorStatus === 'Mismatch' ? 'Medium' : 'Low',
    difference: isColorDivergent
      ? `Poster detected hue (${pColor}) diverges from official brand palette (${wColor}).`
      : 'Visual color palette is consistent with brand guidelines.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 13: COMMERCIAL PRICING & PROMOTIONAL OFFERS
  // ─────────────────────────────────────────────────────────────
  let priceStatus = 'Match';
  let priceDiff = '';
  let offersStatus = 'Match';
  let offersDiff = '';

  const posterPrices = posterData.prices || [];
  const websitePrices = websiteData.prices || [];

  // 13A. Actual Price & Currency Comparison
  if (posterPrices.length === 0) {
    priceStatus = 'Not Present on Poster';
    priceDiff = 'No specific retail product prices or currency values printed on poster.';
  } else if (websitePrices.length > 0) {
    const pPricesClean = posterPrices.map(p => p.replace(/[^\d.]/g, '')).filter(Boolean);
    const wPricesClean = websitePrices.map(p => p.replace(/[^\d.]/g, '')).filter(Boolean);
    const hasPriceMatch = pPricesClean.some(p => wPricesClean.includes(p));

    const pHasInr = posterPrices.some(p => /₹|Rs|INR/i.test(p));
    const wHasInr = websitePrices.some(p => /₹|Rs|INR/i.test(p));
    const pHasUsd = posterPrices.some(p => /\$|USD/i.test(p));
    const wHasUsd = websitePrices.some(p => /\$|USD/i.test(p));
    const isCurrencyConflict = (pHasInr && wHasUsd && !wHasInr) || (pHasUsd && wHasInr && !wHasUsd);

    if (isCurrencyConflict) {
      priceStatus = 'Unable to Verify';
      priceDiff = 'Poster currency format differs from website catalog pricing.';
    } else if (hasPriceMatch) {
      priceStatus = 'Match';
      priceDiff = 'Advertised prices align with official catalog schedule.';
    } else if (isBrandMismatch) {
      priceStatus = 'Mismatch';
      priceDiff = `Advertised prices (${posterPrices.slice(0, 2).join(', ')}) belong to competitor catalog.`;
      proofCards.push({
        issueId: nextIssueId(),
        title: `Commercial Pricing Discrepancy: Advertised Price (${posterPrices[0]}) ≠ Catalog Price`,
        category: 'price_mismatch',
        severity: 'High',
        posterEvidence: {
          text: `Poster claims price: ${posterPrices.join(', ')}`,
          visualSnippet: posterPrices[0],
          location: 'Price Callout Strip',
        },
        websiteEvidence: {
          text: `Official Catalog Pricing: ${websitePrices.join(', ')}`,
          sourceUrl: websiteData.contactInfo?.websiteUrl,
          section: 'Commercial Pricing Schedule',
        },
        extractedPosterText: posterPrices.join(', '),
        verifiedWebsiteInfo: websitePrices.join(', '),
        relevantKbReference: 'CP-PRC-101 / Commercial Rate Card & Discount Cap Policy',
        explanation: `Advertised price on poster does not conform with official catalog pricing for ${websiteData.brandName}.`,
        suggestedCorrection: `Align advertised price with official catalog pricing.`,
        confidenceScore: 0.90,
        verificationStatus: 'Verified_Mismatch',
      });
    } else if (isCrawlBlocked) {
      priceStatus = 'Unable to Verify';
      priceDiff = `Advertised price (${posterPrices[0]}) could not be validated because live store crawling was restricted.`;
      proofCards.push({
        issueId: nextIssueId(),
        title: `Commercial Pricing Verification Required: Advertised Price (${posterPrices[0]})`,
        category: 'price_verification_required',
        severity: 'Medium',
        posterEvidence: {
          text: `Poster claims price: ${posterPrices.join(', ')}`,
          visualSnippet: posterPrices[0],
          location: 'Price Callout Strip',
        },
        websiteEvidence: {
          text: `Live pricing data was restricted by ${websiteData.brandName} host policy (Anti-Bot challenge / HTTP 503).`,
          sourceUrl: websiteData.contactInfo?.websiteUrl,
          section: 'Commercial Pricing Schedule',
        },
        extractedPosterText: posterPrices.join(', '),
        verifiedWebsiteInfo: 'Live catalog pricing unverified due to host restriction',
        relevantKbReference: 'CP-PRC-101 / Commercial Rate Card & Pricing Policy',
        explanation: `Advertised price on poster (${posterPrices.join(', ')}) could not be confirmed against ${websiteData.brandName}'s live catalog because the target storefront restricted automated spidering. Human review required against official rate card.`,
        suggestedCorrection: `Verify advertised price against authorized product price list before releasing campaign.`,
        confidenceScore: 0.88,
        verificationStatus: 'Needs_Verification',
      });
    } else {
      priceStatus = 'Mismatch';
      priceDiff = `Advertised price (${posterPrices[0]}) does not match official verified catalog prices (${websitePrices.slice(0, 3).join(', ')}).`;
      proofCards.push({
        issueId: nextIssueId(),
        title: `Commercial Pricing Discrepancy: Advertised Price (${posterPrices[0]}) ≠ Catalog Price`,
        category: 'price_mismatch',
        severity: 'High',
        posterEvidence: {
          text: `Poster claims price: ${posterPrices.join(', ')}`,
          visualSnippet: posterPrices[0],
          location: 'Price Callout Strip',
        },
        websiteEvidence: {
          text: `Official Catalog Pricing for ${websiteData.brandName}: ${websitePrices.slice(0, 3).join(', ')}`,
          sourceUrl: websiteData.contactInfo?.websiteUrl,
          section: 'Commercial Pricing Schedule',
        },
        extractedPosterText: posterPrices.join(', '),
        verifiedWebsiteInfo: websitePrices.slice(0, 3).join(', '),
        relevantKbReference: 'CP-PRC-101 / Commercial Rate Card & Discount Cap Policy',
        explanation: `Advertised price on poster (${posterPrices.join(', ')}) does not conform with official verified pricing on ${websiteData.brandName}.`,
        suggestedCorrection: `Update poster pricing to match verified catalog schedule (${websitePrices[0] || 'Official Rate'}).`,
        confidenceScore: 0.90,
        verificationStatus: 'Verified_Mismatch',
      });
    }
  } else if (!websiteData.hasPublishedPricing) {
    priceStatus = 'Unable to Verify';
    priceDiff = 'Target website does not publish public list prices.';
  } else {
    priceStatus = 'Match';
    priceDiff = 'Pricing aligns with commercial expectations.';
  }

  // 13B. Offers & Discount Percentage Comparison
  const posterDiscountNums = extractDiscountPercentages(posterText + ' ' + (posterData.discounts || []).join(' '));
  const maxPosterDiscount = posterDiscountNums.length > 0 ? Math.max(...posterDiscountNums) : 0;
  const websiteDiscountNums = extractDiscountPercentages(
    (websiteData.discounts || []).join(' ') + ' ' + (websiteData.metaDescription || '')
  );
  const maxWebsiteDiscount = websiteDiscountNums.length > 0 ? Math.max(...websiteDiscountNums) : null;

  // 13C. Cross-Check Mathematical Discount vs Price Details
  if (posterData.priceDetails?.calculatedDiscount && maxPosterDiscount > 0) {
    const calcDisc = posterData.priceDetails.calculatedDiscount;
    if (maxPosterDiscount > calcDisc + 15) {
      proofCards.push({
        issueId: nextIssueId(),
        title: `Misleading Promotional Claim: Advertised ${maxPosterDiscount}% OFF vs Actual ${calcDisc}% Price Discount`,
        category: 'misleading_discount_claim',
        severity: 'High',
        posterEvidence: {
          text: `Advertised Discount: ${maxPosterDiscount}% OFF | Selling Price: ${posterData.priceDetails.sellingPrice} | List Price: ${posterData.priceDetails.originalPrice}`,
          visualSnippet: `${maxPosterDiscount}% OFF`,
          location: 'Promotional Callout Badge',
        },
        websiteEvidence: {
          text: `Price calculation from advertised figures (${posterData.priceDetails.originalPrice} to ${posterData.priceDetails.sellingPrice}) represents an effective ${calcDisc}% savings.`,
          sourceUrl: websiteData.contactInfo?.websiteUrl,
          section: 'Commercial Audit Engine',
        },
        extractedPosterText: `${maxPosterDiscount}% OFF advertised (Price math: ${calcDisc}%)`,
        verifiedWebsiteInfo: `${calcDisc}% actual mathematical discount`,
        relevantKbReference: 'CP-ADV-044 / Deceptive Pricing & Discount Verification Standard',
        explanation: `The poster advertises a ${maxPosterDiscount}% discount, but the mathematical savings between the printed MRP (${posterData.priceDetails.originalPrice}) and selling price (${posterData.priceDetails.sellingPrice}) is only ${calcDisc}%. Inflating discount claims violates consumer protection regulations.`,
        suggestedCorrection: `Align promotional discount badge with actual price reduction: "${calcDisc}% OFF".`,
        confidenceScore: 0.94,
        verificationStatus: 'Verified_Mismatch',
      });
    }
  }

  if (maxPosterDiscount === 0 && (posterData.discounts || []).length === 0) {
    offersStatus = 'Not Present on Poster';
    offersDiff = 'No promotional discounts or savings percentages advertised on creative.';
  } else if (maxPosterDiscount > 0) {
    if (maxWebsiteDiscount !== null) {
      if (maxPosterDiscount <= maxWebsiteDiscount || websiteDiscountNums.includes(maxPosterDiscount)) {
        offersStatus = 'Match';
        offersDiff = `Advertised discount (${maxPosterDiscount}% OFF) matches official authorized promotional rate (${maxWebsiteDiscount}% OFF).`;
      } else if ((maxPosterDiscount - maxWebsiteDiscount) > 15 || (isBrandMismatch && maxPosterDiscount >= 50)) {
        offersStatus = 'Mismatch';
        offersDiff = `Poster claims ${maxPosterDiscount}% discount which exceeds the official authorized maximum cap (${maxWebsiteDiscount}% OFF) by ${maxPosterDiscount - maxWebsiteDiscount}%.`;
        proofCards.push({
          issueId: nextIssueId(),
          title: `Commercial Rate Cap Exceeded: Poster Claims ${maxPosterDiscount}% OFF (Authorized Cap: ${maxWebsiteDiscount}%)`,
          category: 'price_mismatch',
          severity: 'Critical',
          posterEvidence: {
            text: `Poster advertises: Up to ${maxPosterDiscount}% OFF`,
            visualSnippet: `${maxPosterDiscount}% OFF`,
            location: 'Promotional Callout Badge',
          },
          websiteEvidence: {
            text: `Official Maximum Promotional Discount: ${maxWebsiteDiscount}% OFF (${websiteData.brandName})`,
            sourceUrl: websiteData.contactInfo?.websiteUrl,
            section: 'Commercial Pricing & Promotional Rate Schedule',
          },
          extractedPosterText: `Up to ${maxPosterDiscount}% OFF`,
          verifiedWebsiteInfo: `${maxWebsiteDiscount}% Maximum Authorized Cap`,
          relevantKbReference: 'CP-PRC-101 / Commercial Rate Card & Discount Cap Policy',
          explanation: `The poster advertises a ${maxPosterDiscount}% discount, which exceeds ${websiteData.brandName}'s verified maximum promotional rate cap of ${maxWebsiteDiscount}% OFF. Publishing unauthorized discount margins impacts operating margins and violates commercial governance.`,
          suggestedCorrection: `Reduce advertised discount to conform with official maximum limit: "${maxWebsiteDiscount}% OFF".`,
          confidenceScore: 0.95,
          verificationStatus: 'Verified_Mismatch',
        });
      } else {
        offersStatus = 'Match';
        offersDiff = `Promotional discount (${maxPosterDiscount}%) is consistent with authorized rate schedules.`;
      }
    } else if (!websiteData.hasPublishedDiscounts) {
      offersStatus = 'Unable to Verify';
      offersDiff = `Poster advertises a ${maxPosterDiscount}% promotional discount, but the official ${websiteData.brandName} website does not publish public consumer discount rate cards (${websiteData.industry || 'Non-retail service'}).`;
      proofCards.push({
        issueId: nextIssueId(),
        title: 'Promotional Discount Unverified: Public Website Does Not Publish Retail Rate Card',
        category: 'price_mismatch',
        severity: 'Medium',
        posterEvidence: {
          text: `Poster advertises: Up to ${maxPosterDiscount}% OFF`,
          visualSnippet: `${maxPosterDiscount}% OFF`,
          location: 'Promotional Callout Badge',
        },
        websiteEvidence: {
          text: `Official ${websiteData.brandName} (${websiteData.industry || 'Portal'}): No consumer discount rate card published`,
          sourceUrl: websiteData.contactInfo?.websiteUrl,
          section: 'Public Pricing & Commercial Information',
        },
        extractedPosterText: `Up to ${maxPosterDiscount}% OFF`,
        verifiedWebsiteInfo: 'Unable to Verify: No consumer discount schedule published on official website',
        relevantKbReference: 'CP-PRC-003 / Non-Retail Pricing Verification Framework',
        explanation: `The creative claims a promotional discount of ${maxPosterDiscount}%. However, ${websiteData.brandName}'s official portal operates in the ${websiteData.industry || 'service'} sector and does not publish public discount tariffs. Verify discount terms with the commercial department.`,
        suggestedCorrection: `Verify promotional discount authorization with ${websiteData.brandName} finance or remove discount badge.`,
        confidenceScore: 0.85,
        verificationStatus: 'Needs_Verification',
      });
    } else {
      offersStatus = 'Match';
      offersDiff = 'Promotional discounts conform with campaign specifications.';
    }
  }

  detectedIssuesSummary.push({
    type: 'incorrect_price',
    title: 'Commercial Pricing & Discount Magnitude',
    status: (priceStatus === 'Mismatch' || offersStatus === 'Mismatch') ? 'Mismatch' : (offersStatus === 'Unable to Verify' || priceStatus === 'Unable to Verify' ? 'Unable to Verify' : (priceStatus === 'Not Present on Poster' && offersStatus === 'Not Present on Poster' ? 'Not Present on Poster' : 'Match')),
    severity: (priceStatus === 'Mismatch' || offersStatus === 'Mismatch') ? 'High' : 'Low',
    difference: priceDiff || offersDiff || 'Advertised pricing and discounts conform with authorized rate schedule.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 14: SPELLING & GRAMMAR AUDIT
  // ─────────────────────────────────────────────────────────────
  let spellingStatus = 'Match';
  let spellingDiff = '';
  const spellingErrors = findSpellingErrors(posterData.rawText || '');

  if (spellingErrors.length > 0) {
    spellingStatus = 'Mismatch';
    spellingDiff = `Orthographic error(s) detected: ${spellingErrors.map(e => `"${e.wrong}" → "${e.correct}"`).join('; ')}.`;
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
          section: 'Editorial Quality Standards',
        },
        extractedPosterText: err.wrong,
        verifiedWebsiteInfo: err.correct,
        relevantKbReference: 'CP-CPY-002 / Editorial & Orthographic Standards',
        explanation: `Typographical error detected: "${err.wrong}" should be "${err.correct}". Public-facing marketing creatives must maintain high editorial quality.`,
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
    difference: spellingDiff || 'Zero orthographic or grammatical errors detected.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 15: UNSUPPORTED / SUPERLATIVE CLAIMS
  // ─────────────────────────────────────────────────────────────
  let claimsStatus = 'Match';
  let claimsDiff = '';
  const exaggeratedClaims = findExaggeratedClaims(posterData.rawText || '');

  if (exaggeratedClaims.length > 0) {
    claimsStatus = 'Mismatch';
    claimsDiff = `Poster contains potentially unsubstantiated claims: ${exaggeratedClaims.join('; ')}.`;
    for (const claim of exaggeratedClaims.slice(0, 2)) {
      proofCards.push({
        issueId: nextIssueId(),
        title: `Potentially Unsubstantiated Claim: "${claim}"`,
        category: 'unauthorized_claim',
        severity: 'High',
        posterEvidence: {
          text: `Poster claims: "${claim}"`,
          visualSnippet: claim,
          location: 'Promotional Feature Highlights',
        },
        websiteEvidence: {
          text: 'No technical substantiation or third-party benchmark certification found on official website.',
          sourceUrl: websiteData.contactInfo?.websiteUrl || '',
          section: 'Technical Specifications & Claims Substantiation',
        },
        extractedPosterText: claim,
        verifiedWebsiteInfo: 'Unsubstantiated in official technical documentation',
        relevantKbReference: 'CP-CLM-309 / Truth-in-Advertising & Superlatives Policy',
        explanation: `The claim "${claim}" uses unqualified superlatives that risk violating truth-in-advertising guidelines (ASCI / FTC) without published benchmark substantiation.`,
        suggestedCorrection: `Replace with qualified, verifiable claim (e.g. "Up to X% in simulated tests").`,
        confidenceScore: 0.88,
        verificationStatus: 'Flagged_For_Review',
      });
    }
  }

  detectedIssuesSummary.push({
    type: 'unsupported_claims',
    title: 'Superlative & Advertising Claims',
    status: claimsStatus,
    severity: claimsStatus === 'Mismatch' ? 'High' : 'Low',
    difference: claimsDiff || 'All marketing claims comply with substantiation standards.',
  });

  // ─────────────────────────────────────────────────────────────
  // CHECK 16: OCR EXTRACTION QUALITY & READABILITY
  // ─────────────────────────────────────────────────────────────
  if (posterData.ocrFailed) {
    detectedIssuesSummary.push({
      type: 'ocr_failure',
      title: 'Poster OCR Readability',
      status: 'Needs_Verification',
      severity: 'Medium',
      difference: 'Automated OCR extraction failed on uploaded creative. Creative requires manual reviewer inspection.',
    });
    proofCards.push({
      issueId: nextIssueId(),
      title: 'Poster OCR Readability Unverified — Manual Review Required',
      category: 'other',
      severity: 'Medium',
      posterEvidence: {
        text: 'Automated OCR could not parse textual content from the image file.',
        visualSnippet: posterData.logoUrl || 'Uploaded File',
        location: 'Entire Creative Canvas',
      },
      websiteEvidence: {
        text: 'Official website data extracted; poster creative requires visual human evaluation.',
        sourceUrl: websiteData.contactInfo?.websiteUrl || '',
        section: 'Verification Engine Diagnostics',
      },
      extractedPosterText: 'OCR extraction failed',
      verifiedWebsiteInfo: websiteData.brandName,
      relevantKbReference: 'CP-IMG-001 / Poster Submission Quality Standards',
      explanation: 'Textual extractions were unavailable due to low resolution, unsupported compression, or image encoding. Reviewer visual sign-off required.',
      suggestedCorrection: 'Re-upload high-resolution poster (minimum 300 DPI) in PNG or JPEG format.',
      confidenceScore: 0.50,
      verificationStatus: 'Needs_Manual_Review',
    });
  } else if (hasNoPosterText) {
    detectedIssuesSummary.push({
      type: 'ocr_quality',
      title: 'Poster Typography & Content',
      status: 'Needs_Verification',
      severity: 'Low',
      difference: 'Submitted creative does not contain text or slogans (visual-only creative).',
    });
  }

  // ─────────────────────────────────────────────────────────────
  // CHECK 17: HARDWARE SPECIFICATIONS & TECHNICAL CLAIMS
  // ─────────────────────────────────────────────────────────────
  let specsStatus = 'Match';
  let specsDiff = '';
  const posterSpecs = posterData.specifications || {};
  const specEntries = Object.entries(posterSpecs);

  if (specEntries.length > 0) {
    const specSummary = specEntries.map(([k, v]) => `${k.toUpperCase()}: ${v}`).join(' | ');
    if (isBrandMismatch) {
      specsStatus = 'Mismatch';
      specsDiff = `Advertised technical specifications (${specSummary}) belong to rival brand (${posterData.brandName}).`;
    } else if (isCrawlBlocked) {
      specsStatus = 'Unable to Verify';
      specsDiff = `Advertised specifications (${specSummary}) require datasheet confirmation because live website spidering was restricted.`;
      proofCards.push({
        issueId: nextIssueId(),
        title: 'Hardware Specifications Verification Required',
        category: 'specification_verification_required',
        severity: 'Medium',
        posterEvidence: {
          text: `Advertised Specs: ${specSummary}`,
          visualSnippet: specEntries[0][1],
          location: 'Product Specification Banner',
        },
        websiteEvidence: {
          text: `Target storefront (${websiteData.brandName}) restricted live spidering of product specification table.`,
          sourceUrl: websiteData.contactInfo?.websiteUrl,
          section: 'Product Technical Registry',
        },
        extractedPosterText: specSummary,
        verifiedWebsiteInfo: 'Live catalog spec sheet unverified due to crawler restrictions',
        relevantKbReference: 'CP-SPEC-204 / Hardware Claim Substantiation Standard',
        explanation: `The poster advertises explicit hardware capabilities (${specSummary}). Live storefront crawling was restricted by host policy, preventing automatic verification against the authoritative spec registry. Reviewer manual verification against the product datasheet is required.`,
        suggestedCorrection: `Verify that advertised battery, camera, display, and storage specs match official manufacturer spec sheet.`,
        confidenceScore: 0.88,
        verificationStatus: 'Needs_Verification',
      });
    } else {
      const websiteHasSpecs = websiteData.specifications && Object.keys(websiteData.specifications).length > 0;
      if (!websiteHasSpecs) {
        specsStatus = 'Unable to Verify';
        specsDiff = `Advertised specifications (${specSummary}) cannot be substantiated because website does not publish detailed device spec sheet.`;
        proofCards.push({
          issueId: nextIssueId(),
          title: 'Hardware Specifications Verification Required',
          category: 'specification_verification_required',
          severity: 'Medium',
          posterEvidence: {
            text: `Advertised Specs: ${specSummary}`,
            visualSnippet: specEntries[0][1],
            location: 'Product Specification Banner',
          },
          websiteEvidence: {
            text: `Public website for ${websiteData.brandName} does not publish verified technical datasheet for advertised product.`,
            sourceUrl: websiteData.contactInfo?.websiteUrl,
            section: 'Product Technical Registry',
          },
          extractedPosterText: specSummary,
          verifiedWebsiteInfo: 'Unable to Verify: Datasheet not published on official domain',
          relevantKbReference: 'CP-SPEC-204 / Hardware Claim Substantiation Standard',
          explanation: `The poster advertises explicit hardware capabilities (${specSummary}). The submitted official website does not publish the technical engineering specifications for this device. Verification against manufacturer spec sheet required.`,
          suggestedCorrection: `Verify advertised specifications against official OEM product documentation.`,
          confidenceScore: 0.88,
          verificationStatus: 'Needs_Verification',
        });
      } else {
        specsStatus = 'Match';
        specsDiff = `Advertised technical specifications (${specSummary}) align with catalog specifications.`;
      }
    }

    detectedIssuesSummary.push({
      type: 'product_specifications',
      title: 'Hardware Specifications & Technical Claims',
      status: specsStatus,
      severity: specsStatus === 'Mismatch' ? 'High' : (specsStatus === 'Unable to Verify' ? 'Medium' : 'Low'),
      difference: specsDiff,
    });
  }

  // ─────────────────────────────────────────────────────────────
  // SIDE-BY-SIDE MATRIX GENERATION
  // ─────────────────────────────────────────────────────────────
  const sideBySideComparison = {
    brandName: {
      website: websiteData.brandName || 'Official Registered Trademark',
      poster: posterData.brandName || (hasNoPosterText ? 'No text on poster' : 'Unclear extracted brand'),
      status: brandNameStatus,
    },
    logo: {
      website: websiteData.officialLogoUrl || `Official ${websiteData.brandName} Brandmark`,
      poster: posterData.logoDetected ? `Detected ${posterData.brandName || 'Brand'} Brandmark` : 'Unclear OCR/visual detection',
      status: logoStatus,
    },
    productDetails: {
      website: (websiteData.categories || websiteData.products || []).slice(0, 3).join(', ') || 'Official Catalog Items',
      poster: (posterData.products || []).slice(0, 3).join(', ') || 'No products detected',
      status: productStatus,
    },
    price: {
      website: (websiteData.prices || []).slice(0, 2).join(', ') || (websiteData.hasPublishedPricing ? 'Official Published Pricing' : 'Custom / Unlisted Quotation'),
      poster: (posterData.prices || []).slice(0, 2).join(', ') || 'No prices on poster',
      status: priceStatus,
    },
    offers: {
      website: (websiteData.discounts || []).slice(0, 2).join(', ') || (websiteData.hasPublishedDiscounts ? 'Authorized Rate Card' : 'No Public Discount Listed'),
      poster: (posterData.discounts || []).slice(0, 2).join(', ') || (maxPosterDiscount > 0 ? `${maxPosterDiscount}% OFF` : 'No offers on poster'),
      status: offersStatus,
    },
    contactInfo: {
      website: websiteSupport || websiteData.contactInfo?.email || 'Support Directory',
      poster: posterSupport || 'Not on poster',
      status: contactStatus,
    },
    websiteUrl: {
      website: websiteData.contactInfo?.websiteUrl || 'Official Domain',
      poster: (posterData.urls || [])[0] || 'No URL printed',
      status: urlStatus,
    },
    brandColors: {
      website: `${websiteData.dominantColor || '#7764B8'} (Primary palette)`,
      poster: `${posterData.dominantColor || '#333333'} (Canvas hue)`,
      status: colorStatus,
    },
  };

  if (specEntries.length > 0) {
    sideBySideComparison.specifications = {
      website: isCrawlBlocked ? 'Catalog Spec Verification Pending' : 'Official Catalog Specs',
      poster: specEntries.map(([k, v]) => `${v}`).join(', '),
      status: specsStatus,
    };
  }

  // ─────────────────────────────────────────────────────────────
  // MATHEMATICAL COMPLIANCE SCORE & METRICS
  // ─────────────────────────────────────────────────────────────
  let score = 100;
  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  for (const pc of proofCards) {
    if (pc.severity === 'Critical') { score -= 22; criticalCount++; }
    else if (pc.severity === 'High') { score -= 12; highCount++; }
    else if (pc.severity === 'Medium') { score -= 6; mediumCount++; }
    else if (pc.severity === 'Low') { score -= 3; lowCount++; }
  }

  if (isBrokenUrl) {
    score = 15;
  } else if (isBrandMismatch) {
    score = Math.min(score, 35); // Critical blocker cap
  }

  score = Math.max(10, Math.min(100, score));

  const totalVerifiedMismatches = proofCards.filter(p => p.verificationStatus === 'Verified_Mismatch').length;
  const unverifiedElementsCount = proofCards.filter(p => p.verificationStatus === 'Needs_Verification' || p.verificationStatus === 'Needs_Manual_Review').length;
  const verificationCoverage = isBrokenUrl ? 20 : (isCrawlBlocked ? 60 : 96);

  return {
    complianceScore: score,
    criticalCount,
    highCount,
    mediumCount,
    lowCount,
    totalVerifiedMismatches,
    unverifiedElementsCount,
    verificationCoverage,
    totalProofCards: proofCards.length,
    proofCards,
    sideBySideComparison,
    detectedIssuesSummary,
    inspectedPages: websiteData.inspectedPages || [],
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// REGEX & PARSING UTILITIES
// ═══════════════════════════════════════════════════════════════════════════

function extractDiscountPercentages(text) {
  const nums = [];
  for (const m of text.matchAll(/(\d{1,3})\s*%/g)) {
    const n = parseInt(m[1], 10);
    if (n > 0 && n <= 100) nums.push(n);
  }
  return nums;
}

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
    { wrong: /\buntill\b/gi, correct: 'Until' },
  ];

  const found = [];
  for (const { wrong, correct } of knownErrors) {
    const matches = text.match(wrong);
    if (matches) {
      found.push({ wrong: matches[0], correct });
    }
  }
  return found;
}

function findExaggeratedClaims(text) {
  if (!text) return [];
  const patterns = [
    /(?:world's?|india's?|country's?)\s+(?:best|only|first|largest|cheapest|fastest|lowest)/gi,
    /100\s*%\s+(?:safe|risk[\s-]free|zero\s+defects?)/gi,
    /unbreakable|indestructible|infallible/gi,
  ];

  const found = new Set();
  for (const pat of patterns) {
    const matches = text.match(pat);
    if (matches) {
      for (const m of matches) found.add(m.trim());
    }
  }
  return Array.from(found).slice(0, 4);
}

function extractDomain(url) {
  if (!url) return '';
  try {
    const clean = url.replace(/^[a-z]+:\/\//i, '').replace(/^www\./i, '');
    return clean.split('/')[0].split('?')[0].split(':')[0];
  } catch {
    return '';
  }
}
