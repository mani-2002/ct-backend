import { Log } from '../models/Log.js';
import { Device } from '../models/Device.js';
import mongoose from 'mongoose';

export async function appendLog(ownerId, deviceId, { event, value = null }) {
  const device = await Device.findOne({ _id: deviceId, owner_id: ownerId });
  if (!device) throw Object.assign(new Error('Device not found'), { status: 404 });
  const log = await Log.create({ device_id: deviceId, event, value });
  return log;
}

export async function getLogs(ownerId, deviceId, { limit = 10 }) {
  const device = await Device.findOne({ _id: deviceId, owner_id: ownerId });
  if (!device) throw Object.assign(new Error('Device not found'), { status: 404 });
  const logs = await Log.find({ device_id: deviceId }).sort({ timestamp: -1 }).limit(limit);
  return logs;
}

export async function getUsage(ownerId, deviceId, { range = '24h' }) {
  const device = await Device.findOne({ _id: deviceId, owner_id: ownerId });
  if (!device) throw Object.assign(new Error('Device not found'), { status: 404 });

  const hours = parseRange(range); // e.g. "24h" -> 24
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);

  const agg = await Log.aggregate([
    { $match: { device_id: new mongoose.Types.ObjectId(deviceId), timestamp: { $gte: since } } },
    { $match: { event: 'units_consumed' } },
    { $group: { _id: null, total: { $sum: '$value' } } }
  ]);

  const total = agg[0]?.total || 0;
  return { device_id: deviceId, total_units_last_24h: total, range_hours: hours };
}

function parseRange(r) {
  const m = /^(\d+)\s*h$/i.exec(r);
  if (m) return parseInt(m[1], 10);
  return 24;
}
