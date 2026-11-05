import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const secret = process.env.JWT_SECRET || (process.env.NODE_ENV !== 'production' ? 'dev_only_trustora_secret_CHANGE_IN_PRODUCTION' : null);
      if (!secret) {
        return res.status(500).json({ success: false, message: 'Server configuration error: JWT_SECRET not defined' });
      }
      const decoded = jwt.verify(token, secret);
      
      if (!isDbConnected()) {
        const user = store.data.users.find(u => u._id === decoded.id);
        if (!user) {
          return res.status(401).json({ success: false, message: 'User not found in store' });
        }
        const { password, ...safeUser } = user;
        req.user = safeUser;
        return next();
      }

      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }
      
      req.user = user;
      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Invalid or expired authorization token' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'No authorization token provided' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Role '${req.user ? req.user.role : 'Guest'}' is not authorized to perform this action. Required: [${roles.join(', ')}]`,
      });
    }
    next();
  };
};
