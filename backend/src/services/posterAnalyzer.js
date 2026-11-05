import { createWorker } from 'tesseract.js';
import fs from 'fs';

/**
 * TRUSTORA AI - Multi-Modal Poster Analysis Engine (Real OCR)
 * Uses Tesseract.js to perform actual OCR on the uploaded poster image.
 * Extracts: brand names, prices, discounts, claims, contact info, taglines, disclaimers.
 * Falls back to preset demo data ONLY when no real file is available.
 */
export const analyzePosterAsset = async ({
  posterUrl,
  fileName,
  filePath,          // actual uploaded file path on disk
  fileBuffer,
  fileMimeType,
  samplePresetKey,
  companyNameHint = '',
}) => {
  let rawText = '';
  let ocrFailed = false;
  let ocrSource = 'none';

  // ─── ATTEMPT 1: Real OCR on uploaded file ───────────────────────────────
  if (filePath && fs.existsSync(filePath)) {
    try {
      console.log(`[PosterAnalyzer] Running Tesseract OCR on: ${filePath}`);
      const worker = await createWorker('eng', 1, {
        logger: () => {},  // suppress verbose Tesseract logs
      });
      const { data } = await worker.recognize(filePath);
      await worker.terminate();
      rawText = data.text || '';
      ocrSource = 'tesseract_file';
      console.log(`[PosterAnalyzer] OCR complete. Extracted ${rawText.length} chars from poster.`);
    } catch (ocrErr) {
      console.error('[PosterAnalyzer] Tesseract OCR failed:', ocrErr.message);
      ocrFailed = true;
      rawText = '';
    }
  }

  // ─── ATTEMPT 2: fileBuffer OCR ──────────────────────────────────────────
  if (!rawText && fileBuffer) {
    try {
      console.log('[PosterAnalyzer] Running Tesseract OCR on buffer...');
      const worker = await createWorker('eng', 1, { logger: () => {} });
      const { data } = await worker.recognize(fileBuffer);
      await worker.terminate();
      rawText = data.text || '';
      ocrSource = 'tesseract_buffer';
    } catch (err) {
      console.error('[PosterAnalyzer] Buffer OCR failed:', err.message);
      ocrFailed = true;
    }
  }

  // ─── ATTEMPT 3: Preset demo text (only when no real file is provided) ───
  if (!rawText && samplePresetKey) {
    rawText = buildPresetText(samplePresetKey, companyNameHint);
    ocrSource = 'preset_demo';
  }

  // ─── FALLBACK: empty text with failure flag ──────────────────────────────
  if (!rawText) {
    rawText = '';
    ocrFailed = true;
    ocrSource = 'failed';
  }

  // ─── ENTITY EXTRACTION from real OCR text ───────────────────────────────
  const brandName = extractBrandName(rawText, companyNameHint);
  const prices = extractPrices(rawText);
  const discounts = extractDiscounts(rawText);
  const emails = extractEmails(rawText);
  const phones = extractPhones(rawText);
  const urls = extractUrls(rawText);
  const claims = extractClaims(rawText);
  const taglines = extractTaglines(rawText);
  const disclaimers = extractDisclaimers(rawText);
  const dominantColor = estimateDominantColor(rawText);
  const logoDetected = detectLogoMention(rawText, companyNameHint);

  return {
    brandName,
    logoDetected,
    logoUrl: posterUrl || null,
    products: extractProducts(rawText, companyNameHint),
    prices,
    discounts,
    contactInfo: {
      email: emails[0] || '',
      phone: phones[0] || '',
      websiteUrl: urls[0] || '',
    },
    claims,
    taglines,
    disclaimers,
    dominantColor,
    rawText: rawText.trim(),
    ocrFailed,
    ocrSource,
    emails,
    phones,
    urls,
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// ENTITY EXTRACTION HELPERS
// ═══════════════════════════════════════════════════════════════════════════

function extractBrandName(text, hint) {
  if (!text) return hint || 'Unknown Brand';
  if (hint && text.toLowerCase().includes(hint.toLowerCase())) return hint;

  // Find first short line that is title-cased / all-caps and not a price or number
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  for (const line of lines) {
    if (
      line.length > 2 &&
      line.length < 40 &&
      !/[$₹%@]/.test(line) &&
      !/^\d/.test(line) &&
      /[A-Z]/.test(line)
    ) {
      return line;
    }
  }
  return hint || 'Unknown Brand';
}

function extractPrices(text) {
  const matches = new Set();
  for (const m of text.matchAll(/₹\s*[\d,]+(?:\.\d{1,2})?/g)) matches.add(m[0].replace(/\s/g, ''));
  for (const m of text.matchAll(/\$\s*[\d,]+(?:\.\d{1,2})?/g)) matches.add(m[0].replace(/\s/g, ''));
  for (const m of text.matchAll(/(?:Rs\.?|INR)\s*[\d,]+(?:\.\d{1,2})?/gi)) matches.add(m[0].replace(/\s/g, ' ').trim());
  for (const m of text.matchAll(/[Uu]nder\s+[₹$][\d,]+/g)) matches.add(m[0]);
  return Array.from(matches).slice(0, 10);
}

function extractDiscounts(text) {
  const matches = new Set();
  for (const m of text.matchAll(/(?:up\s+to\s+)?(\d{1,3})\s*%\.?\s*(?:off|discount|sale|savings?)?/gi)) {
    matches.add(m[0].trim());
  }
  for (const m of text.matchAll(/(?:flat|extra|additional|upto)\s+\d{1,3}\s*%\s*off/gi)) {
    matches.add(m[0].trim());
  }
  return Array.from(matches).slice(0, 8);
}

function extractEmails(text) {
  const matches = Array.from(text.matchAll(/[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g))
    .map(m => m[0])
    .filter(e => !e.endsWith('.png') && !e.endsWith('.jpg') && !e.endsWith('.svg'));
  return [...new Set(matches)];
}

function extractPhones(text) {
  const matches = Array.from(text.matchAll(/(?:\+?91[\s-]?)?[6-9]\d{9}|(?:\+?1[\s-]?)?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}/g))
    .map(m => m[0].trim());
  return [...new Set(matches)];
}

function extractUrls(text) {
  const matches = Array.from(text.matchAll(/(?:https?:\/\/|www\.)[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)*/gi))
    .map(m => m[0]);
  return [...new Set(matches)];
}

function extractClaims(text) {
  const claims = [];
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 10 && l.length < 120);
  const claimPatterns = [
    /free\s+(?:delivery|shipping|returns?|installation)/i,
    /(?:easy|hassle[- ]?free)\s+returns?/i,
    /secure\s+(?:payment|checkout|shopping)/i,
    /\d+[\s-]?(?:day|hour|hr|month)s?\s+(?:warranty|guarantee|return|delivery)/i,
    /(?:no\s+)?(?:cost|interest)[- ]emi/i,
    /guaranteed/i,
    /official/i,
    /authorized/i,
    /(?:great|big|mega|grand|super)\s+(?:sale|offer|deal|festival|discount)/i,
    /shop\s+(?:bigger|more|now)/i,
    /save\s+(?:bigger|more|up\s+to)/i,
    /(?:latest|new)\s+(?:arrivals?|launches?|releases?)/i,
    /(?:last\s+chance|limited\s+time|today\s+only|ends?\s+(?:today|soon))/i,
    /cashback/i,
    /instant\s+discount/i,
    /durable\s+design/i,
    /amazing\s+performance/i,
  ];
  for (const line of lines) {
    if (claimPatterns.some(pat => pat.test(line))) claims.push(line);
  }
  return [...new Set(claims)].slice(0, 10);
}

function extractTaglines(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const taglines = [];
  for (const line of lines) {
    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 10 && line.length > 5 && line.length < 80 && /[A-Z]/.test(line)) {
      taglines.push(line);
    }
  }
  return [...new Set(taglines)].slice(0, 6);
}

function extractDisclaimers(text) {
  const matches = text.match(/(?:\*[^\n\r]{5,}|T&C[^\n\r]*|Terms[^\n\r]*|Conditions[^\n\r]*)/gi) || [];
  return matches.map(d => d.trim()).slice(0, 5);
}

function estimateDominantColor(text) {
  const hexMatch = text.match(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/);
  if (hexMatch) return hexMatch[0].toUpperCase();
  if (/orange/i.test(text)) return '#FF6600';
  if (/red/i.test(text)) return '#FF0000';
  if (/blue/i.test(text)) return '#0066CC';
  if (/green/i.test(text)) return '#00AA44';
  if (/purple/i.test(text)) return '#7764B8';
  if (/yellow/i.test(text)) return '#FFD700';
  return '#333333';
}

function detectLogoMention(text, hint) {
  if (!text) return false;
  if (hint && text.toLowerCase().includes(hint.toLowerCase())) return true;
  if (/logo|brand\s*mark|trademark|®|™/i.test(text)) return true;
  return false;
}

function extractProducts(text, hint) {
  const products = [];
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const productPatterns = [
    /(?:mobiles?|smartphones?|phones?)/i,
    /(?:laptops?|notebooks?|computers?)/i,
    /(?:tablets?|ipads?)/i,
    /(?:headphones?|earphones?|earbuds?|headsets?)/i,
    /(?:watches?|smartwatches?)/i,
    /(?:tvs?|televisions?)/i,
    /(?:cameras?|photography)/i,
    /(?:appliances?)/i,
    /(?:clothing|fashion|apparel|kurtas?|sarees?)/i,
    /(?:skincare|beauty|cosmetics)/i,
    /(?:furniture|beds?|sofas?)/i,
    /(?:groceries|fresh|food|gourmet)/i,
    /(?:electronics?)/i,
    /(?:iphone|samsung|apple|redmi|oneplus|mi\b|oppo|vivo|realme)/i,
  ];
  for (const line of lines) {
    if (productPatterns.some(p => p.test(line)) && line.length < 80) products.push(line);
  }
  if (products.length === 0 && hint) products.push(`${hint} Products`);
  return [...new Set(products)].slice(0, 5);
}

// ═══════════════════════════════════════════════════════════════════════════
// PRESET DEMO DATA (only used when no real file is provided)
// ═══════════════════════════════════════════════════════════════════════════
function buildPresetText(key, hint) {
  const brand = hint || 'TechNova Global';
  if (key === 'clean') {
    return `${brand}
Next-Generation Pro Workstation
Delivers up to 48 hours of enterprise battery life.
Special Q4 Launch Offer: 20% OFF with code NOVA20.
Starting at $299.
Official Support: contact@technova.io
Visit: https://technova.io
*Terms & conditions apply. See website for full specification.`;
  }
  return `${brand.includes('TechNova') ? 'TechNova Corp' : brand}
MEGA HOLIDAY BLOWOUT SALE!
Unbreakable Titanium TechNova Pro - 100% Guaranteed Zero Defects!
Lasts 7 days battery on a single charge!
CHEAPEST PRICE IN THE MARKET!
Get 50% OFF Everything - Instant Voucher Code: NOVA50!
Now only $149 (Was $299)!
Direct Sales Hotline: +1 (800) 999-FAKE
Inquiries: sales@technova-flashsale.com
Order today at: www.technova-pro-deals.biz
Gauranteed fast delivery!`;
}
