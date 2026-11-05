import mongoose from 'mongoose';

const trustReceiptSchema = new mongoose.Schema({
  receiptId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true,
  },
  campaignName: {
    type: String,
    required: true,
  },
  campaignVersion: {
    type: Number,
    required: true,
  },
  truthDnaHash: {
    type: String,
    required: true, // SHA-256 of canonical campaign content + assets
  },
  tamperProofHash: {
    type: String,
    required: true, // SHA-256(prevReceiptHash + receiptId + truthDnaHash + approverId + timestamp)
  },
  prevReceiptHash: {
    type: String,
    default: '0000000000000000000000000000000000000000000000000000000000000000', // Genesis block default
  },
  approvedFactsUsed: [{
    claimPassportId: String,
    title: String,
    sourceDoc: String,
    version: Number,
  }],
  kbVersionsSnapshot: {
    type: String,
    default: 'KnowledgeBase-v4.2-Global',
  },
  aiModelDetails: {
    name: { type: String, default: 'TRUSTORA Deep Brand Verifier v3.2' },
    provider: { type: String, default: 'Local Deterministic Rules + LLM Hybrid' },
    verificationTimestamp: { type: Date, default: Date.now },
  },
  aiDisclosure: {
    type: String,
    default: 'AI assisted in anomaly detection and intent preservation. All final approvals and legal validations were reviewed and authorized strictly by human approvers.',
  },
  privacyMaskingInfo: {
    maskedEntitiesCount: { type: Number, default: 0 },
    rulesApplied: [String],
    anonymizedHash: String,
  },
  issuesResolvedSummary: {
    totalDetected: Number,
    criticalCount: Number,
    highCount: Number,
    mediumCount: Number,
    acceptedSuggestions: Number,
    manualEdits: Number,
    dismissedCount: Number,
  },
  reviewerInfo: {
    name: String,
    email: String,
    role: String,
    recommendedAt: Date,
    comment: String,
  },
  approverInfo: {
    name: String,
    email: String,
    role: String,
    approvedAt: { type: Date, default: Date.now },
    digitalSignatureHash: String,
  },
  verificationUrl: {
    type: String,
    default: '',
  },
  isValid: {
    type: Boolean,
    default: true,
  }
}, {
  timestamps: true,
});

export const TrustReceipt = mongoose.model('TrustReceipt', trustReceiptSchema);

