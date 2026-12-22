import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';

if (isProduction && !process.env.JWT_ACCESS_SECRET && !process.env.JWT_SECRET) {
  console.warn('⚠️ [Config] JWT_ACCESS_SECRET (or JWT_SECRET) is not set; using ephemeral secret for this process.');
}
if (isProduction && !process.env.JWT_REFRESH_SECRET) {
  console.warn('⚠️ [Config] JWT_REFRESH_SECRET is not set; using ephemeral secret for this process.');
}

export const ENV = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
  NODE_ENV,
  MONGODB_URI: process.env.MONGODB_URI || '',
  CORS_ORIGIN: process.env.CORS_ORIGIN || (isProduction ? 'https://spotpicx.me,https://www.spotpicx.me' : '*'),

  // JWT Authentication Secrets & Expiries
  JWT_ACCESS_SECRET:
    process.env.JWT_ACCESS_SECRET ||
    process.env.JWT_SECRET ||
    crypto.randomBytes(32).toString('hex'),
  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET || crypto.randomBytes(32).toString('hex'),
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  API_PREFIX: '/api/v1',

  // Production Canonical Site URL
  SITE_URL: process.env.SITE_URL || process.env.APP_URL || process.env.FRONTEND_URL || 'https://spotpicx.me',
};
