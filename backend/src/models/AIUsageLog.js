import mongoose from 'mongoose';

const aiUsageLogSchema = new mongoose.Schema({
  campaignId: {
    type: String,
  },
  model: {
    type: String,
    default: 'TRUSTORA-Engine-v3',
  },
  provider: {
    type: String,
    default: 'Local Deterministic Rules + NLP',
  },
  endpoint: {
    type: String,
    required: true,
  },
  promptHash: {
    type: String,
  },
  tokensInput: {
    type: Number,
    default: 0,
  },
  tokensOutput: {
    type: Number,
    default: 0,
  },
  maskedItemsCount: {
    type: Number,
    default: 0,
  },
  maskedDataTypes: [String],
  executionTimeMs: {
    type: Number,
    default: 120,
  },
  status: {
    type: String,
    enum: ['Success', 'Fallback', 'Failed'],
    default: 'Success',
  },
  disclosureNotice: {
    type: String,
    default: 'Sensitive enterprise entities and PII were masked prior to computational analysis.',
  }
}, {
  timestamps: true,
});

export const AIUsageLog = mongoose.model('AIUsageLog', aiUsageLogSchema);

