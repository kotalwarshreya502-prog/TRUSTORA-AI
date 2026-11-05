import mongoose from 'mongoose';

const proofCardSchema = new mongoose.Schema({
  findingId: {
    type: String, // e.g. "FND-8841"
    index: true,
  },
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true,
  },
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CampaignAsset',
  },
  title: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: [
      'price_mismatch',
      'outdated_offer',
      'unapproved_claim',
      'banned_word',
      'tone_inconsistency',
      'terminology_error',
      'logo_mismatch',
      'color_inconsistency',
      'contrast_wcag',
      'accessibility_alt_text',
      'marathi_translation',
      'cross_channel_conflict',
      'fact_ripple_outdated',
      'missing_source'
    ],
  },
  severity: {
    type: String,
    enum: ['Critical', 'High', 'Medium', 'Low'],
    required: true,
  },
  channel: {
    type: String,
    default: 'Instagram',
  },
  originalContent: {
    type: String,
    required: true, // Actual published / draft copy
  },
  approvedSourceContent: {
    type: String,
    default: '', // The ground truth from Knowledge Base / Claim Passport
  },
  detectedProblem: {
    type: String,
    required: true,
  },
  explanation: {
    type: String,
    required: true,
  },
  approvedSourceId: {
    type: String, // e.g. "CP-DSC-204"
    default: 'CP-UNKNOWN',
  },
  approvedSourceTitle: {
    type: String,
    default: 'Approved Source of Truth',
  },
  sourceReference: {
    type: String,
    default: 'Section 4.1',
  },
  confidenceScore: {
    type: Number,
    default: 0.95,
  },
  recommendedCorrection: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Open', 'In_Review', 'Accepted', 'Edited', 'Resolved', 'Dismissed'],
    default: 'Open',
  },
  assignedReviewer: {
    type: String,
    default: 'Dhanashri Dilip Bhakare',
  },
  humanResolutionNote: {
    type: String,
    default: '',
  },
  resolvedBy: {
    type: String,
    default: '',
  },
  resolvedAt: {
    type: Date,
  },
  resolutionHistory: [{
    action: String,
    performedBy: String,
    note: String,
    timestamp: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true,
});

export const ProofCard = mongoose.model('ProofCard', proofCardSchema);
