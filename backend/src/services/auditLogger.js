import crypto from 'crypto';
import { AuditLog } from '../models/AuditLog.js';
import { logActivity } from './activityLogger.js';

export const logAuditEvent = async ({
  userId = 'SYSTEM',
  userName = 'System Engine',
  userEmail = '',
  userRole = 'System',
  category = 'General',
  action,
  entityType,
  entityId,
  campaignId = '',
  previousValue = null,
  newValue = null,
  details = '',
  campaignVersion = 1,
  ipAddress = '127.0.0.1'
}) => {
  try {
    const timestamp = new Date();

    // Query last audit record to chain previousHash
    let previousHash = '0000000000000000000000000000000000000000000000000000000000000000';
    try {
      const lastLog = await AuditLog.findOne().sort({ createdAt: -1 });
      if (lastLog && lastLog.tamperHash) {
        previousHash = lastLog.tamperHash;
      }
    } catch {
      // fallback to initial genesis hash
    }

    const payload = `${previousHash}|${userId}|${action}|${entityType}|${entityId}|${JSON.stringify(newValue)}|${timestamp.toISOString()}`;
    const tamperHash = crypto.createHash('sha256').update(payload).digest('hex');

    const entry = await AuditLog.create({
      userId,
      userName,
      userEmail,
      userRole,
      category,
      action,
      entityType,
      entityId,
      campaignId,
      previousValue,
      newValue,
      details,
      campaignVersion,
      previousHash,
      tamperHash,
      ipAddress,
    });

    // Also mirror to human-readable ActivityLog asynchronously
    logActivity({
      userId,
      userName,
      userEmail,
      role: userRole,
      action,
      category: ['AUTH', 'CAMPAIGN', 'SCAN', 'REVIEW', 'APPROVAL', 'USER', 'GUIDELINE', 'SYSTEM'].includes(category.toUpperCase())
        ? category.toUpperCase()
        : 'General',
      description: details || `${userRole} ${userName} performed ${action} on ${entityType}`,
      campaignId,
      scanId: entityType === 'ComplianceScan' ? entityId : '',
      metadata: { entityType, entityId, previousValue, newValue },
      status: 'SUCCESS',
    }).catch(e => console.warn('[ActivityLogger Mirror Warn]:', e.message));

    return entry;
  } catch (error) {
    console.error('[AuditLogger Error]:', error.message);
    return null;
  }
};

