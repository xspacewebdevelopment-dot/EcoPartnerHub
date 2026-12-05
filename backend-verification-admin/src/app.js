import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { ROOT_DIR } from './config/constants.js';
import authRoutes from './routes/authRoutes.js';
import verificationRoutes from './routes/verificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import superAdminRoutes from './routes/superAdminRoutes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(ROOT_DIR, 'public')));

  app.get('/health', (_req, res) => {
    res.status(200).json({ success: true, status: 'ok', service: 'ecohub-backend' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/verification', verificationRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/super-admin', superAdminRoutes);

  app.use((_req, res) => {
    res.status(404).json({ success: false, error: 'Endpoint not found.' });
  });

  app.use((err, _req, res, _next) => {
    const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 400 : 500);
    res.status(status).json({
      success: false,
      error: err.message || 'Internal server error',
      message: err.message || 'Internal server error',
    });
  });

  return app;
}
