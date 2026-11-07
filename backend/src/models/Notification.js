import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  recipientRole: {
    type: String,
    enum: ['Admin', 'Manager', 'Creator', 'Reviewer', 'All'],
    default: 'All',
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
    enum: [
      'campaign_submitted',
      'campaign_assigned',
      'reviewer_assigned',
      'ai_review_done',
      'changes_requested',
      'campaign_recommended',
      'campaign_approved',
      'campaign_rejected',
      'trust_receipt_issued',
      'access_approved',
      'access_rejected',
      'fact_ripple_alert',
      'system'
    ],
    default: 'system',
  },
  campaignId: {
    type: String,
    default: '',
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
export default Notification;

