import mongoose from 'mongoose';

const knowledgeBaseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  claimPassportId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['guideline', 'fact', 'pricing', 'glossary', 'logo', 'color', 'claim', 'compliance'],
    default: 'fact',
    index: true,
  },
  brandOrProduct: {
    type: String,
    default: 'TechNova Global',
    trim: true,
  },
  factTitle: {
    type: String,
    trim: true,
  },
  verificationStatus: {
    type: String,
    enum: ['Verified', 'Pending', 'Under_Review', 'Rejected'],
    default: 'Verified',
  },
  managerIdentity: {
    type: String,
    default: 'Brand Governance Manager',
  },
  content: {
    type: String,
    required: true,
  },
  normalizedValue: {
    type: String, // Extracted value for deterministic rule checks (e.g., "$299", "48 hours")
  },
  tags: [String],
  version: {
    type: Number,
    default: 1,
  },
  status: {
    type: String,
    enum: ['Approved', 'Pending', 'Deprecated', 'Under_Review'],
    default: 'Approved',
  },
  owner: {
    type: String,
    default: 'Legal & Brand Compliance',
  },
  sourceDocName: {
    type: String,
    default: 'TechNova_Global_Brand_Bible_v4.pdf',
  },
  sourceReference: {
    type: String,
    default: 'Section 3.2, Page 14',
  },
  effectiveDate: {
    type: Date,
    default: Date.now,
  },
  expiryDate: {
    type: Date,
  },
  confidenceScore: {
    type: Number,
    default: 0.98,
  },
  forbiddenAlternatives: [String], // e.g. ["cheap", "unbreakable", "lasts 7 days"]
  history: [{
    version: Number,
    changedBy: String,
    changedAt: { type: Date, default: Date.now },
    previousContent: String,
    changeNote: String,
  }],
}, {
  timestamps: true,
});

export const KnowledgeBase = mongoose.model('KnowledgeBase', knowledgeBaseSchema);

