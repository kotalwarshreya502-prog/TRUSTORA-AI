import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  recipientRole: {
    type: String, // 'Admin', 'Creator', 'Reviewer', 'Approver'
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['campaign_submitted', 'ai_review_done', 'changes_requested', 'campaign_recommended', 'campaign_approved', 'fact_ripple_alert', 'system'],
    default: 'system',
  },
  link: {
    type: String,
    default: '/dashboard',
  },
  read: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true,
});

export const Notification = mongoose.model('Notification', notificationSchema);

