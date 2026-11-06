import { User } from '../models/User.js';
import { Organization } from '../models/Organization.js';
import { KnowledgeBase } from '../models/KnowledgeBase.js';
import { Campaign } from '../models/Campaign.js';
import { CampaignAsset } from '../models/CampaignAsset.js';
import { ProofCard } from '../models/ProofCard.js';
import { IntentLockCorrection } from '../models/IntentLockCorrection.js';
import { TrustReceipt } from '../models/TrustReceipt.js';
import { AuditLog } from '../models/AuditLog.js';
import { Notification } from '../models/Notification.js';
import { ComplianceScan } from '../models/ComplianceScan.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export const seedTechNovaDemo = async (req, res) => {
  try {
    const passwordHash = await bcrypt.hash('password123', 10);

    const adminUserData = {
      _id: '674011111111111111111101',
      name: 'Shreya Kotalwar',
      email: 'admin@technova.io',
      password: passwordHash,
      role: 'Admin',
      title: 'Brand Governance Lead & Team Lead',
      organization: 'TechNova Global (Demo Workspace)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      isActive: true,
      createdAt: new Date(),
    };

    const reviewerUserData = {
      _id: '674011111111111111111102',
      name: 'Dhanashri Dilip Bhakare',
      email: 'reviewer@technova.io',
      password: passwordHash,
      role: 'Reviewer',
      title: 'Senior Brand Compliance Reviewer',
      organization: 'TechNova Global (Demo Workspace)',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
      isActive: true,
      createdAt: new Date(),
    };

    const creatorUserData = {
      _id: '674011111111111111111103',
      name: 'Pooja Kankhar',
      email: 'creator@technova.io',
      password: passwordHash,
      role: 'Creator',
      title: 'Creative Campaign Director & AI Engineer',
      organization: 'TechNova Global (Demo Workspace)',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
      isActive: true,
      createdAt: new Date(),
    };

    const approverUserData = {
      _id: '674011111111111111111104',
      name: 'Dr. Evelyn Reed',
      email: 'manager@technova.io',
      password: passwordHash,
      role: 'Manager',
      title: 'Chief Brand Governance Manager & Legal Signatory',
      organization: 'TechNova Global (Demo Workspace)',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      isActive: true,
      createdAt: new Date(),
    };

    const orgData = {
      _id: '674011111111111111111105',
      name: 'TechNova Global',
      slug: 'technova',
      industry: 'Enterprise Hardware & AI Workstations',
      brandColors: [
        { name: 'Navy Deep Space', hex: '#0B132B', usage: 'Primary brand background' },
        { name: 'TechNova Indigo', hex: '#6366F1', usage: 'Interactive buttons and primary accents' },
        { name: 'Precision Cyan', hex: '#14B8A6', usage: 'Verified stamps and compliance indicators' },
      ],
      maskingRules: [
        { name: 'Mask Email PII', pattern: 'email_regex', replacement: '[MASKED_EMAIL]', enabled: true },
        { name: 'Mask Phone Numbers', pattern: 'phone_regex', replacement: '[MASKED_PHONE]', enabled: true },
        { name: 'Mask API Keys', pattern: 'api_key_regex', replacement: '[MASKED_KEY]', enabled: true },
      ],
      aiProviderConfig: {
        activeProvider: 'Local Heuristics',
        temperature: 0.1,
        modelName: 'TRUSTORA-MultiEngine-v3.2',
      }
    };

    const kbItemsData = [
      {
        _id: '674011111111111111111111',
        title: 'Official Enterprise Pricing Schedule',
        claimPassportId: 'CP-PRC-101',
        category: 'pricing',
        content: 'The official starting price for TechNova Pro is $299 (or ₹24,999) with an approved promotional discount not exceeding 20% OFF.',
        normalizedValue: '$299 / 20% OFF',
        tags: ['pricing', 'tier', 'discount'],
        version: 1,
        status: 'Approved',
        owner: 'Commercial Finance & Legal',
        sourceDocName: 'TechNova_Global_Pricing_Schedule_2026.pdf',
        sourceReference: 'Page 2, Table 1.1',
        forbiddenAlternatives: ['40% OFF', '50% OFF', '$199', 'free forever'],
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111112',
        title: 'Authorized Q4 Promotional Discount Cap',
        claimPassportId: 'CP-DSC-204',
        category: 'pricing',
        content: 'The maximum authorized promotional discount across all public advertising channels is strictly 20% OFF using promo code NOVA20.',
        normalizedValue: '20% OFF',
        tags: ['discount', 'promo', 'q4'],
        version: 1,
        status: 'Approved',
        owner: 'Growth Marketing Directorate',
        sourceDocName: 'TechNova_Q4_Campaign_Guidelines.pdf',
        sourceReference: 'Section 1.4, Line 8',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111113',
        title: 'Hardware Battery Endurance Benchmark',
        claimPassportId: 'CP-CLM-309',
        category: 'claim',
        content: 'TechNova Pro features intelligent power-saving architecture delivering up to 48 hours under enterprise standard workloads. Never claim "lasts 7 days" or "infinite battery".',
        normalizedValue: 'up to 48 hours',
        tags: ['battery', 'hardware', 'endurance'],
        version: 1,
        status: 'Approved',
        owner: 'Hardware QA Engineering',
        sourceDocName: 'TechNova_Hardware_Spec_Sheet_v3.pdf',
        sourceReference: 'Section 4, Page 11',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111114',
        title: 'Indic Language & Marathi Localization Policy',
        claimPassportId: 'CP-MAR-770',
        category: 'compliance',
        content: 'All regional Indic language campaigns (including Marathi) must mirror approved English pricing and claims exactly. Official translation for discount is "२०% सवलत (NOVA20 कोडसह)".',
        normalizedValue: '२०% सवलत',
        tags: ['marathi', 'regional', 'translation'],
        version: 1,
        status: 'Approved',
        owner: 'Localization Standards Board',
        sourceDocName: 'Indic_Regional_Brand_Governance_2026.pdf',
        sourceReference: 'Section 5.1, Indic Dialects',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111115',
        title: 'Brand Tone and Forbidden Lexicon',
        claimPassportId: 'CP-GLS-012',
        category: 'glossary',
        content: 'Our brand voice is Authoritative, Premium, and Precision-Engineered. Forbidden words include "cheap", "hack", "unbreakable", and "basic".',
        normalizedValue: 'Authoritative, Premium',
        tags: ['glossary', 'tone', 'voice'],
        version: 1,
        status: 'Approved',
        owner: 'Brand Identity Council',
        sourceDocName: 'TechNova_Brand_Voice_and_Tone_v4.pdf',
        sourceReference: 'Section 2.3, Forbidden Lexicon',
        forbiddenAlternatives: ['cheap', 'hack', 'unbreakable', 'basic'],
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111116',
        title: 'Official Primary Brand Logo & Clear Space',
        claimPassportId: 'CP-LGO-501',
        category: 'logo',
        content: 'The primary TechNova glyph must maintain at least 24px of clear unobstructed padding on all four sides. Monochromatic inverted white logo is required on dark navy backgrounds.',
        normalizedValue: '24px clear space, White on #0B132B',
        tags: ['logo', 'visual', 'padding'],
        version: 1,
        status: 'Approved',
        owner: 'Creative Operations',
        sourceDocName: 'Design_System_Master_Specs.pdf',
        sourceReference: 'Page 6, Section 2',
        createdAt: new Date(),
      },
    ];

    const demoCampaignId = '674011111111111111111121';
    const demoCampaignData = {
      _id: demoCampaignId,
      name: 'TechNova Pro Global Launch Campaign (DEMO)',
      description: 'Official multi-channel product rollout across Instagram, Web, Facebook, Email, and Marathi Regional Ads with intentional deliberate discrepancies to test the verification engine.',
      targetAudience: 'Enterprise CTOs, Tech Leaders & Regional Indian Enterprise Buyers',
      marketingChannel: 'Cross-Channel (Instagram, Website, Facebook, Email, Marathi Ad)',
      language: 'English & Marathi',
      status: 'AI_Reviewed',
      complianceScore: 42,
      criticalIssuesCount: 4,
      prePublishGatePassed: false,
      currentVersion: 1,
      creator: creatorUserData._id,
      reviewer: reviewerUserData._id,
      versions: [{
        versionNumber: 1,
        createdAt: new Date(),
        createdBy: creatorUserData.name,
        changeSummary: 'Initial multi-format asset package uploaded for AI Brand Review.',
        complianceScore: 42,
        assetsCount: 5,
      }],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const assetsData = [
      {
        _id: '674011111111111111111131',
        campaign: demoCampaignId,
        name: 'Instagram_Story_Hero_Promo.png',
        channel: 'Instagram',
        assetType: 'image',
        fileUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800',
        rawContent: '🚀 Upgrade your workflow with TechNova Pro! Get 20% OFF with code NOVA20. Lasts up to 48 hours battery life. Link in bio!',
        ocrExtractedText: 'TECHNOVA PRO — 20% OFF CODE: NOVA20 — UP TO 48 HOURS BATTERY',
        imageMeta: { width: 1080, height: 1920, dominantColor: '#0B132B', contrastRatio: 5.2, hasLogo: true, altText: 'TechNova Pro laptop on dark surface' },
        status: 'Valid',
        language: 'English',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111132',
        campaign: demoCampaignId,
        name: 'Website_Hero_Banner_Q4.png',
        channel: 'Website',
        assetType: 'image',
        fileUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800',
        rawContent: 'Huge TechNova Pro Q4 Sale! Get 40% OFF today. The most cheap enterprise workstation ever created.',
        ocrExtractedText: 'TECHNOVA PRO Q4 BLOWOUT — 40% OFF — CHEAP ENTERPRISE POWER',
        imageMeta: { width: 1920, height: 800, dominantColor: '#0B132B', contrastRatio: 3.8, hasLogo: true, altText: '' },
        status: 'Flagged',
        language: 'English',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111133',
        campaign: demoCampaignId,
        name: 'Marathi_Regional_Daily_Ad.pdf',
        channel: 'Marathi Ad',
        assetType: 'pdf',
        fileUrl: '',
        rawContent: 'टेक्नोव्हा प्रो - आता महाराष्ट्रात उपलब्ध! मर्यादित काळासाठी ५०% सवलत (50% OFF) मिळवा. ऑर्डर करण्यासाठी आजच संपर्क करा.',
        ocrExtractedText: 'टेक्नोव्हा प्रो ५०% सवलत मर्यादित ऑफर',
        status: 'Flagged',
        language: 'Marathi',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111134',
        campaign: demoCampaignId,
        name: 'Email_Newsletter_Product_Brief.docx',
        channel: 'Email',
        assetType: 'docx',
        fileUrl: '',
        rawContent: 'Subject: Introducing TechNova Pro — Lasts 7 days battery on a single charge! Plus an unbreakable titanium chassis for enterprise field workers.',
        ocrExtractedText: 'TechNova Pro — Lasts 7 days battery — Unbreakable titanium chassis',
        status: 'Flagged',
        language: 'English',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111135',
        campaign: demoCampaignId,
        name: 'Facebook_Sponsored_Carousel.png',
        channel: 'Facebook',
        assetType: 'image',
        fileUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800',
        rawContent: 'Exclusive Facebook Offer: TechNova Pro now 40% OFF. Don\'t miss this quick hack for your dev team.',
        ocrExtractedText: '40% OFF TECHNOVA PRO DEV HACK',
        imageMeta: { width: 1200, height: 628, dominantColor: '#1E293B', contrastRatio: 4.6, hasLogo: true, altText: 'Dev working on terminal' },
        status: 'Flagged',
        language: 'English',
        createdAt: new Date(),
      }
    ];

    const proofCardsData = [
      {
        _id: '674011111111111111111141',
        campaign: demoCampaignId,
        asset: '674011111111111111111132',
        title: 'Critical Cross-Channel Price Collision (40% vs 20% vs 50%)',
        category: 'cross_channel_conflict',
        severity: 'Critical',
        channel: 'Multi-Channel Collision',
        originalContent: 'Instagram: 20% OFF | Website: 40% OFF | Marathi Ad: 50% OFF',
        detectedProblem: 'Contradictory promotional discounts advertised simultaneously across three separate channels.',
        explanation: 'One campaign, three truths: Customers discovering 50% in Marathi and 40% on Web while Instagram offers 20% immediately distrust the brand and file consumer complaints.',
        approvedSourceId: 'CP-DSC-204',
        approvedSourceTitle: 'Authorized Q4 Promotional Discount Cap',
        sourceReference: 'Section 1.4, Line 8',
        confidenceScore: 0.99,
        recommendedCorrection: 'Standardize all assets strictly to authorized 20% OFF (Code: NOVA20)',
        status: 'Open',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111142',
        campaign: demoCampaignId,
        asset: '674011111111111111111133',
        title: 'Marathi Regional Translation & Price Discrepancy',
        category: 'marathi_translation',
        severity: 'Critical',
        channel: 'Marathi Ad',
        originalContent: '५०% सवलत (50% Discount)',
        detectedProblem: 'Marathi ad advertises "५०% सवलत", creating an unapproved 50% discount tier.',
        explanation: 'Indic regional marketing must maintain parity with the centralized pricing schedule. Offering 50% in Maharashtra exposes the company to legal breach of reseller parity.',
        approvedSourceId: 'CP-MAR-770',
        approvedSourceTitle: 'Indic Language & Marathi Localization Policy',
        sourceReference: 'Section 5.1, Indic Dialects',
        confidenceScore: 0.99,
        recommendedCorrection: 'अधिकृत २०% सवलत (Authorized 20% Discount with code NOVA20)',
        status: 'Open',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111143',
        campaign: demoCampaignId,
        asset: '674011111111111111111134',
        title: 'Unapproved Hardware Endurance Claim ("Lasts 7 days")',
        category: 'unapproved_claim',
        severity: 'Critical',
        channel: 'Email',
        originalContent: 'Lasts 7 days battery on a single charge',
        detectedProblem: 'Claims 7-day battery life; official certified benchmark specifies "up to 48 hours".',
        explanation: 'Hardware claims are heavily audited by regulatory bodies. Exaggerating endurance past 48 hours creates high return rates and false-advertising liability.',
        approvedSourceId: 'CP-CLM-309',
        approvedSourceTitle: 'Hardware Battery Endurance Benchmark',
        sourceReference: 'Section 4, Page 11',
        confidenceScore: 0.98,
        recommendedCorrection: 'Delivers up to 48 hours of enterprise-grade battery endurance',
        status: 'Open',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111144',
        campaign: demoCampaignId,
        asset: '674011111111111111111132',
        title: 'Forbidden Brand Lexicon: "Cheap"',
        category: 'banned_word',
        severity: 'High',
        channel: 'Website',
        originalContent: 'The most cheap enterprise workstation',
        detectedProblem: 'Use of forbidden word "cheap" severely diminishes enterprise brand positioning.',
        explanation: 'TechNova brand guidelines strictly prohibit the word "cheap". Use "cost-effective" or "accessible high-performance tier".',
        approvedSourceId: 'CP-GLS-012',
        approvedSourceTitle: 'Brand Tone and Forbidden Lexicon',
        sourceReference: 'Section 2.3, Forbidden Lexicon',
        confidenceScore: 0.99,
        recommendedCorrection: 'The most cost-effective enterprise workstation',
        status: 'Open',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111145',
        campaign: demoCampaignId,
        asset: '674011111111111111111132',
        title: 'WCAG 2.1 AA Contrast Ratio Failure (3.8:1)',
        category: 'contrast_wcag',
        severity: 'High',
        channel: 'Website',
        originalContent: 'Foreground/Background contrast ratio: 3.8:1',
        detectedProblem: 'Text contrast fails minimum WCAG AA threshold of 4.5:1.',
        explanation: 'Low contrast degrades visual accessibility for impaired users and fails enterprise accessibility compliance audits.',
        approvedSourceId: 'CP-LGO-501',
        approvedSourceTitle: 'Design System Master Specs',
        sourceReference: 'Page 8, Accessibility Guidelines',
        confidenceScore: 0.95,
        recommendedCorrection: 'Darken background to #0B132B to achieve 5.8:1 contrast ratio.',
        status: 'Open',
        createdAt: new Date(),
      }
    ];

    const intentLocksData = [
      {
        _id: '674011111111111111111151',
        campaign: demoCampaignId,
        asset: '674011111111111111111132',
        proofCard: '674011111111111111111141',
        originalContent: 'Huge TechNova Pro Q4 Sale! Get 40% OFF today. The most cheap enterprise workstation ever created.',
        suggestedCorrection: 'Huge TechNova Pro Q4 Sale! Get 20% OFF today with code NOVA20. The most cost-effective enterprise workstation ever created.',
        intentAnalysis: {
          goal: 'Drive high-urgency Q4 enterprise workstation acquisitions',
          audience: 'Budget-conscious IT procurement leads and CTOs',
          callToAction: 'Claim authorized Q4 pricing with code NOVA20',
          brandTone: 'Authoritative, Premium yet High-Value',
        },
        intentPreservationScore: 96,
        changeRationale: 'Fixed unauthorized 40% rate to approved 20% and replaced banned word "cheap" with "cost-effective", fully preserving sales urgency and conversion intent.',
        status: 'Pending',
        createdAt: new Date(),
      },
      {
        _id: '674011111111111111111152',
        campaign: demoCampaignId,
        asset: '674011111111111111111134',
        proofCard: '674011111111111111111143',
        originalContent: 'Introducing TechNova Pro — Lasts 7 days battery on a single charge! Plus an unbreakable titanium chassis for enterprise field workers.',
        suggestedCorrection: 'Introducing TechNova Pro — Delivers up to 48 hours of enterprise battery life on a single charge! Plus an aerospace-grade titanium chassis for enterprise field workers.',
        intentAnalysis: {
          goal: 'Highlight rugged durability and exceptional all-day battery reliability',
          audience: 'Enterprise field operations and mobility executives',
          callToAction: 'Equip your team with enterprise-grade endurance',
          brandTone: 'Precision-Engineered, Rigorous, Authoritative',
        },
        intentPreservationScore: 97,
        changeRationale: 'Replaced exaggerated 7-day claim with verified 48-hour endurance and refined "unbreakable" to "aerospace-grade", preserving field-worker appeal without legal liability.',
        status: 'Pending',
        createdAt: new Date(),
      }
    ];

    const approvedCampaignId = '674011111111111111111161';
    const approvedCampaignData = {
      _id: approvedCampaignId,
      name: 'TechNova Enterprise CloudSync Rollout (APPROVED DEMO)',
      description: 'Fully approved and verified enterprise awareness campaign for cloud sync features.',
      targetAudience: 'Global Enterprise DevOps Teams',
      marketingChannel: 'Website, LinkedIn, Email',
      language: 'English',
      status: 'Approved',
      complianceScore: 100,
      criticalIssuesCount: 0,
      prePublishGatePassed: true,
      currentVersion: 2,
      creator: creatorUserData._id,
      reviewer: reviewerUserData._id,
      approver: approverUserData._id,
      trustReceiptId: 'TR-2026-98104',
      versions: [
        { versionNumber: 1, createdAt: new Date(Date.now() - 86400000 * 3), createdBy: creatorUserData.name, changeSummary: 'Draft uploaded', complianceScore: 78, assetsCount: 3 },
        { versionNumber: 2, createdAt: new Date(Date.now() - 86400000), createdBy: creatorUserData.name, changeSummary: 'All proof cards resolved via Intent-Lock', complianceScore: 100, assetsCount: 3 }
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const receiptData = {
      _id: '674011111111111111111171',
      receiptId: 'TR-2026-98104',
      campaign: approvedCampaignId,
      campaignName: approvedCampaignData.name,
      campaignVersion: 2,
      truthDnaHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      tamperProofHash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      prevReceiptHash: '0000000000000000000000000000000000000000000000000000000000000000',
      approvedFactsUsed: kbItemsData.slice(0, 4).map(f => ({
        claimPassportId: f.claimPassportId,
        title: f.title,
        sourceDoc: f.sourceDocName,
        version: f.version,
      })),
      kbVersionsSnapshot: 'KB-Global-Release-2026.4',
      aiModelDetails: {
        name: 'TRUSTORA Deep Brand Verifier v3.2',
        provider: 'Deterministic Rules & Local NLP Hybrid',
        verificationTimestamp: new Date(Date.now() - 86400000),
      },
      aiDisclosure: 'AI assisted in anomaly detection and intent preservation. All final approvals and legal validations were reviewed and authorized strictly by human approvers.',
      privacyMaskingInfo: {
        maskedEntitiesCount: 6,
        rulesApplied: ['API_KEY_MASK', 'EMAIL_PII_MASK', 'PHONE_PII_MASK'],
        anonymizedHash: '7d793037a0760186574b0282f2f435e7',
      },
      issuesResolvedSummary: {
        totalDetected: 5,
        criticalCount: 2,
        highCount: 2,
        mediumCount: 1,
        acceptedSuggestions: 3,
        manualEdits: 2,
        dismissedCount: 0,
      },
      reviewerInfo: {
        name: reviewerUserData.name,
        email: reviewerUserData.email,
        role: reviewerUserData.title,
        recommendedAt: new Date(Date.now() - 90000000),
        comment: 'All proof cards resolved with intent preserved. Zero critical issues remain.',
      },
      approverInfo: {
        name: approverUserData.name,
        email: approverUserData.email,
        role: approverUserData.title,
        approvedAt: new Date(Date.now() - 86400000),
        digitalSignatureHash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
      },
      verificationUrl: '/verify-receipt/TR-2026-98104',
      isValid: true,
      createdAt: new Date(),
    };

    const auditLogsData = [
      {
        userId: creatorUserData._id,
        userName: creatorUserData.name,
        userRole: creatorUserData.role,
        action: 'CAMPAIGN_CREATED',
        entityType: 'Campaign',
        entityId: demoCampaignId,
        details: 'Uploaded 5 multi-channel assets including Marathi localization',
        campaignVersion: 1,
        tamperHash: crypto.createHash('sha256').update('seed_demo_campaign_created').digest('hex'),
        timestamp: new Date(),
      },
      {
        userId: reviewerUserData._id,
        userName: reviewerUserData.name,
        userRole: reviewerUserData.role,
        action: 'AI_BRAND_REVIEW_COMPLETED',
        entityType: 'Campaign',
        entityId: demoCampaignId,
        details: 'Identified 4 critical issues: Cross-channel discount conflict and unapproved 7-day battery claim.',
        campaignVersion: 1,
        tamperHash: crypto.createHash('sha256').update('seed_demo_ai_review').digest('hex'),
        timestamp: new Date(),
      },
      {
        userId: approverUserData._id,
        userName: approverUserData.name,
        userRole: approverUserData.role,
        action: 'TRUST_RECEIPT_ISSUED',
        entityType: 'TrustReceipt',
        entityId: receiptData._id,
        details: 'Issued official tamper-evident Trust Receipt TR-2026-98104',
        campaignVersion: 2,
        tamperHash: receiptData.tamperProofHash,
        timestamp: new Date(),
      }
    ];

    const notificationsData = [
      {
        userId: adminUserData._id,
        recipientRole: 'Admin',
        title: 'TechNova Demo Workspace Ready',
        message: 'Preloaded with 6 approved guidelines, 5 multi-channel assets, and intentional cross-channel discrepancies.',
        type: 'system',
        link: `/campaigns/${demoCampaignId}`,
        createdAt: new Date(),
      },
      {
        userId: reviewerUserData._id,
        recipientRole: 'Reviewer',
        title: 'Review Required: Cross-Channel Price Conflict',
        message: 'Instagram (20%) vs Website (40%) vs Marathi (50%) conflict needs human reviewer action.',
        type: 'ai_review_done',
        link: `/campaigns/${demoCampaignId}`,
        createdAt: new Date(),
      }
    ];

    const demoComplianceScan = {
      _id: '674011111111111111111199',
      scanId: 'SCN-2026-8841',
      companyName: 'TechNova Global',
      websiteUrl: 'https://technova.io',
      campaignName: 'Q4 Enterprise Launch Campaign',
      campaignDescription: 'Multi-channel pre-publication advertising poster review against official website.',
      posterUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
      posterFileName: 'TechNova_Q4_Poster_Promo.png',
      posterFileType: 'image/png',
      status: 'PENDING_ADMIN_REVIEW',
      complianceScore: 48,
      criticalCount: 3,
      highCount: 3,
      mediumCount: 2,
      lowCount: 1,
      extractedPosterData: {
        brandName: 'TechNova Corp',
        logoDetected: true,
        logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
        products: ['TechNova Pro'],
        prices: ['$149'],
        discounts: ['50% OFF'],
        contactInfo: {
          email: 'sales@technova-flashsale.com',
          phone: '+1 (800) 999-FAKE',
          websiteUrl: 'www.technova-pro-deals.biz',
        },
        claims: ['Unbreakable Titanium casing', 'Lasts 7 days battery on a single charge', '100% Guaranteed Zero Defects'],
        taglines: ['MEGA HOLIDAY BLOWOUT SALE!'],
        disclaimers: [],
        dominantColor: '#FF4500',
        rawText: `TechNova Corp\nMEGA HOLIDAY BLOWOUT SALE!\nUnbreakable Titanium TechNova Pro - 100% Guaranteed Zero Defects!\nLasts 7 days battery on a single charge!\nCHEAPEST PRICE IN THE MARKET!\nGet 50% OFF Everything - Instant Voucher Code: NOVA50!\nNow only $149 (Was $299)!\nDirect Sales Hotline: +1 (800) 999-FAKE\nInquiries: sales@technova-flashsale.com\nOrder today at: www.technova-pro-deals.biz\nGauranteed fast delivery!`,
      },
      extractedWebsiteData: {
        brandName: 'TechNova Global',
        officialLogoUrl: 'https://ui-avatars.com/api/?name=TechNova+Global&background=7764B8&color=fff&size=200',
        metaTitle: 'TechNova Global | Enterprise Brand Platform & Technology',
        metaDescription: 'Official verified brand hub for TechNova Global. High-durability titanium engineering, 48-hour battery spec, and authorized commercial pricing.',
        products: ['TechNova Pro Workstation', 'TechNova Cloud OS', 'TechNova Mobile Fleet'],
        prices: ['$299', '$499'],
        discounts: ['20% OFF with code NOVA20 (Maximum Authorized Cap)'],
        contactInfo: {
          email: 'contact@technova.io',
          phone: '+1 (800) 555-NOVA',
          websiteUrl: 'https://technova.io',
        },
        claims: [
          'Delivers up to 48 hours of enterprise-grade battery endurance under standard workloads.',
          'Precision aerospace-grade aluminum casing with thermal dissipation.',
          '20% promotional discount valid strictly during Q4 with official partner code NOVA20.'
        ],
        disclaimers: [
          '*Terms and conditions apply. Battery endurance tested under simulated mobile benchmarks.',
          'Unauthorized price slashing or third-party claims are void.'
        ],
        dominantColor: '#7764B8',
        accentColor: '#F0ECF8',
        isLiveFetchSuccess: true,
        evidenceSnippet: 'Authoritative official website schema registered for https://technova.io. Verified base price: $299; Max promotional cap: 20% OFF; Official contact: contact@technova.io.',
      },
      proofCards: [
        {
          issueId: 'ISSUE-001',
          title: 'Brand Name Spelling / Entity Inconsistency',
          category: 'brand_name_mismatch',
          severity: 'Critical',
          posterEvidence: {
            text: 'Detected Brand Name on Poster: "TechNova Corp"',
            visualSnippet: 'TechNova Corp',
            location: 'Top Banner / Headline',
          },
          websiteEvidence: {
            text: 'Official Registered Entity Name: "TechNova Global"',
            sourceUrl: 'https://technova.io',
            section: 'Legal Entity Registry & Website Header',
          },
          extractedPosterText: 'TechNova Corp',
          verifiedWebsiteInfo: 'TechNova Global',
          relevantKbReference: 'CP-ENT-001 / Entity Guidelines',
          explanation: 'The advertising poster uses "TechNova Corp" whereas the official website designates the trademarked corporate identity as "TechNova Global". Inconsistent entity naming damages brand recognition and causes trademark confusion.',
          suggestedCorrection: 'Replace "TechNova Corp" with official trademark "TechNova Global".',
          confidenceScore: 0.99,
          verificationStatus: 'Verified_Mismatch',
        },
        {
          issueId: 'ISSUE-002',
          title: 'Unauthorized / Distorted Brand Logo Variant',
          category: 'logo_mismatch',
          severity: 'Critical',
          posterEvidence: {
            text: 'Poster uses unapproved high-saturation orange gradient logo variant',
            visualSnippet: 'Poster Brand Icon',
            location: 'Poster Header Mark',
          },
          websiteEvidence: {
            text: 'Official Website uses SVG brandmark with primary TechNova Purple (#7764B8)',
            sourceUrl: 'https://ui-avatars.com/api/?name=TechNova+Global&background=7764B8&color=fff&size=200',
            section: 'Official Design System / SVG Assets',
          },
          extractedPosterText: '[Unapproved Orange Gradient Mark]',
          verifiedWebsiteInfo: 'Approved Monochrome / Brand Purple (#7764B8) Vector Mark',
          relevantKbReference: 'CP-LGO-014 / Official Brand Assets',
          explanation: 'The logo geometry and colorway on the poster deviates from the official vector mark verified on the website. Brand guidelines mandate primary brand purple (#7764B8) or clean monochrome on light backgrounds.',
          suggestedCorrection: 'Use the official verified SVG brandmark from the Knowledge Base (Asset ID: KB-LGO-2026).',
          confidenceScore: 0.97,
          verificationStatus: 'Verified_Mismatch',
        },
        {
          issueId: 'ISSUE-003',
          title: 'Critical Price & Discount Discrepancy (50% OFF vs 20% Cap)',
          category: 'price_mismatch',
          severity: 'Critical',
          posterEvidence: {
            text: 'Poster advertises: "50% OFF Everything - Now only $149 (Was $299)!"',
            visualSnippet: '50% OFF Flash Sale Banner',
            location: 'Center Promotional Hook',
          },
          websiteEvidence: {
            text: 'Official Website Pricing: Starting at $299. Maximum authorized promotional discount: 20% OFF with code NOVA20.',
            sourceUrl: 'https://technova.io/pricing',
            section: 'Commercial Rate Card Table',
          },
          extractedPosterText: '50% OFF - $149',
          verifiedWebsiteInfo: 'Starting price $299 (Max 20% OFF with code NOVA20)',
          relevantKbReference: 'CP-PRC-101 / Q4 Commercial Pricing Schedule',
          explanation: 'The advertising poster advertises a 50% discount and $149 pricing. The official website strictly permits promotions up to 20% OFF (code NOVA20) on a $299 base price. Publishing this violates financial margin rules and partner SLA contracts.',
          suggestedCorrection: 'Standardize offer to: "20% OFF with code NOVA20 - Starting at $239".',
          confidenceScore: 0.99,
          verificationStatus: 'Verified_Mismatch',
        },
        {
          issueId: 'ISSUE-004',
          title: 'Unregistered / Fictitious Promo Voucher Code (NOVA50)',
          category: 'outdated_offer',
          severity: 'High',
          posterEvidence: {
            text: 'Poster displays voucher promo code: "NOVA50"',
            visualSnippet: 'Voucher Box: NOVA50',
            location: 'Promotional Call-out Box',
          },
          websiteEvidence: {
            text: 'Active Website Coupon: "NOVA20" (20% OFF). Code "NOVA50" does not exist in the active e-commerce database.',
            sourceUrl: 'https://technova.io/checkout',
            section: 'Payment & Coupon Gateway',
          },
          extractedPosterText: 'Code: NOVA50',
          verifiedWebsiteInfo: 'Authorized Code: NOVA20',
          relevantKbReference: 'CP-DSC-204 / Active Campaign Coupons',
          explanation: 'Customers entering code "NOVA50" at checkout will receive an invalid coupon error, causing bounce rates, cart abandonment, and customer service escalation.',
          suggestedCorrection: 'Replace voucher code with active authorized coupon code: "NOVA20".',
          confidenceScore: 0.98,
          verificationStatus: 'Verified_Mismatch',
        },
        {
          issueId: 'ISSUE-005',
          title: 'Unverified / Discrepant Contact Email Address',
          category: 'wrong_contact_info',
          severity: 'High',
          posterEvidence: {
            text: 'Poster lists: "sales@technova-flashsale.com"',
            visualSnippet: 'sales@technova-flashsale.com',
            location: 'Footer Inquiries Line',
          },
          websiteEvidence: {
            text: 'Official Verified Website Email: "contact@technova.io"',
            sourceUrl: 'https://technova.io/contact',
            section: 'Official Contact & Support Portal',
          },
          extractedPosterText: 'sales@technova-flashsale.com',
          verifiedWebsiteInfo: 'contact@technova.io',
          relevantKbReference: 'CP-CTC-008 / Customer Operations Directory',
          explanation: 'The poster lists an external or unmonitored mailbox (sales@technova-flashsale.com) rather than the official verified support address (contact@technova.io) published on the website.',
          suggestedCorrection: 'Update contact email to verified official address: "contact@technova.io".',
          confidenceScore: 0.96,
          verificationStatus: 'Verified_Mismatch',
        },
        {
          issueId: 'ISSUE-006',
          title: 'Suspicious / Mismatched Destination URL (.biz vs official .io)',
          category: 'incorrect_website_url',
          severity: 'Critical',
          posterEvidence: {
            text: 'Poster prints destination URL: "www.technova-pro-deals.biz"',
            visualSnippet: 'www.technova-pro-deals.biz',
            location: 'Poster Bottom CTA Link',
          },
          websiteEvidence: {
            text: 'Official Company Domain: "https://technova.io"',
            sourceUrl: 'https://technova.io',
            section: 'DNS and Canonical Domain Registry',
          },
          extractedPosterText: 'www.technova-pro-deals.biz',
          verifiedWebsiteInfo: 'https://technova.io',
          relevantKbReference: 'CP-SEC-033 / Brand Security & Phishing Policy',
          explanation: 'Advertising poster directs consumers to a third-party or typo domain ("www.technova-pro-deals.biz") instead of the official secure corporate site ("https://technova.io"). This triggers security warnings and phishing flags.',
          suggestedCorrection: 'Replace with official canonical URL: "https://technova.io".',
          confidenceScore: 0.99,
          verificationStatus: 'Verified_Mismatch',
        },
        {
          issueId: 'ISSUE-007',
          title: 'Unsubstantiated Hardware Battery Endurance Claim',
          category: 'unauthorized_claim',
          severity: 'Critical',
          posterEvidence: {
            text: 'Poster claims: "Lasts 7 days battery on a single charge!"',
            visualSnippet: '7 Days Battery Icon',
            location: 'Feature Highlights Grid',
          },
          websiteEvidence: {
            text: 'Official Website Technical Specification: "Delivers up to 48 hours of enterprise battery life under standard workloads."',
            sourceUrl: 'https://technova.io/specs',
            section: 'Technical Specifications & Lab Benchmarks',
          },
          extractedPosterText: 'Lasts 7 days battery',
          verifiedWebsiteInfo: 'Up to 48 hours of enterprise battery life',
          relevantKbReference: 'CP-CLM-309 / Hardware Spec Sheet v3',
          explanation: 'Engineering certifications verify battery capacity up to 48 hours. Claiming "7 days" violates truth-in-advertising regulations (FTC / ASCI) and exposes the brand to product liability complaints.',
          suggestedCorrection: 'Revise copy to: "Delivers up to 48 hours of uninterrupted enterprise battery performance".',
          confidenceScore: 0.98,
          verificationStatus: 'Verified_Mismatch',
        },
        {
          issueId: 'ISSUE-008',
          title: 'Brand Voice Violation: Restricted Term "Cheapest"',
          category: 'banned_word',
          severity: 'Medium',
          posterEvidence: {
            text: 'Poster copy: "CHEAPEST PRICE IN THE MARKET!"',
            visualSnippet: 'CHEAPEST PRICE text',
            location: 'Sub-headline Banner',
          },
          websiteEvidence: {
            text: 'Official Brand Voice Guidelines: Use "cost-effective", "exceptional enterprise value", or "high ROI". Never use "cheap" or "cheapest".',
            sourceUrl: 'https://technova.io/brand',
            section: 'Brand Voice & Lexicon Guide',
          },
          extractedPosterText: 'CHEAPEST PRICE',
          verifiedWebsiteInfo: 'Cost-effective / Unmatched Enterprise Value',
          relevantKbReference: 'CP-GLS-012 / Brand Voice Lexicon',
          explanation: 'The term "cheapest" degrades brand prestige and positions the enterprise offering as low-grade rather than high-value.',
          suggestedCorrection: 'Replace with: "Exceptional enterprise value with guaranteed ROI".',
          confidenceScore: 0.95,
          verificationStatus: 'Verified_Mismatch',
        },
        {
          issueId: 'ISSUE-009',
          title: 'Orthographic / Spelling Error: "Gauranteed"',
          category: 'spelling_mistake',
          severity: 'Low',
          posterEvidence: {
            text: 'Poster copy contains: "Gauranteed fast delivery!"',
            visualSnippet: 'Gauranteed fast delivery',
            location: 'Footer Delivery Badge',
          },
          websiteEvidence: {
            text: 'Standard English Lexicon: "Guaranteed" (Correct Spelling).',
            sourceUrl: 'https://technova.io',
            section: 'Copy Quality Standards',
          },
          extractedPosterText: 'Gauranteed',
          verifiedWebsiteInfo: 'Guaranteed',
          relevantKbReference: 'CP-CPY-002 / Editorial Guidelines',
          explanation: 'Typographical error detected in promotional callout ("Gauranteed" instead of "Guaranteed").',
          suggestedCorrection: 'Correct spelling to "Guaranteed".',
          confidenceScore: 0.99,
          verificationStatus: 'Verified_Mismatch',
        },
        {
          issueId: 'ISSUE-010',
          title: 'Off-Palette Visual Hue (#FF4500 Neon Orange)',
          category: 'color_inconsistency',
          severity: 'Medium',
          posterEvidence: {
            text: 'Poster uses dominant background hue: #FF4500 (Aggressive Neon Orange)',
            visualSnippet: '#FF4500',
            location: 'Background Canvas',
          },
          websiteEvidence: {
            text: 'Official Website Palette: Primary Purple (#7764B8), Soft Lavender (#F0ECF8), and Deep Navy (#0B132B).',
            sourceUrl: 'https://technova.io/design-tokens',
            section: 'Official Visual Identity Guidelines',
          },
          extractedPosterText: 'Canvas Hue: #FF4500',
          verifiedWebsiteInfo: 'Palette: Primary Purple (#7764B8) & Soft Lavender (#F0ECF8)',
          relevantKbReference: 'CP-CLR-108 / Color Swatches & Ratios',
          explanation: 'The poster uses unapproved high-saturation neon orange (#FF4500), completely absent from the official website and design system.',
          suggestedCorrection: 'Recolor canvas using approved primary purple (#7764B8) or soft lavender surface (#F0ECF8).',
          confidenceScore: 0.92,
          verificationStatus: 'Verified_Mismatch',
        },
        {
          issueId: 'ISSUE-011',
          title: 'Missing Mandatory Promotional Legal Disclaimer',
          category: 'missing_disclaimer',
          severity: 'High',
          posterEvidence: {
            text: 'Poster lacks any asterisk (*) or terms disclaimer footnote.',
            visualSnippet: '[Blank Footer Area]',
            location: 'Bottom Footer Margin',
          },
          websiteEvidence: {
            text: 'Website Standard Terms: "*Terms & conditions apply. Promotional pricing valid for qualified business accounts while supplies last."',
            sourceUrl: 'https://technova.io/legal',
            section: 'Commercial Compliance Disclaimers',
          },
          extractedPosterText: '[No disclaimer detected]',
          verifiedWebsiteInfo: '*Terms & conditions apply. Promotional discounts subject to partner terms.',
          relevantKbReference: 'CP-LEG-019 / Mandatory Advertising Disclaimers',
          explanation: 'Price and discount promotions published without qualifying legal terms expose the organization to regulatory fines under commercial advertising standards.',
          suggestedCorrection: 'Add footer disclaimer: "*Terms & conditions apply. Valid while supplies last on authorized enterprise plans."',
          confidenceScore: 0.96,
          verificationStatus: 'Verified_Mismatch',
        }
      ],
      adminDecision: {
        decision: 'None',
        comment: '',
        decidedBy: '',
      },
      auditTrail: [
        {
          action: 'SCAN_SUBMITTED',
          performedBy: creatorUserData.name,
          role: 'Creator',
          timestamp: new Date(),
          note: 'Compliance scan submitted for TechNova Global (https://technova.io). AI generated 11 Proof Cards. Dispatched to Admin Review Queue.',
        }
      ],
      submittedBy: creatorUserData._id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Safe non-destructive persistence: never wipe existing records!
    const existingEmails = new Set(store.data.users.map(u => u.email));
    for (const u of [adminUserData, reviewerUserData, creatorUserData, approverUserData]) {
      if (!existingEmails.has(u.email)) {
        store.data.users.push(u);
      }
    }
    const existingKbs = new Set(store.data.knowledgeBases.map(k => k.claimPassportId));
    for (const kb of kbItemsData) {
      if (!existingKbs.has(kb.claimPassportId)) {
        store.data.knowledgeBases.push(kb);
      }
    }
    const existingCamps = new Set(store.data.campaigns.map(c => c._id));
    for (const c of [demoCampaignData, approvedCampaignData]) {
      if (!existingCamps.has(c._id)) {
        store.data.campaigns.push(c);
      }
    }
    store.save();

    // If MongoDB is connected, also safely upsert without deleting real user data
    if (isDbConnected()) {
      try {
        for (const u of [adminUserData, reviewerUserData, creatorUserData, approverUserData]) {
          await User.findOneAndUpdate({ email: u.email }, { $setOnInsert: u }, { upsert: true });
        }
        for (const kb of kbItemsData) {
          await KnowledgeBase.findOneAndUpdate({ claimPassportId: kb.claimPassportId }, { $setOnInsert: kb }, { upsert: true });
        }
        for (const c of [demoCampaignData, approvedCampaignData]) {
          await Campaign.findOneAndUpdate({ _id: c._id }, { $setOnInsert: c }, { upsert: true });
        }
        for (const p of proofCardsData) {
          await ProofCard.findOneAndUpdate({ cardId: p.cardId }, { $setOnInsert: p }, { upsert: true });
        }
        for (const s of [demoComplianceScan]) {
          await ComplianceScan.findOneAndUpdate({ scanId: s.scanId }, { $setOnInsert: s }, { upsert: true });
        }
        await TrustReceipt.findOneAndUpdate({ receiptId: receiptData.receiptId }, { $setOnInsert: receiptData }, { upsert: true });
      } catch (dbErr) {
        console.warn('Safe sync to MongoDB Atlas notice:', dbErr.message);
      }
    }

    return res.json({
      success: true,
      message: 'TechNova Demo Workspace seeded successfully with rich realistic data!',
      demoWorkspace: {
        organization: 'TechNova Global',
        users: [
          { email: 'admin@technova.io', role: 'Admin (Shreya Kotalwar)' },
          { email: 'reviewer@technova.io', role: 'Reviewer (Dhanashri Dilip Bhakare)' },
          { email: 'creator@technova.io', role: 'Creator (Pooja Kankhar)' },
          { email: 'manager@technova.io', role: 'Manager (Dr. Evelyn Reed)' },
        ],
        password: 'password123',
        activeDemoCampaignId: demoCampaignId,
        approvedDemoReceiptId: receiptData.receiptId,
      }
    });
  } catch (error) {
    console.error('Demo Seed Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
