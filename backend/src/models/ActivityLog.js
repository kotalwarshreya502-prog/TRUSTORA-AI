import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  userId: {
    type: String,
    default: 'SYSTEM',
    index: true,
  },
  userName: {
    type: String,
    default: 'System Engine',
  },
  userEmail: {
    type: String,
    default: '',
    index: true,
  },
  role: {
    type: String,
    enum: ['Admin', 'Manager', 'Reviewer', 'Creator', 'System', 'ADMIN', 'MANAGER', 'REVIEWER', 'CREATOR'],
    default: 'Creator',
    index: true,
  },
  action: {
    type: String,
    required: true,
    index: true,
  },
  category: {
    type: String,
    enum: ['AUTH', 'CAMPAIGN', 'SCAN', 'REVIEW', 'APPROVAL', 'USER', 'GUIDELINE', 'SYSTEM', 'General', 'Workflow'],
    default: 'General',
    index: true,
  },
  description: {
    type: String,
    default: '',
  },
  campaignId: {
    type: String,
    default: '',
    index: true,
  },
  scanId: {
    type: String,
    default: '',
    index: true,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILED'],
    default: 'SUCCESS',
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
}, {
  timestamps: true,
});

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
