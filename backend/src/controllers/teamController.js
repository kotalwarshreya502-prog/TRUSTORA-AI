import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import { Campaign } from '../models/Campaign.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';
import { logAuditEvent } from '../services/auditLogger.js';

export const getTeamMembers = async (req, res) => {
  try {
    const { search, role, status } = req.query;

    if (!isDbConnected()) {
      let safeUsers = store.data.users.map(({ password, ...u }) => ({
        ...u,
        status: u.status || (u.isActive ? 'Active' : 'Deactivated')
      }));

      if (search) {
        const s = search.toLowerCase();
        safeUsers = safeUsers.filter(u =>
          (u.name && u.name.toLowerCase().includes(s)) ||
          (u.email && u.email.toLowerCase().includes(s))
        );
      }
      if (role && role !== 'All') {
        safeUsers = safeUsers.filter(u => u.role === role);
      }
      if (status && status !== 'All') {
        safeUsers = safeUsers.filter(u => u.status === status);
      }

      return res.json({ success: true, count: safeUsers.length, users: safeUsers });
    }

    const query = {};
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ];
    }
    if (role && role !== 'All') {
      query.role = role;
    }
    if (status && status !== 'All') {
      if (status === 'Active') {
        query.$or = [{ status: 'Active' }, { isActive: true }];
      } else if (status === 'Deactivated') {
        query.$or = [{ status: 'Deactivated' }, { isActive: false }];
      } else {
        query.status = status;
      }
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    return res.json({ success: true, count: users.length, users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const user = store.data.users.find(u => u._id === id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      const { password, ...safeUser } = user;
      return res.json({ success: true, user: safeUser });
    }

    const user = await User.findById(id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Retrieve user activity summary
    const campaignsCount = await Campaign.countDocuments({ creator: id });
    const recentLogs = await AuditLog.find({ userId: id.toString() }).sort({ createdAt: -1 }).limit(10);

    return res.json({
      success: true,
      user,
      stats: {
        campaignsCount,
        recentActivityCount: recentLogs.length,
      },
      recentLogs
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMemberRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, title } = req.body;

    const allowedRoles = ['Admin', 'Manager', 'Creator', 'Reviewer'];
    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role '${role}'. Must be one of: [${allowedRoles.join(', ')}]`
      });
    }

    if (!isDbConnected()) {
      const user = store.data.users.find(u => u._id === id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      const prevRole = user.role;
      if (role) user.role = role;
      if (title) user.title = title;
      store.save();

      const { password, ...safeUser } = user;
      return res.json({ success: true, user: safeUser, message: `Role updated to ${role}` });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const prevRole = user.role;
    if (role) user.role = role;
    if (title) user.title = title;
    await user.save();

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'User_Management',
      action: 'ROLE_UPDATED',
      entityType: 'User',
      entityId: user._id.toString(),
      previousValue: { role: prevRole },
      newValue: { role: user.role, title: user.title },
      details: `Admin ${req.user.name} changed role of ${user.name} (${user.email}) from ${prevRole} to ${user.role}.`,
    });

    return res.json({ success: true, user, message: `Role updated successfully to ${user.role}` });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMemberStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, isActive } = req.body;

    const targetStatus = status || (isActive ? 'Active' : 'Deactivated');

    if (!isDbConnected()) {
      const user = store.data.users.find(u => u._id === id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      user.status = targetStatus;
      user.isActive = targetStatus === 'Active';
      store.save();
      const { password, ...safeUser } = user;
      return res.json({ success: true, user: safeUser, message: `User status updated to ${targetStatus}` });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const prevStatus = user.status || (user.isActive ? 'Active' : 'Deactivated');
    user.status = targetStatus;
    user.isActive = targetStatus === 'Active';
    await user.save();

    await logAuditEvent({
      userId: req.user._id.toString(),
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: 'User_Management',
      action: 'USER_STATUS_CHANGED',
      entityType: 'User',
      entityId: user._id.toString(),
      previousValue: { status: prevStatus },
      newValue: { status: targetStatus, isActive: user.isActive },
      details: `Admin ${req.user.name} updated account status of ${user.name} (${user.email}) to ${targetStatus}.`,
    });

    return res.json({ success: true, user, message: `User account status updated to ${targetStatus}` });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserAuditLogs = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, category, limit = 100 } = req.query;

    const query = {
      $or: [
        { userId: id.toString() },
        { entityId: id.toString() }
      ]
    };
    if (action) query.action = action;
    if (category) query.category = category;

    if (!isDbConnected()) {
      let logs = (store.data.auditLogs || []).filter(l => l.userId === id.toString() || l.entityId === id.toString());
      if (action) logs = logs.filter(l => l.action === action);
      return res.json({ success: true, count: logs.length, logs });
    }

    const logs = await AuditLog.find(query).sort({ createdAt: -1 }).limit(Number(limit));
    return res.json({ success: true, count: logs.length, logs });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
