import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  targetAudience: {
    type: String,
    default: 'Global Enterprise B2B & Modern Creators',
  },
  marketingChannel: {
    type: String,
    default: 'Multi-Channel (Instagram, Web, Facebook, Email, Marathi)',
  },
  connectedPlatforms: [{
    platform: { type: String, enum: ['Instagram', 'Website', 'Facebook', 'Email', 'Marathi Ad', 'LinkedIn', 'Twitter/X'] },
    status: { type: String, enum: ['Connected', 'Pending', 'Error'], default: 'Connected' },
    lastScanAt: { type: Date, default: Date.now },
    matchedCount: { type: Number, default: 0 },
    mismatchedCount: { type: Number, default: 0 },
  }],
  language: {
    type: String,
    default: 'English & Marathi',
  },
  // Full workflow states requested:
  // AI Detected → Creator Editing → Submitted for Review → Reviewer Reviewed → Manager Approval Pending → Approved → Resolved
  status: {
    type: String,
    enum: [
      'Draft',
      'Scanning',
      'Scan_Completed',
      'Pending_Admin_Review',
      'Admin_Approved',
      'Pending_Reviewer',
      'Under_Review',
      'In_Review',
      'Changes_Requested',
      'Pending_Manager_Approval',
      'Approved',
      'Rejected',
      // backward compatibility aliases
      'AI_Detected',
      'Creator_Editing',
      'Submitted_for_Review',
      'Submitted',
      'Reviewer_Reviewed',
      'Recommended',
      'Resubmitted',
      'Resolved',
      'Published'
    ],
    default: 'Draft',
    index: true,
  },
  websiteUrl: {
    type: String,
    default: '',
    trim: true,
  },
  submissionTime: {
    type: Date,
  },
  reviewRecommendation: {
    recommendedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    recommendedAt: Date,
    comment: String,
  },
  managerDecision: {
    decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    decidedAt: Date,
    decision: { type: String, enum: ['Approved', 'Rejected', 'Changes_Requested', 'Pending'], default: 'Pending' },
    comment: String,
    reason: String,
  },
  complianceScore: {
    type: Number,
    default: 100, // 0 to 100
  },
  currentVersion: {
    type: Number,
    default: 1,
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  assignedReviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  managerApprover: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  rejectionReason: {
    type: String,
    default: '',
  },
  reviewerComments: [{
    author: String,
    role: String,
    comment: String,
    timestamp: { type: Date, default: Date.now }
  }],
  versions: [{
    versionNumber: Number,
    label: { type: String, default: 'Version' },
    createdAt: { type: Date, default: Date.now },
    createdBy: String,
    changeSummary: String,
    complianceScore: Number,
    assetsCount: Number,
    truthDnaHash: String,
  }],
  prePublishGatePassed: {
    type: Boolean,
    default: false,
  },
  criticalIssuesCount: {
    type: Number,
    default: 0,
  },
  trustReceiptId: {
    type: String,
    default: '',
  },
  publishedAt: {
    type: Date,
  },
  publishedResult: {
    platform: String,
    externalId: String,
    publishedBy: String,
    verifiedUrl: String,
  }
}, {
  timestamps: true,
});

export const Campaign = mongoose.model('Campaign', campaignSchema);
