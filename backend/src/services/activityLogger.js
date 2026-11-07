import { ActivityLog } from '../models/ActivityLog.js';
import { isDbConnected } from '../config/db.js';
import { store } from './dataStore.js';

if (!store.data.activityLogs) {
  store.data.activityLogs = [];
}

/**
 * Centralized Activity Logging Service
 * Records all human-readable user activities for Admin, Manager, Reviewer, and Creator.
 */
export const logActivity = async ({
  userId = 'SYSTEM',
  userName = 'System Engine',
  userEmail = '',
  role = 'System',
  action,
  category = 'General',
  description = '',
  campaignId = '',
  scanId = '',
  metadata = {},
  status = 'SUCCESS',
}) => {
  try {
    const timestamp = new Date();

    if (!isDbConnected()) {
      const entry = {
        _id: 'act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        userId: String(userId),
        userName,
        userEmail,
        role,
        action,
        category,
        description,
        campaignId: String(campaignId || ''),
        scanId: String(scanId || ''),
        metadata,
        status,
        timestamp,
        createdAt: timestamp,
      };
      store.data.activityLogs.unshift(entry);
      if (store.data.activityLogs.length > 500) {
        store.data.activityLogs.pop();
      }
      return entry;
    }

    const entry = await ActivityLog.create({
      userId: String(userId),
      userName,
      userEmail,
      role,
      action,
      category,
      description,
      campaignId: String(campaignId || ''),
      scanId: String(scanId || ''),
      metadata,
      status,
      timestamp,
    });

    return entry;
  } catch (error) {
    console.error('[ActivityLogger Error]:', error.message);
    return null;
  }
};

export default logActivity;
