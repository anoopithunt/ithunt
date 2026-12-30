import 'dotenv/config';

if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET.trim()) < 32) {
  process.env.JWT_SECRET = 'ithunt_super_secure_jwt_secret_2026';
}
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import { connectMongo, isMongoConnected, getMongoDbName, isAtlas, getLastMongoError, getActiveMaskedUri } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import employeeWorkforceRoutes from './routes/employee-workforce.routes.js';
import admissionsRoutes from './routes/admissions.routes.js';
import studentsRoutes from './routes/students.routes.js';
import nielitRoutes from './routes/nielit.routes.js';
import careersRoutes from './routes/careers.routes.js';
import internshipsRoutes from './routes/internships.routes.js';
import eventsRoutes from './routes/events.routes.js';
import reviewsRoutes from './routes/reviews.routes.js';
import feesRoutes from './routes/fees.routes.js';
import certificatesRoutes from './routes/certificates.routes.js';
import projectsRoutes from './routes/projects.routes.js';
import contactRoutes from './routes/contact.routes.js';
import adminRoutes from './routes/admin.routes.js';
import coursesRoutes from './routes/courses.routes.js';
import festivalRoutes from './routes/festival.routes.js';
import { hasValidJwtSecret, optionalAuth } from './middleware/auth.js';
import { enforceRoleSectionPermission } from './middleware/rolePermissions.js';

const app = express();
const PORT = process.env.BACKEND_PORT || process.env.PORT || 3000;
app.set('trust proxy', process.env.VERCEL ? 1 : false);
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5500,http://localhost:5501,http://localhost:5173,https://ithunt.vercel.app')
  .split(',').map(origin => origin.trim()).filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  if (/^https:\/\/[a-zA-Z0-9._-]+\.vercel\.app$/.test(origin)) return true;
  return false;
};

app.use(cors({
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  });
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    if (!req.path.includes('/health')) {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${res.statusCode} (${Date.now() - start}ms)`);
    }
  });
  next();
});

export async function ensureDbConnected() {
  if (isMongoConnected()) return;
  try { await connectMongo(); } catch (error) { console.warn('[DB] Initialization:', error.message); }
}

const healthHandler = async (req, res) => {
  let dbErr = null;
  try { await connectMongo(); } catch (error) { dbErr = error.message; }
  res.status(isMongoConnected() ? 200 : 503).json({
    success: isMongoConnected(),
    status: isMongoConnected() ? 'ONLINE' : 'DEGRADED',
    service: 'IT HUNT Backend API Engine',
    version: '2.2.2-atlas',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
    database: {
      name: getMongoDbName(),
      connected: isMongoConnected(),
      readyState: mongoose.connection?.readyState,
      type: isAtlas() ? 'MongoDB Atlas Cloud' : 'MongoDB',
      mode: isMongoConnected() ? 'CONNECTED' : 'STANDBY',
      lastError: process.env.NODE_ENV === 'development' ? (getLastMongoError() || dbErr) : undefined
    },
    authentication: {
      jwtSecretConfigured: hasValidJwtSecret()
    },
    endpoints: ['/api/admissions', '/api/students', '/api/courses', '/api/events', '/api/nielit-projects', '/api/careers/applications', '/api/internships/applications', '/api/events/rsvps', '/api/reviews', '/api/fees', '/api/certificates', '/api/projects', '/api/contact', '/api/auth/login', '/api/auth/forgot-password', '/api/auth/reset-password', '/api/admin/stats', '/api/festival-wish']
  });
};

app.get(['/api/health', '/health', '/api'], healthHandler);
app.get('/', (req, res) => res.json({ message: 'IT HUNT MERN & AI Backend API Server', status: 'Running', docs: '/api/health' }));

app.use('/api', async (req, res, next) => {
  if (!isMongoConnected()) await ensureDbConnected();
  if (!isMongoConnected()) {
    res.set('Retry-After', '2');
    return res.status(503).json({
      success: false,
      message: 'Database is temporarily unavailable. Please try again shortly.'
    });
  }
  next();
});

app.use('/api', optionalAuth, enforceRoleSectionPermission);
app.use('/api/auth', authRoutes);
app.use('/api/employee-workforce', employeeWorkforceRoutes);
app.use('/api/admissions', admissionsRoutes);
app.use('/api/students', studentsRoutes);
app.use(['/api/nielit-projects', '/api/nielit'], nielitRoutes);
app.use('/api/careers', careersRoutes);
app.use('/api/internships', internshipsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/fees', feesRoutes);
app.use('/api/certificates', certificatesRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/festival-wish', festivalRoutes);
app.use('/api/festivals', festivalRoutes);
app.use('/api/users', authRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: `API route not found: ${req.method} ${req.originalUrl}` }));
app.use((error, req, res, next) => {
  console.error('[API]', error);
  if (res.headersSent) return next(error);
  res.status(error.status || 500).json({ success: false, message: process.env.NODE_ENV === 'development' ? error.message : 'Internal Server Error' });
});

process.on('unhandledRejection', reason => console.warn('[API] Unhandled rejection:', reason?.message || reason));

async function startServer() {
  await ensureDbConnected();
  app.listen(PORT, '0.0.0.0', () => console.log(`IT HUNT API listening on port ${PORT}`));
}

if (!process.env.VERCEL) startServer().catch(error => { console.error('[API] Startup failed:', error); process.exit(1); });

export default app;
