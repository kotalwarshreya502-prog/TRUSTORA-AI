import crypto from 'crypto';
import { AuditLog } from '../models/AuditLog.js';

export const logAuditEvent = async ({
  userId = 'SYSTEM',
  userName = 'System Engine',
  userRole = 'System',
  action,
  entityType,
  entityId,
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
      userRole,
      action,
      entityType,
      entityId,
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

