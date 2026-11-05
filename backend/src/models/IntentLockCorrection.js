import mongoose from 'mongoose';

const intentLockCorrectionSchema = new mongoose.Schema({
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true,
  },
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CampaignAsset',
  },
  proofCard: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProofCard',
  },
  originalContent: {
    type: String,
    required: true,
  },
  suggestedCorrection: {
    type: String,
    required: true,
  },
  userEditedContent: {
    type: String,
    default: '',
  },
  intentAnalysis: {
    goal: { type: String, default: 'Drive enterprise conversions while highlighting performance' },
    audience: { type: String, default: 'Enterprise CTOs and Product Decision Makers' },
    callToAction: { type: String, default: 'Shop Now / Get Started' },
    brandTone: { type: String, default: 'Authoritative, Premium, Precision-Engineered' },
  },
  intentPreservationScore: {
    type: Number,
    default: 96, // 0 - 100%
  },
  changeRationale: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Edited', 'Dismissed'],
    default: 'Pending',
  },
  actionTakenBy: {
    type: String,
    default: '',
  },
  actionTakenAt: {
    type: Date,
  },
  trackedDiff: [{
    type: { type: String, enum: ['common', 'added', 'removed'] },
    value: String
  }]
}, {
  timestamps: true,
});

export const IntentLockCorrection = mongoose.model('IntentLockCorrection', intentLockCorrectionSchema);

