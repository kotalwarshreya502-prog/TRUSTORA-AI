import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: String,
    default: 'SYSTEM',
    index: true,
  },
  userName: {
    type: String,
    default: 'System Verifier',
  },
  userEmail: {
    type: String,
    default: '',
  },
  userRole: {
    type: String,
    default: 'System',
    index: true,
  },
  category: {
    type: String,
    default: 'General',
    index: true,
  },
  action: {
    type: String,
    required: true,
    index: true,
  },
  entityType: {
    type: String,
    required: true, // Campaign, KnowledgeBase, ProofCard, Approval, TrustReceipt, User
  },
  entityId: {
    type: String,
    required: true,
  },
  campaignId: {
    type: String,
    default: '',
    index: true,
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
  previousHash: {
    type: String,
    default: '0000000000000000000000000000000000000000000000000000000000000000',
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
export default AuditLog;

