import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    default: 'TechNova Global',
  },
  slug: {
    type: String,
    required: true,
    default: 'technova',
  },
  industry: {
    type: String,
    default: 'Enterprise Technology & Hardware'
  },
  brandColors: [{
    name: String,
    hex: String,
    usage: String,
  }],
  approvedLogos: [{
    variant: String,
    url: String,
    minClearancePx: Number,
  }],
  maskingRules: [{
    name: String,
    pattern: String,
    replacement: String,
    enabled: { type: Boolean, default: true }
  }],
  aiProviderConfig: {
    activeProvider: { type: String, enum: ['Local Heuristics', 'OpenAI', 'Anthropic', 'Gemini'], default: 'Local Heuristics' },
    temperature: { type: Number, default: 0.2 },
    modelName: { type: String, default: 'trustora-audit-v2.1' },
  }
}, {
  timestamps: true,
});

export const Organization = mongoose.model('Organization', organizationSchema);

