import { Device } from '../models/Device.js';
import mongoose from 'mongoose';

export async function createDevice(ownerId, { name, type, status = 'active' }) {
  const device = await Device.create({ name, type, status, last_active_at: null, owner_id: ownerId });
  return device;
}

export async function listDevices(ownerId, { type, status, page = 1, limit = 20 }) {
  const query = { owner_id: ownerId };
  if (type) query.type = type;
  if (status) query.status = status;
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Device.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Device.countDocuments(query)
  ]);
  return { items, total, page, limit };
}

export async function updateDevice(ownerId, id, payload) {
  if (!mongoose.isValidObjectId(id)) throw Object.assign(new Error('Invalid id'), { status: 400 });
  const device = await Device.findOneAndUpdate({ _id: id, owner_id: ownerId }, payload, {
    new: true
  });
  if (!device) throw Object.assign(new Error('Device not found'), { status: 404 });
  return device;
}

export async function deleteDevice(ownerId, id) {
  const deleted = await Device.findOneAndDelete({ _id: id, owner_id: ownerId });
  if (!deleted) throw Object.assign(new Error('Device not found'), { status: 404 });
  return true;
}

export async function heartbeat(ownerId, id, { status }) {
  const device = await Device.findOneAndUpdate(
    { _id: id, owner_id: ownerId },
    { status, last_active_at: new Date() },
    { new: true }
  );
  if (!device) throw Object.assign(new Error('Device not found'), { status: 404 });
  return device;
}
