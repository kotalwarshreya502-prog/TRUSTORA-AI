import express from 'express';
import { register, login, googleAuth, getMe, forgotPassword, resetPassword, setPassword, requestSetPasswordToken } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Optional protect: attaches req.user if valid token, but doesn't reject if missing
const optionalProtect = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.get('/me', protect, getMe);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/set-password', optionalProtect, setPassword);
router.post('/request-set-password-token', requestSetPasswordToken);

export default router;
