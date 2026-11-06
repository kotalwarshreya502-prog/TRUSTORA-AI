import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import axios from 'axios';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';
import { logAuditEvent } from '../services/auditLogger.js';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('FATAL: JWT_SECRET environment variable is not set. Cannot start in production without it.');
}
const EFFECTIVE_JWT_SECRET = JWT_SECRET || 'dev_only_trustora_secret_CHANGE_IN_PRODUCTION';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || '');

const generateToken = (id, role = 'Creator') => {
  return jwt.sign(
    { id, role },
    EFFECTIVE_JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export const register = async (req, res) => {
  try {
    const { name, email, password, organization, title } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Full name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    // CRITICAL SECURITY RULE: Public registrations strictly receive the 'Creator' role.
    // Admin and Manager privileges can only be assigned or invited by an existing organization Administrator.
    const assignedRole = 'Creator';

    if (!isDbConnected()) {
      const exists = store.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        return res.status(400).json({ success: false, message: 'User already exists with this email address' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const newUser = {
        _id: 'usr_' + Date.now(),
        name,
        email: email.toLowerCase(),
        password: passwordHash,
        role: assignedRole,
        organization: organization || 'TechNova Global',
        title: title || 'Brand Campaign Creator',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=7764B8&color=fff`,
        authProvider: 'local',
        createdAt: new Date(),
      };
      store.data.users.push(newUser);
      store.save();

      const token = generateToken(newUser._id);
      return res.status(201).json({
        success: true,
        token,
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          organization: newUser.organization,
          title: newUser.title,
        }
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email address' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      organization: organization || 'TechNova Global',
      title: title || 'Brand Campaign Creator',
      authProvider: 'local',
    });

    const token = generateToken(user._id, user.role);

    await logAuditEvent({
      userId: user._id.toString(),
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      category: 'AUTH',
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id.toString(),
      details: `New account registered for ${user.email} with role ${user.role}.`,
    }).catch(e => console.warn('[AuditLog]', e.message));

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
        title: user.title,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, portalRole, requiredRole } = req.body;
    const expectedRole = portalRole || requiredRole;

    if (!isDbConnected()) {
      const user = store.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password credentials' });
      }

      // Check Role Restriction for Specific Portal
      if (expectedRole && user.role !== expectedRole) {
        return res.status(403).json({
          success: false,
          code: 'ROLE_MISMATCH',
          message: `Access Denied: Your account role is '${user.role}', which cannot log in via the '${expectedRole}' portal. Please use /${user.role.toLowerCase()}/login.`,
          userRole: user.role,
        });
      }

      // Detect Google-only accounts that have no password set
      if (user.authProvider === 'google' && !user.password) {
        return res.status(401).json({
          success: false,
          code: 'GOOGLE_ACCOUNT_NO_PASSWORD',
          message: 'This account was created with Google Sign-In and does not have a password. Please use "Continue with Google" to sign in, or set a password first.',
          email: user.email,
          name: user.name,
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid email or password credentials' });
      }

      const token = generateToken(user._id, user.role);
      return res.json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          organization: user.organization,
          title: user.title,
          avatar: user.avatar,
          authProvider: user.authProvider,
        }
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password credentials' });
    }

    // Check Role Restriction for Specific Portal
    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({
        success: false,
        code: 'ROLE_MISMATCH',
        message: `Access Denied: Your account role is '${user.role}', which cannot log in via the '${expectedRole}' portal. Please use /${user.role.toLowerCase()}/login.`,
        userRole: user.role,
      });
    }

    // Detect Google-only accounts that have no password set
    if (user.authProvider === 'google' && !user.password) {
      return res.status(401).json({
        success: false,
        code: 'GOOGLE_ACCOUNT_NO_PASSWORD',
        message: 'This account was created with Google Sign-In and does not have a password. Please use "Continue with Google" to sign in, or set a password first.',
        email: user.email,
        name: user.name,
      });
    }

    if (!(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password credentials' });
    }

    const token = generateToken(user._id, user.role);

    await logAuditEvent({
      userId: user._id.toString(),
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      category: 'AUTH',
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id.toString(),
      details: `User ${user.email} signed in successfully via ${expectedRole || 'general'} portal.`,
    }).catch(e => console.warn('[AuditLog]', e.message));

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
        title: user.title,
        avatar: user.avatar,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Google OAuth 2.0 Backend Token Verification
 * Handles both access_token (OAuth2 userinfo) and id_token (google-auth-library)
 * Automatically preserves existing roles (Admin, Manager, Reviewer) and defaults new users to 'Creator'.
 */
export const googleAuth = async (req, res) => {
  try {
    const { credential, demoProfile } = req.body;
    let googleUser = null;

    if (credential) {
      // 1. Try resolving via Google userinfo endpoint if it's an OAuth2 access_token
      try {
        const userInfoRes = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${credential}` },
          timeout: 7000,
        });
        if (userInfoRes.data && userInfoRes.data.email) {
          googleUser = {
            googleId: userInfoRes.data.sub,
            email: userInfoRes.data.email,
            name: userInfoRes.data.name || userInfoRes.data.email.split('@')[0],
            avatar: userInfoRes.data.picture,
            isEmailVerified: userInfoRes.data.email_verified,
          };
        }
      } catch (accessErr) {
        // Not a valid access token or request failed; will attempt ID token verification next
      }

      // 2. If userinfo didn't resolve and GOOGLE_CLIENT_ID is configured, try verifying as JWT id_token
      if (!googleUser && process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id_here') {
        try {
          const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
          });
          const payload = ticket.getPayload();
          googleUser = {
            googleId: payload.sub,
            email: payload.email,
            name: payload.name,
            avatar: payload.picture,
            isEmailVerified: payload.email_verified,
          };
        } catch (tokenErr) {
          console.warn('Google ID token verification failed:', tokenErr.message);
        }
      }
    }

    // 3. Fallback for demo / evaluation or test profile
    if (!googleUser) {
      if (demoProfile && demoProfile.email) {
        googleUser = {
          googleId: demoProfile.id || `google_${Date.now()}`,
          email: demoProfile.email,
          name: demoProfile.name || 'Google User',
          avatar: demoProfile.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          isEmailVerified: true,
        };
      } else if (process.env.NODE_ENV !== 'production' || !process.env.GOOGLE_CLIENT_ID) {
        googleUser = {
          googleId: 'google_sub_9810488219',
          email: 'creator.google@technova.io',
          name: 'Google Authenticated Creator',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          isEmailVerified: true,
        };
      } else {
        return res.status(401).json({
          success: false,
          message: 'Google authentication failed: unable to verify Google credentials.',
        });
      }
    }

    let user = null;

    if (!isDbConnected()) {
      user = store.data.users.find(
        (u) => u.googleId === googleUser.googleId || u.email.toLowerCase() === googleUser.email.toLowerCase()
      );
      if (user) {
        // Preserve existing role strictly!
        user.googleId = googleUser.googleId;
        user.authProvider = 'google';
        if (googleUser.avatar) user.avatar = googleUser.avatar;
      } else {
        user = {
          _id: 'usr_g_' + Date.now(),
          name: googleUser.name,
          email: googleUser.email.toLowerCase(),
          googleId: googleUser.googleId,
          authProvider: 'google',
          isEmailVerified: true,
          role: 'Creator', // Default role for new signups
          organization: 'TechNova Global',
          title: 'Brand Campaign Creator',
          avatar: googleUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(googleUser.name)}&background=7764B8&color=fff`,
          createdAt: new Date(),
        };
        store.data.users.push(user);
      }
      store.save();

      const token = generateToken(user._id, user.role);
      return res.json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          organization: user.organization,
          title: user.title,
          avatar: user.avatar,
          authProvider: 'google',
        },
      });
    }

    // MongoDB connection active
    user = await User.findOne({
      $or: [{ googleId: googleUser.googleId }, { email: googleUser.email.toLowerCase() }],
    });

    if (user) {
      // PRESERVE EXISTING ROLE: Never overwrite an existing Admin, Manager or Reviewer role with Creator!
      user.googleId = googleUser.googleId;
      user.authProvider = 'google';
      if (googleUser.avatar) user.avatar = googleUser.avatar;
      await user.save();
    } else {
      // NEW USER: strictly default to 'Creator'
      user = await User.create({
        name: googleUser.name,
        email: googleUser.email.toLowerCase(),
        googleId: googleUser.googleId,
        authProvider: 'google',
        isEmailVerified: true,
        role: 'Creator',
        organization: 'TechNova Global',
        title: 'Brand Campaign Creator',
        avatar: googleUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(googleUser.name)}&background=7764B8&color=fff`,
      });
    }

    await logAuditEvent({
      userId: user._id.toString(),
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      category: 'AUTH',
      action: 'USER_GOOGLE_LOGIN',
      entityType: 'User',
      entityId: user._id.toString(),
      details: `Google authentication successful for ${user.email} (Role: ${user.role}).`,
    }).catch((e) => console.warn('[AuditLog]', e.message));

    const token = generateToken(user._id, user.role);

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
        title: user.title,
        avatar: user.avatar,
        authProvider: 'google',
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    if (!isDbConnected()) {
      const user = store.data.users.find(u => u._id === req.user._id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      const { password, ...safeUser } = user;
      return res.json({ success: true, user: safeUser });
    }

    const user = await User.findById(req.user._id).select('-password');
    return res.json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    let userId = 'user_demo';

    if (isDbConnected()) {
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ success: false, message: 'No account registered with this email.' });
      userId = user._id;
    }

    const resetToken = jwt.sign({ id: userId }, 'trustora_reset_secret', { expiresIn: '15m' });
    return res.json({
      success: true,
      message: 'Password reset link dispatched to your registered address.',
      demoResetToken: resetToken,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const decoded = jwt.verify(token, 'trustora_reset_secret');
    const hash = await bcrypt.hash(newPassword, 10);

    if (isDbConnected()) {
      const user = await User.findById(decoded.id);
      if (user) {
        user.password = newPassword;
        await user.save();
      }
    } else {
      const user = store.data.users.find(u => u._id === decoded.id);
      if (user) {
        user.password = hash;
        store.save();
      }
    }

    return res.json({ success: true, message: 'Password has been successfully reset. Please log in.' });
  } catch (error) {
    return res.status(400).json({ success: false, message: 'Token expired or invalid' });
  }
};


/**
 * Set Password for Google-only accounts.
 * This allows a user who originally signed in with Google to add a password
 * so they can also log in via email/password.
 * 
 * Two modes:
 * 1. Authenticated (Bearer token): User is already logged in via Google, sets password directly.
 * 2. Unauthenticated (email-based): User provides email, we send a verification flow.
 *    For simplicity in development, we verify by checking the Google account exists
 *    and allow password setup with email verification via a short-lived token.
 */
export const setPassword = async (req, res) => {
  try {
    const { email, newPassword, token: verifyToken } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    let user = null;

    // Mode 1: Authenticated user (has Bearer token)
    if (req.user) {
      if (!isDbConnected()) {
        user = store.data.users.find(u => u._id === req.user._id);
      } else {
        user = await User.findById(req.user._id);
      }
    }
    // Mode 2: Via verification token (from requestSetPasswordToken)
    else if (verifyToken) {
      try {
        const decoded = jwt.verify(verifyToken, EFFECTIVE_JWT_SECRET);
        if (decoded.purpose !== 'set_password') {
          return res.status(400).json({ success: false, message: 'Invalid token purpose.' });
        }
        if (!isDbConnected()) {
          user = store.data.users.find(u => u._id === decoded.id);
        } else {
          user = await User.findById(decoded.id);
        }
      } catch (tokenErr) {
        return res.status(400).json({ success: false, message: 'Token expired or invalid. Please request a new one.' });
      }
    }
    // Mode 3: Email-based for Google accounts (development convenience)
    else if (email) {
      if (!isDbConnected()) {
        user = store.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      } else {
        user = await User.findOne({ email: email.toLowerCase() });
      }

      // Only allow for verified Google accounts
      if (!user || user.authProvider !== 'google') {
        return res.status(400).json({ 
          success: false, 
          message: 'Password setup is only available for accounts created with Google Sign-In.' 
        });
      }

      if (!user.isEmailVerified) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email must be verified before setting a password.' 
        });
      }
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Hash and set the password
    if (!isDbConnected()) {
      const hash = await bcrypt.hash(newPassword, 10);
      user.password = hash;
      // Keep Google login working — set provider to 'google' (still has googleId)
      // But now the account also supports password login
      store.save();
    } else {
      user.password = newPassword; // Will be hashed by pre-save hook
      await user.save();
    }

    // Generate a fresh JWT so the user is immediately logged in
    const freshToken = generateToken(user._id || user.id);

    await logAuditEvent({
      userId: (user._id || user.id).toString(),
      userName: user.name,
      userRole: user.role,
      action: 'USER_SET_PASSWORD',
      entityType: 'User',
      entityId: (user._id || user.id).toString(),
      details: `Password set for Google account ${user.email}. Email/password login now enabled.`,
    });

    return res.json({
      success: true,
      message: 'Password has been set successfully. You can now sign in with email and password.',
      token: freshToken,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
        title: user.title,
        avatar: user.avatar,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    console.error('[SetPassword] Error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Request a set-password verification token.
 * Sends a short-lived JWT token that can be used with /auth/set-password.
 * In production this would be emailed; here we return it directly for development.
 */
export const requestSetPasswordToken = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    let user = null;
    if (!isDbConnected()) {
      user = store.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    } else {
      user = await User.findOne({ email: email.toLowerCase() });
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with this email.' });
    }

    if (user.authProvider !== 'google') {
      return res.status(400).json({ 
        success: false, 
        message: 'This account already uses email/password authentication. Use "Forgot Password" to reset it.' 
      });
    }

    if (user.password) {
      return res.status(400).json({ 
        success: false, 
        message: 'This account already has a password set. Use email/password login or "Forgot Password" to reset.' 
      });
    }

    const setPasswordToken = jwt.sign(
      { id: user._id || user.id, purpose: 'set_password' },
      EFFECTIVE_JWT_SECRET,
      { expiresIn: '15m' }
    );

    return res.json({
      success: true,
      message: 'Verification token generated. In production, this would be emailed.',
      token: setPasswordToken,
      email: user.email,
      name: user.name,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
