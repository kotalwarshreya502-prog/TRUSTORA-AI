import { User } from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

export const getTeamMembers = async (req, res) => {
  try {
    if (!isDbConnected()) {
      const safeUsers = store.data.users.map(({ password, ...u }) => u);
      return res.json({ success: true, count: safeUsers.length, users: safeUsers });
    }
    const users = await User.find().select('-password').sort({ createdAt: 1 });
    return res.json({ success: true, count: users.length, users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMemberRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, title } = req.body;

    if (!isDbConnected()) {
      const user = store.data.users.find(u => u._id === id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      if (role) user.role = role;
      if (title) user.title = title;
      store.save();
      const { password, ...safeUser } = user;
      return res.json({ success: true, user: safeUser });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (role) user.role = role;
    if (title) user.title = title;
    await user.save();

    return res.json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
