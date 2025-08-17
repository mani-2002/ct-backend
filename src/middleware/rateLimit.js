import { config } from '../config/env.js';

/**
 * In-memory sliding window per user (or IP if unauthenticated).
 * For production, use Redis or a distributed store.
 */
const buckets = new Map();

function keyFromReq(req) {
  if (req.user?._id) return `user:${req.user._id.toString()}`;
  return `ip:${req.ip}`;
}

export function rateLimit(req, res, next) {
  const limit = config.rateLimitPerMinute;
  const key = keyFromReq(req);
  const now = Date.now();
  const windowMs = 60 * 1000;

  let entry = buckets.get(key);
  if (!entry) entry = { timestamps: [] };
  // keep only events within window
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  if (entry.timestamps.length >= limit) {
    return res.status(429).json({ success: false, message: 'Rate limit exceeded' });
  }
  entry.timestamps.push(now);
  buckets.set(key, entry);
  next();
}
