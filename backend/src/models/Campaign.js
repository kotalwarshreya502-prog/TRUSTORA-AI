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
      'AI_Detected',
      'Creator_Editing',
      'Submitted_for_Review',
      'Reviewer_Reviewed',
      'Manager_Approval_Pending',
      'Changes_Requested',
      'Approved',
      'Resolved',
      'Published',
      'Rejected'
    ],
    default: 'Draft',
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
