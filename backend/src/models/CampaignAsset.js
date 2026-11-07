import mongoose from 'mongoose';

const campaignAssetSchema = new mongoose.Schema({
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true,
  },
  version: {
    type: Number,
    default: 1,
  },
  name: {
    type: String,
    required: true,
  },
  channel: {
    type: String,
    enum: ['Instagram', 'Website', 'Facebook', 'Email', 'Marathi Ad', 'LinkedIn', 'Twitter/X', 'Print', 'Billboard', 'General', 'Multi-Channel'],
    default: 'General',
  },
  assetType: {
    type: String,
    enum: ['text', 'image', 'pdf', 'docx'],
    required: true,
  },
  fileUrl: {
    type: String,
    default: '',
  },
  rawContent: {
    type: String,
    default: '',
  },
  ocrExtractedText: {
    type: String,
    default: '',
  },
  // Content Version Stack (Section 7 Requirements)
  contentVersions: {
    originalApproved: {
      text: String,
      imageUrl: String,
      updatedAt: { type: Date, default: Date.now },
      updatedBy: String,
    },
    actualPublished: {
      text: String,
      imageUrl: String,
      updatedAt: Date,
      updatedBy: String,
    },
    aiSuggested: {
      text: String,
      imageUrl: String,
      score: Number,
      rationale: String,
      updatedAt: Date,
    },
    managerEdited: {
      text: String,
      imageUrl: String,
      updatedAt: Date,
      updatedBy: String,
      changeReason: String,
    },
    finalApproved: {
      text: String,
      imageUrl: String,
      approvedAt: Date,
      approvedBy: String,
    }
  },
  // Checkpoints for Editor Undo / Redo (Section 6 Requirements)
  checkpoints: [{
    step: Number,
    text: String,
    imageUrl: String,
    logoUrl: String,
    action: String, // 'TYPING', 'AI_ACCEPTED', 'IMAGE_REPLACED', 'LOGO_REPLACED', 'FORMATTING'
    timestamp: { type: Date, default: Date.now },
    user: String,
  }],
  imageMeta: {
    width: Number,
    height: Number,
    dominantColor: String,
    contrastRatio: Number,
    hasLogo: Boolean,
    logoUrl: String,
    altText: String,
    aspectRatio: { type: String, default: '16:9' }, // '1:1', '16:9', '4:5'
    positioning: { type: String, default: 'center' }, // 'center', 'top', 'cover', 'contain'
  },
  truthDnaHash: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['Valid', 'Flagged', 'Needs_Review', 'In_Editing', 'Approved'],
    default: 'Needs_Review',
  },
  language: {
    type: String,
    default: 'English',
  }
}, {
  timestamps: true,
});

export const CampaignAsset = mongoose.model('CampaignAsset', campaignAssetSchema);
