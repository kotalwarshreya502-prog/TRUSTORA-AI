import { AuditLog } from '../models/AuditLog.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

export const getAuditLogs = async (req, res) => {
  try {
    const { userId, userRole, action, category, campaignId, startDate, endDate, limit = 100, page = 1 } = req.query;

    const query = {};

    // Role-based scoping: non-Admins strictly see ONLY their own personal logs
    if (req.user.role !== 'Admin') {
      query.userId = req.user._id.toString();
    } else {
      // Admin can filter by any user or view all
      if (userId) query.userId = userId;
      if (userRole) query.userRole = userRole;
    }

    if (action) query.action = action;
    if (category) query.category = category;
    if (campaignId) query.campaignId = campaignId;

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    if (!isDbConnected()) {
      let logs = store.data.auditLogs || [];
      if (req.user.role !== 'Admin') {
        logs = logs.filter(l => l.userId === req.user._id.toString());
      } else if (userId) {
        logs = logs.filter(l => l.userId === userId);
      }
      if (action) logs = logs.filter(l => l.action === action);
      if (category) logs = logs.filter(l => l.category === category);

      logs.sort((a, b) => new Date(b.createdAt || b.timestamp) - new Date(a.createdAt || a.timestamp));
      return res.json({
        success: true,
        count: logs.length,
        logs: logs.slice(0, Number(limit))
      });
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await AuditLog.countDocuments(query);
    const logs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return res.json({
      success: true,
      total,
      count: logs.length,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)) || 1,
      logs
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
