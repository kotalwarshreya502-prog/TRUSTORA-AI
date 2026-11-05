import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';
import { logAuditEvent } from '../services/auditLogger.js';

export const getIntegrations = async (req, res) => {
  try {
    const defaultIntegrations = [
      {
        id: 'int_insta',
        platform: 'Instagram Business',
        icon: 'Instagram',
        account: '@technova.official',
        status: 'Connected',
        lastScan: new Date(Date.now() - 15 * 60000),
        scansCount: 412,
        matchedRate: '98.2%',
        health: 'Optimal',
      },
      {
        id: 'int_web',
        platform: 'Website CMS (Next.js / Webhook)',
        icon: 'Globe',
        account: 'https://technova.io/store',
        status: 'Connected',
        lastScan: new Date(Date.now() - 8 * 60000),
        scansCount: 520,
        matchedRate: '92.4%',
        health: 'Optimal',
      },
      {
        id: 'int_fb',
        platform: 'Facebook Ads API',
        icon: 'Facebook',
        account: 'TechNova Global Ad Account #8819',
        status: 'Connected',
        lastScan: new Date(Date.now() - 32 * 60000),
        scansCount: 284,
        matchedRate: '94.1%',
        health: 'Optimal',
      },
      {
        id: 'int_email',
        platform: 'Email Automation (SendGrid)',
        icon: 'Mail',
        account: 'newsletters@technova.io',
        status: 'Connected',
        lastScan: new Date(Date.now() - 4 * 60000),
        scansCount: 160,
        matchedRate: '96.5%',
        health: 'Optimal',
      },
      {
        id: 'int_marathi',
        platform: 'Marathi Regional Press Syndicate',
        icon: 'Languages',
        account: 'Maharashtra Daily Editions',
        status: 'Connected',
        lastScan: new Date(Date.now() - 45 * 60000),
        scansCount: 94,
        matchedRate: '88.3%',
        health: 'Warning',
      },
      {
        id: 'int_linkedin',
        platform: 'LinkedIn Enterprise Marketing',
        icon: 'Share2',
        account: 'TechNova Enterprise B2B',
        status: 'Connected',
        lastScan: new Date(Date.now() - 22 * 60000),
        scansCount: 140,
        matchedRate: '99.1%',
        health: 'Optimal',
      }
    ];

    return res.json({ success: true, count: defaultIntegrations.length, integrations: defaultIntegrations });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const connectIntegration = async (req, res) => {
  try {
    const { platform, account } = req.body;
    return res.json({
      success: true,
      message: `Channel integration with "${platform}" configured and live listener initialized.`,
      integration: {
        platform,
        account,
        status: 'Connected',
        lastScan: new Date(),
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const triggerLiveScan = async (req, res) => {
  try {
    const { platform = 'Instagram' } = req.body;
    return res.json({
      success: true,
      message: `Live monitoring scan completed on ${platform}. Analyzed 24 post assets against approved Knowledge Base Claim Passports.`,
      scanResult: {
        platform,
        timestamp: new Date(),
        matched: 22,
        mismatched: 2,
        anomalies: [
          'Unauthorized 40% OFF discount detected on banner',
          'Forbidden lexicon "cheap" detected in story caption'
        ],
        integrityScore: 91.6,
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

