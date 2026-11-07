import { ActivityLog } from '../models/ActivityLog.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

export const getActivityLogs = async (req, res) => {
  try {
    const {
      search,
      action,
      category,
      role,
      userEmail,
      userId,
      campaignId,
      scanId,
      startDate,
      endDate,
      limit = 50,
      page = 1,
    } = req.query;

    const query = {};

    // Role-based scoping:
    // Creator, Reviewer, and Manager see only their own activities by default.
    // Admin sees all organization activities with full filter privileges.
    if (req.user.role === 'Admin') {
      if (userId) query.userId = userId;
      if (userEmail) query.userEmail = new RegExp(userEmail, 'i');
      if (role && role !== 'ALL') query.role = role;
    } else {
      query.$or = [
        { userId: req.user._id.toString() },
        { userEmail: req.user.email },
      ];
    }

    if (category && category !== 'ALL') {
      query.category = new RegExp(category, 'i');
    }

    if (action) {
      query.action = new RegExp(action, 'i');
    }

    if (campaignId) query.campaignId = campaignId;
    if (scanId) query.scanId = scanId;

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        ...(query.$or || []),
        { action: searchRegex },
        { description: searchRegex },
        { userName: searchRegex },
        { userEmail: searchRegex },
      ];
    }

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    if (!isDbConnected()) {
      let list = store.data.activityLogs || [];

      if (req.user.role !== 'Admin') {
        list = list.filter(
          a => String(a.userId) === String(req.user._id) || (a.userEmail && a.userEmail === req.user.email)
        );
      } else {
        if (role && role !== 'ALL') list = list.filter(a => a.role === role);
      }

      if (category && category !== 'ALL') {
        list = list.filter(a => (a.category || '').toUpperCase().includes(category.toUpperCase()));
      }

      if (search) {
        const s = search.toLowerCase();
        list = list.filter(
          a =>
            (a.action || '').toLowerCase().includes(s) ||
            (a.description || '').toLowerCase().includes(s) ||
            (a.userName || '').toLowerCase().includes(s)
        );
      }

      list.sort((a, b) => new Date(b.timestamp || b.createdAt) - new Date(a.timestamp || a.createdAt));

      const skip = (Number(page) - 1) * Number(limit);
      return res.json({
        success: true,
        total: list.length,
        count: list.length,
        page: Number(page),
        totalPages: Math.ceil(list.length / Number(limit)) || 1,
        activities: list.slice(skip, skip + Number(limit)),
      });
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await ActivityLog.countDocuments(query);
    const activities = await ActivityLog.find(query)
      .sort({ timestamp: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return res.json({
      success: true,
      total,
      count: activities.length,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)) || 1,
      activities,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
