import cors from 'cors';
import express from 'express';
import eventRoutes from './routes/eventRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
  app.use(express.json({ limit: '100kb' }));
  app.get('/api/health', (req, res) => res.json({ success: true, message: 'API is running' }));
  app.use('/api/events', eventRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

