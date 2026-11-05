import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: String,
    default: 'SYSTEM',
  },
  userName: {
    type: String,
    default: 'System Verifier',
  },
  userRole: {
    type: String,
    default: 'System',
  },
  action: {
    type: String,
    required: true,
  },
  entityType: {
    type: String,
    required: true, // Campaign, KnowledgeBase, ProofCard, Approval, TrustReceipt
  },
  entityId: {
    type: String,
    required: true,
  },
  previousValue: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  newValue: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  details: {
    type: String,
    default: '',
  },
  campaignVersion: {
    type: Number,
  },
  tamperHash: {
    type: String, // SHA-256 hash of this event entry
  },
  ipAddress: {
    type: String,
    default: '127.0.0.1',
  }
}, {
  timestamps: true,
});

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);

