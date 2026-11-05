/**
 * TRUSTORA AI - Privacy & Masking Engine
 * Automatically detects and redacts confidential data (PII, API keys, internal credentials)
 * before any computational analysis or LLM API exposure.
 */

export const maskSensitiveData = (text) => {
  if (!text || typeof text !== 'string') {
    return { maskedText: text, maskedCount: 0, maskedTypes: [] };
  }

  let maskedText = text;
  let maskedCount = 0;
  const maskedTypes = new Set();

  // 1. API Keys and Tokens
  const apiKeyRegex = /(?:sk-[a-zA-Z0-9_-]{20,}|AIza[0-9A-Za-z-_]{35}|ghp_[a-zA-Z0-9]{36})/g;
  if (apiKeyRegex.test(maskedText)) {
    maskedTypes.add('API_KEY');
    maskedText = maskedText.replace(apiKeyRegex, (match) => {
      maskedCount++;
      return `[MASKED_API_KEY_${match.slice(0, 4)}...]`;
    });
  }

  // 2. Email Addresses
  const emailRegex = /([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
  if (emailRegex.test(maskedText)) {
    maskedTypes.add('EMAIL_PII');
    maskedText = maskedText.replace(emailRegex, (match, user, domain) => {
      maskedCount++;
      return `${user.slice(0, 2)}***@${domain}`;
    });
  }

  // 3. Phone Numbers
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  if (phoneRegex.test(maskedText)) {
    maskedTypes.add('PHONE_PII');
    maskedText = maskedText.replace(phoneRegex, (match) => {
      maskedCount++;
      return '[MASKED_PHONE_NUMBER]';
    });
  }

  // 4. Credit Card / Financial IDs
  const ccRegex = /\b(?:\d{4}[ -]?){3}\d{4}\b/g;
  if (ccRegex.test(maskedText)) {
    maskedTypes.add('FINANCIAL_PII');
    maskedText = maskedText.replace(ccRegex, () => {
      maskedCount++;
      return '[MASKED_FINANCIAL_CARD]';
    });
  }

  return {
    maskedText,
    maskedCount,
    maskedTypes: Array.from(maskedTypes),
  };
};

