import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { randomUUID } from 'crypto';
import { sanitizeMiddleware } from './middleware/sanitize.middleware';
import { publicApiLimiter } from './middleware/rateLimiter';
import { apiV1Routes } from './routes/index';
import { notFoundHandler } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';
import { ENV } from './config/env';

export const createApp = () => {
  const app = express();

  // Trust Render / reverse-proxy headers so req.ip reflects the real client IP
  app.set('trust proxy', 1);

  // Attach lightweight correlation ID for debugging without exposing internals
  app.use((req, res, next) => {
    const incomingId = req.headers['x-request-id'];
    const requestId =
      typeof incomingId === 'string' && incomingId.length > 0 && incomingId.length <= 64
        ? incomingId
        : randomUUID();
    res.setHeader('X-Request-Id', requestId);
    next();
  });

  // Security headers with content security policy configured for development and preview
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );


  if (ENV.NODE_ENV !== 'production') {
    app.get('/api/v1/debug/database', async (_req, res) => {
      try {
        const mongoose = await import('mongoose');

        res.json({
          success: true,
          readyState: mongoose.default.connection.readyState,
          database: mongoose.default.connection.name,
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    });
  }

  // Cross-Origin Resource Sharing with credentials for HTTP-only cookies
  const corsOrigins =
    ENV.CORS_ORIGIN === '*'
      ? true
      : ENV.CORS_ORIGIN.split(',')
          .map((o) => o.trim())
          .filter(Boolean);

  app.use(
    cors({
      origin: corsOrigins,
      credentials: true,
    })
  );

  // Request logging
  if (ENV.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  // Cookie parser for secure HTTP-only refresh tokens
  app.use(cookieParser());

  // Body parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Sanitize inputs to prevent MongoDB injection and XSS
  app.use(sanitizeMiddleware);

  // Baseline rate limiting for API routes
  app.use(ENV.API_PREFIX, publicApiLimiter);

  // API v1 Routes
  app.use(ENV.API_PREFIX, apiV1Routes);

  // Fallback 404 for unhandled API requests
  app.use(`${ENV.API_PREFIX}/*`, notFoundHandler);

  // Global API error handler
  app.use(errorHandler);

  return app;
};
