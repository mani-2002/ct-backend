import { Router } from 'express';
import { z } from 'zod';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as devices from '../services/device.service.js';

const router = Router();
router.use(auth);

// Register new device
const createSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  status: z.enum(['active', 'inactive']).default('active')
});
router.post('/', validate(createSchema), async (req, res, next) => {
  try {
    const d = await devices.createDevice(req.user._id, req.body);
    res.json({ success: true, device: formatDevice(d) });
  } catch (e) {
    next(e);
  }
});

// List devices with filtering
const listSchema = z.object({
  type: z.string().optional(),
  status: z.enum(['active', 'inactive']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional()
});
router.get('/', validate(listSchema, 'query'), async (req, res, next) => {
  try {
    const { items, total, page, limit } = await devices.listDevices(req.user._id, req.query);
    res.json({ success: true, total, page, limit, devices: items.map(formatDevice) });
  } catch (e) {
    next(e);
  }
});

// Update device
const updateSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.string().min(1).optional(),
  status: z.enum(['active', 'inactive']).optional()
});
router.patch('/:id', validate(updateSchema), async (req, res, next) => {
  try {
    const d = await devices.updateDevice(req.user._id, req.params.id, req.body);
    res.json({ success: true, device: formatDevice(d) });
  } catch (e) {
    next(e);
  }
});

// Delete device
router.delete('/:id', async (req, res, next) => {
  try {
    await devices.deleteDevice(req.user._id, req.params.id);
    res.json({ success: true });
  } catch (e) {
    next(e);
  }
});

// Heartbeat
const hbSchema = z.object({
  status: z.enum(['active', 'inactive'])
});
router.post('/:id/heartbeat', validate(hbSchema), async (req, res, next) => {
  try {
    const d = await devices.heartbeat(req.user._id, req.params.id, req.body);
    res.json({
      success: true,
      message: 'Device heartbeat recorded',
      last_active_at: d.last_active_at.toISOString()
    });
  } catch (e) {
    next(e);
  }
});

function formatDevice(d) {
  return {
    id: d._id.toString(),
    name: d.name,
    type: d.type,
    status: d.status,
    last_active_at: d.last_active_at,
    owner_id: d.owner_id.toString()
  };
}

export default router;
