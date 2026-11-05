import { Notification } from '../models/Notification.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

export const getNotifications = async (req, res) => {
  try {
    if (!isDbConnected()) {
      const notifications = store.data.notifications || [];
      const unreadCount = notifications.filter(n => !n.read).length;
      return res.json({ success: true, count: notifications.length, unreadCount, notifications });
    }

    const notifications = await Notification.find({
      $or: [
        { userId: req.user._id },
        { recipientRole: req.user.role },
        { recipientRole: { $exists: false } }
      ]
    }).sort({ createdAt: -1 }).limit(30);

    const unreadCount = notifications.filter(n => !n.read).length;
    return res.json({ success: true, count: notifications.length, unreadCount, notifications });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!isDbConnected()) {
      store.data.notifications.forEach(n => {
        if (!ids || ids.includes(n._id)) {
          n.read = true;
        }
      });
      store.save();
      return res.json({ success: true, message: 'Marked as read' });
    }

    await Notification.updateMany(
      { _id: { $in: ids } },
      { $set: { read: true } }
    );
    return res.json({ success: true, message: 'Notifications marked as read' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
