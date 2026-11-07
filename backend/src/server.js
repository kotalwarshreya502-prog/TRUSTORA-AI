import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import dotenv from 'dotenv';
import multer from 'multer';
import { connectDB } from './config/db.js';
import { ensureBaselineSeeded } from './services/autoSeed.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import campaignRoutes from './routes/campaignRoutes.js';
import knowledgeBaseRoutes from './routes/knowledgeBaseRoutes.js';
import proofCardRoutes from './routes/proofCardRoutes.js';
import intentLockRoutes from './routes/intentLockRoutes.js';
import trustReceiptRoutes from './routes/trustReceiptRoutes.js';
import insightsRoutes from './routes/insightsRoutes.js';
import auditLogRoutes from './routes/auditLogRoutes.js';
import activityLogRoutes from './routes/activityLogRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import demoRoutes from './routes/demoRoutes.js';
import scanRoutes from './routes/scanRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';

dotenv.config();

const app = express();
const DEFAULT_PORT = process.env.PORT || 5001;

// Connect to Database and ensure baseline seeding
connectDB().then((connected) => {
  if (connected) {
    ensureBaselineSeeded();
  }
});

// Middleware — skip body parsers for multipart (Multer handles those)
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://localhost:5177',
  'http://localhost:5178',
  'https://trustora-frontend-es8c.onrender.com',
];
if (process.env.CLIENT_URL) {
  allowedOrigins.push(process.env.CLIENT_URL);
}

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, server-to-server) or matched origins
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*') || origin.endsWith('.onrender.com')) {
      return callback(null, true);
    }
    return callback(null, true); // Dev-friendly fallback
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// CRITICAL: Only run JSON/urlencoded parsers for non-multipart requests.
// express.urlencoded() consumes the raw body stream before Multer can parse it,
// causing Multer to receive an empty/corrupt stream and return a 400 silently.
app.use((req, res, next) => {
  const ct = req.headers['content-type'] || '';
  if (ct.startsWith('multipart/form-data')) {
    return next(); // Let Multer handle multipart exclusively
  }
  express.json({ limit: '50mb' })(req, res, (err) => {
    if (err) return next(err);
    express.urlencoded({ extended: true, limit: '50mb' })(req, res, next);
  });
});

app.use(morgan('dev'));

// Static uploads directory
app.use('/uploads', express.static(path.resolve('uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'TRUSTORA AI Intelligent Brand Governance',
    timestamp: new Date().toISOString(),
    version: '3.2.0',
    tagline: 'Brand content you can prove before you publish.',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/proof-cards', proofCardRoutes);
app.use('/api/intent-lock', intentLockRoutes);
app.use('/api/trust-receipts', trustReceiptRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/audit-logs', auditLogRoutes);
app.use('/api/activity-logs', activityLogRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/demo', demoRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Global Error Handler with Multer Error Handling
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || (err && err.message && err.message.includes('Unsupported file format'))) {
    let clientMessage = err.message;
    if (err.code === 'LIMIT_FIELD_VALUE') {
      clientMessage = 'One of the submitted fields is too large. Please upload the file directly.';
    } else if (err.code === 'LIMIT_FILE_SIZE') {
      clientMessage = 'The uploaded poster file exceeds the 50MB size limit. Please upload an image under 50MB.';
    }
    return res.status(400).json({
      success: false,
      message: clientMessage,
    });
  }
  console.error('[TRUSTORA Server Error]:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Enterprise Server Error',
  });
});

// Start Server with resilient port binding
const startServer = (port) => {
  const server = app.listen(port, () => {
    console.log(`=======================================================`);
    console.log(`🛡️  TRUSTORA AI Backend Server running on Port ${port}`);
    console.log(`🏷️  Tagline: Brand content you can prove before you publish.`);
    console.log(`🌐 API Base: http://localhost:${port}/api`);
    console.log(`⚡ Demo Seed: POST http://localhost:${port}/api/demo/seed`);
    console.log(`=======================================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[TRUSTORA Server] Port ${port} is in use. Retrying on port ${Number(port) + 1}...`);
      startServer(Number(port) + 1);
    } else {
      console.error('[TRUSTORA Server Fatal Error]:', err);
    }
  });
};

startServer(DEFAULT_PORT);

export default app;
