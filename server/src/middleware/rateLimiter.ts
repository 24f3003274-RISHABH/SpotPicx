import { Request, Response, NextFunction } from 'express';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

interface RateLimiterOptions {
  windowMs: number;
  maxLimit: number;
  message?: string;
}

const allBuckets: Map<string, RateLimitRecord>[] = [];

/**
 * Clean up expired rate limit entries periodically without keeping the event loop open.
 */
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const bucket of allBuckets) {
    for (const [key, record] of bucket.entries()) {
      if (now > record.resetTime) {
        bucket.delete(key);
      }
    }
  }
}, 60000);

if (typeof cleanupTimer.unref === 'function') {
  cleanupTimer.unref();
}

/**
 * Factory for isolated sliding-window in-memory rate limiters.
 */
export const createRateLimiter = ({
  windowMs,
  maxLimit,
  message = 'Too many requests. Please slow down and try again shortly.',
}: RateLimiterOptions) => {
  const bucket: Map<string, RateLimitRecord> = new Map();
  allBuckets.push(bucket);

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown-client';
    const now = Date.now();

    const record = bucket.get(ip);

    if (!record || now > record.resetTime) {
      bucket.set(ip, {
        count: 1,
        resetTime: now + windowMs,
      });
      res.setHeader('X-RateLimit-Limit', maxLimit);
      res.setHeader('X-RateLimit-Remaining', maxLimit - 1);
      return next();
    }

    if (record.count >= maxLimit) {
      res.status(429).json({
        success: false,
        message,
      });
      return;
    }

    record.count += 1;
    res.setHeader('X-RateLimit-Limit', maxLimit);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxLimit - record.count));
    next();
  };
};

/**
 * Authentication route rate limiter (preserves original exported signature)
 */
export const authRateLimiter = (windowMs: number = 60000, maxLimit: number = 30) =>
  createRateLimiter({
    windowMs,
    maxLimit,
    message: 'Too many authentication attempts. Please slow down and try again shortly.',
  });

/**
 * Public API baseline limiter (generous for real browsing sessions)
 */
export const publicApiLimiter = createRateLimiter({
  windowMs: 60000,
  maxLimit: 180,
  message: 'Too many requests from this network. Please retry shortly.',
});

/**
 * AI / expensive inference endpoints limiter
 */
export const aiLimiter = createRateLimiter({
  windowMs: 60000,
  maxLimit: 12,
  message: 'AI query limit reached. Please wait a minute before trying again.',
});

/**
 * Search & submission limiter
 */
export const submissionLimiter = createRateLimiter({
  windowMs: 60000,
  maxLimit: 20,
  message: 'Too many submissions in a short window. Please wait briefly.',
});
