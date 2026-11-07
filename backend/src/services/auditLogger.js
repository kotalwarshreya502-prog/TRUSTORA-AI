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

    return entry;
  } catch (error) {
    console.error('[AuditLogger Error]:', error.message);
    return null;
  }
};

