import { Router } from 'express';
import { z } from 'zod';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as logs from '../services/log.service.js';

const router = Router();
router.use(auth);

// Create log entry
const logSchema = z.object({
  event: z.string().min(1),
  value: z.number().optional()
});
router.post('/devices/:id/logs', validate(logSchema), async (req, res, next) => {
  try {
    const l = await logs.appendLog(req.user._id, req.params.id, req.body);
    res.json({
      success: true,
      log: {
        id: l._id.toString(),
        event: l.event,
        value: l.value ?? null,
        timestamp: l.timestamp.toISOString()
      }
    });
  } catch (e) {
    next(e);
  }
});

// Get last N logs
const listSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(10)
});
router.get('/devices/:id/logs', validate(listSchema, 'query'), async (req, res, next) => {
  try {
    const out = await logs.getLogs(req.user._id, req.params.id, req.query);
    res.json({
      success: true,
      logs: out.map((l) => ({
        id: l._id.toString(),
        event: l.event,
        value: l.value ?? null,
        timestamp: l.timestamp.toISOString()
      }))
    });
  } catch (e) {
    next(e);
  }
});

// Aggregated usage
const usageSchema = z.object({
  range: z.string().optional() // e.g. "24h"
});
router.get('/devices/:id/usage', validate(usageSchema, 'query'), async (req, res, next) => {
  try {
    const out = await logs.getUsage(req.user._id, req.params.id, req.query);
    res.json({ success: true, device_id: out.device_id, total_units_last_24h: out.total_units_last_24h });
  } catch (e) {
    next(e);
  }
});

export default router;
