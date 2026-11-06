import crypto from 'crypto';
import { AuditLog } from '../models/AuditLog.js';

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
    const payload = `${userId}|${action}|${entityType}|${entityId}|${JSON.stringify(newValue)}|${timestamp.toISOString()}`;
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
      tamperHash,
      ipAddress,
    });

    return entry;
  } catch (error) {
    console.error('[AuditLogger Error]:', error.message);
    return null;
  }
};

