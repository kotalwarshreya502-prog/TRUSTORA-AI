import { Organization } from '../models/Organization.js';
import { AIUsageLog } from '../models/AIUsageLog.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

export const getSettings = async (req, res) => {
  try {
    if (!isDbConnected()) {
      let org = store.data.organizations[0];
      if (!org) {
        org = {
          name: 'TechNova Global',
          slug: 'technova',
          brandColors: [
            { name: 'Primary Deep Navy', hex: '#0B132B', usage: 'Primary brand background' },
            { name: 'TechNova Indigo', hex: '#6366F1', usage: 'Interactive buttons' },
            { name: 'Precision Teal', hex: '#14B8A6', usage: 'Verified stamps' },
          ],
          maskingRules: [
            { name: 'PII: Email Addresses', pattern: 'email_regex', replacement: '[MASKED_EMAIL]', enabled: true },
            { name: 'PII: Phone Numbers', pattern: 'phone_regex', replacement: '[MASKED_PHONE]', enabled: true },
            { name: 'Security: API Keys & Tokens', pattern: 'api_key_regex', replacement: '[MASKED_KEY]', enabled: true },
          ],
          aiProviderConfig: {
            activeProvider: 'Local Heuristics',
            temperature: 0.1,
            modelName: 'TRUSTORA-MultiEngine-v3.2',
          }
        };
        store.data.organizations.push(org);
        store.save();
      }
      return res.json({ success: true, settings: org, aiUsageLogs: store.data.aiUsageLogs });
    }

    let org = await Organization.findOne();
    if (!org) {
      org = await Organization.create({
        name: 'TechNova Global',
        slug: 'technova',
        brandColors: [
          { name: 'Primary Deep Navy', hex: '#0B132B', usage: 'Primary brand background' },
          { name: 'TechNova Indigo', hex: '#6366F1', usage: 'Interactive buttons' },
          { name: 'Precision Teal', hex: '#14B8A6', usage: 'Verified stamps' },
        ],
        maskingRules: [
          { name: 'PII: Email Addresses', pattern: 'email_regex', replacement: '[MASKED_EMAIL]', enabled: true },
          { name: 'PII: Phone Numbers', pattern: 'phone_regex', replacement: '[MASKED_PHONE]', enabled: true },
          { name: 'Security: API Keys & Tokens', pattern: 'api_key_regex', replacement: '[MASKED_KEY]', enabled: true },
        ],
        aiProviderConfig: {
          activeProvider: 'Local Heuristics',
          temperature: 0.1,
          modelName: 'TRUSTORA-MultiEngine-v3.2',
        }
      });
    }

    const aiUsageLogs = await AIUsageLog.find().sort({ timestamp: -1 }).limit(20);

    return res.json({ success: true, settings: org, aiUsageLogs });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    if (!isDbConnected()) {
      let org = store.data.organizations[0];
      if (org) {
        if (req.body.name) org.name = req.body.name;
        if (req.body.maskingRules) org.maskingRules = req.body.maskingRules;
        if (req.body.aiProviderConfig) org.aiProviderConfig = req.body.aiProviderConfig;
        store.save();
      }
      return res.json({ success: true, settings: org });
    }

    let org = await Organization.findOne();
    if (org) {
      if (req.body.name) org.name = req.body.name;
      if (req.body.maskingRules) org.maskingRules = req.body.maskingRules;
      if (req.body.aiProviderConfig) org.aiProviderConfig = req.body.aiProviderConfig;
      await org.save();
    }
    return res.json({ success: true, settings: org });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
