import mongoose from 'mongoose';

const complianceScanSchema = new mongoose.Schema({
  scanId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  companyName: {
    type: String,
    required: true,
    trim: true,
  },
  websiteUrl: {
    type: String,
    required: true,
    trim: true,
  },
  campaignName: {
    type: String,
    required: true,
    trim: true,
  },
  campaignDescription: {
    type: String,
    default: '',
  },
  posterUrl: {
    type: String,
    default: '',
  },
  posterFileName: {
    type: String,
    default: '',
  },
  posterFileType: {
    type: String,
    default: 'image/png',
  },
  isCrawlBlocked: {
    type: Boolean,
    default: false,
  },
  crawlBlockedReason: {
    type: String,
    default: '',
  },
  crawlStatus: {
    type: String,
    enum: ['SUCCESS', 'RESTRICTED', 'FALLBACK_VERIFIED', 'FAILED', 'PENDING', 'BLOCKED'],
    default: 'PENDING',
  },
  processingStatus: {
    type: String,
    enum: ['PENDING', 'CRAWLING', 'EXTRACTING', 'ANALYZING', 'COMPLETED', 'PARTIALLY_COMPLETED', 'FAILED'],
    default: 'PENDING',
  },
  processingStep: {
    type: String,
    default: 'Scan queued...',
  },
  extractedPosterData: {
    brandName: { type: String, default: '' },
    logoDetected: { type: Boolean, default: true },
    logoUrl: { type: String, default: '' },
    products: [{ type: String }],
    prices: [{ type: String }],
    discounts: [{ type: String }],
    contactInfo: {
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      websiteUrl: { type: String, default: '' },
    },
    claims: [{ type: String }],
    taglines: [{ type: String }],
    disclaimers: [{ type: String }],
    dominantColor: { type: String, default: '#FF4500' },
    rawText: { type: String, default: '' },
  },
  extractedWebsiteData: {
    brandName: { type: String, default: '' },
    officialLogoUrl: { type: String, default: '' },
    metaTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    products: [{ type: String }],
    prices: [{ type: String }],
    discounts: [{ type: String }],
    contactInfo: {
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      websiteUrl: { type: String, default: '' },
    },
    claims: [{ type: String }],
    disclaimers: [{ type: String }],
    dominantColor: { type: String, default: '#7764B8' },
    accentColor: { type: String, default: '#F0ECF8' },
    isLiveFetchSuccess: { type: Boolean, default: true },
    evidenceSnippet: { type: String, default: '' },
  },
  sideBySideComparison: {
    brandName: {
      website: { type: String, default: '' },
      poster: { type: String, default: '' },
      status: { type: String, enum: ['Match', 'Mismatch', 'Needs_Verification', 'Unable to Verify', 'Not Present on Poster', 'Missing Information', 'Unsupported Claim'], default: 'Match' },
    },
    logo: {
      website: { type: String, default: '' },
      poster: { type: String, default: '' },
      status: { type: String, enum: ['Match', 'Mismatch', 'Needs_Verification', 'Unable to Verify', 'Not Present on Poster', 'Missing Information', 'Unsupported Claim'], default: 'Match' },
    },
    productDetails: {
      website: { type: String, default: '' },
      poster: { type: String, default: '' },
      status: { type: String, enum: ['Match', 'Mismatch', 'Needs_Verification', 'Unable to Verify', 'Not Present on Poster', 'Missing Information', 'Unsupported Claim'], default: 'Match' },
    },
    price: {
      website: { type: String, default: '' },
      poster: { type: String, default: '' },
      status: { type: String, enum: ['Match', 'Mismatch', 'Needs_Verification', 'Unable to Verify', 'Not Present on Poster', 'Missing Information', 'Unsupported Claim'], default: 'Match' },
    },
    offers: {
      website: { type: String, default: '' },
      poster: { type: String, default: '' },
      status: { type: String, enum: ['Match', 'Mismatch', 'Needs_Verification', 'Unable to Verify', 'Not Present on Poster', 'Missing Information', 'Unsupported Claim'], default: 'Match' },
    },
    contactInfo: {
      website: { type: String, default: '' },
      poster: { type: String, default: '' },
      status: { type: String, enum: ['Match', 'Mismatch', 'Needs_Verification', 'Unable to Verify', 'Not Present on Poster', 'Missing Information', 'Unsupported Claim'], default: 'Match' },
    },
    websiteUrl: {
      website: { type: String, default: '' },
      poster: { type: String, default: '' },
      status: { type: String, enum: ['Match', 'Mismatch', 'Needs_Verification', 'Unable to Verify', 'Not Present on Poster', 'Missing Information', 'Unsupported Claim'], default: 'Match' },
    },
    brandColors: {
      website: { type: String, default: '' },
      poster: { type: String, default: '' },
      status: { type: String, enum: ['Match', 'Mismatch', 'Needs_Verification', 'Unable to Verify', 'Not Present on Poster', 'Missing Information', 'Unsupported Claim'], default: 'Match' },
    },
    specifications: {
      website: { type: String, default: '' },
      poster: { type: String, default: '' },
      status: { type: String, enum: ['Match', 'Mismatch', 'Needs_Verification', 'Unable to Verify', 'Not Present on Poster', 'Missing Information', 'Unsupported Claim'], default: 'Match' },
    },
  },
  detectedIssuesSummary: [{
    type: { type: String, required: true },
    title: { type: String, required: true },
    status: { type: String, enum: ['Match', 'Mismatch', 'Needs_Verification', 'Unable to Verify', 'Not Present on Poster', 'Missing Information', 'Unsupported Claim'], default: 'Mismatch' },
    severity: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' },
    difference: { type: String, default: '' },
  }],
  status: {
    type: String,
    enum: [
      'SUBMITTED',
      'ANALYZING',
      'ANALYSIS_COMPLETED',
      'ANALYSIS_FAILED',
      'PARTIALLY_COMPLETED',
      'NEEDS_REVIEW',
      'PENDING_ADMIN_REVIEW',
      'UNDER_ADMIN_REVIEW',
      'CORRECTION_REQUIRED',
      'APPROVED',
      'REJECTED',
      'APPROVED_FOR_PUBLICATION',
      'PENDING_REVIEW',
      'Pending_Review',
      'SUBMITTED_FOR_REVIEW',
      'Submitted_for_Review',
      'Pending_Reviewer',
      'PENDING_REVIEWER',
      'Pending_Manager_Approval',
      'PENDING_MANAGER_APPROVAL',
      'Changes_Requested',
      'CHANGES_REQUESTED',
      'Resubmitted',
      'RESUBMITTED'
    ],
    default: 'PENDING_ADMIN_REVIEW',
  },
  complianceScore: {
    type: Number,
    default: 100,
  },
  verificationCoverage: {
    type: Number,
    default: 90,
  },
  unverifiedElementsCount: {
    type: Number,
    default: 0,
  },
  totalProofCards: {
    type: Number,
    default: 0,
  },
  inspectedPages: [{
    type: String
  }],
  criticalCount: {
    type: Number,
    default: 0,
  },
  highCount: {
    type: Number,
    default: 0,
  },
  mediumCount: {
    type: Number,
    default: 0,
  },
  lowCount: {
    type: Number,
    default: 0,
  },
  proofCards: [{
    issueId: { type: String, required: true },
    title: { type: String, required: true },
    category: { type: String, default: 'compliance_mismatch' },
    severity: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], required: true },
    posterEvidence: {
      text: { type: String, default: '' },
      visualSnippet: { type: String, default: '' },
      location: { type: String, default: 'Poster Header' },
    },
    websiteEvidence: {
      text: { type: String, default: '' },
      sourceUrl: { type: String, default: '' },
      section: { type: String, default: 'Official Website Header' },
    },
    extractedPosterText: { type: String, default: '' },
    verifiedWebsiteInfo: { type: String, default: '' },
    relevantKbReference: { type: String, default: 'CP-STD-001' },
    explanation: { type: String, required: true },
    suggestedCorrection: { type: String, required: true },
    confidenceScore: { type: Number, default: 0.95 },
    verificationStatus: {
      type: String,
      enum: ['Verified_Mismatch', 'Uncertain', 'Approved_Correction', 'Rejected_Finding', 'Needs_Verification', 'Flagged_For_Review', 'Needs_Manual_Review'],
      default: 'Verified_Mismatch'
    },
    adminComment: { type: String, default: '' },
    adminStatus: { type: String, default: '' },
    humanResolutionNote: { type: String, default: '' },
    intentLockStatus: {
      type: String,
      enum: ['Pending', 'Accepted', 'Dismissed', 'Edited'],
      default: 'Pending',
    },
  }],
  adminDecision: {
    decision: { type: String, enum: ['Final_Approve', 'Request_Changes', 'Reject_Campaign', 'None'], default: 'None' },
    comment: { type: String, default: '' },
    decidedBy: { type: String, default: '' },
    decidedAt: { type: Date },
    reason: { type: String, default: '' },
  },
  auditTrail: [{
    action: { type: String, required: true },
    performedBy: { type: String, required: true },
    role: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: '' },
  }],
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  assignedReviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  reviewerComments: [{
    author: String,
    role: String,
    comment: String,
    timestamp: { type: Date, default: Date.now }
  }],
  reviewRecommendation: {
    recommendedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    recommendedAt: Date,
    comment: String,
  },
  submissionTime: {
    type: Date,
  },
  trustReceiptId: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

export const ComplianceScan = mongoose.model('ComplianceScan', complianceScanSchema);
