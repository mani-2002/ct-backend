import cron from 'node-cron';
import { Device } from '../models/Device.js';

export function scheduleAutoDeactivate() {
  // Every 15 minutes
  cron.schedule('*/15 * * * *', async () => {
    const threshold = new Date(Date.now() - 24 * 60 * 60 * 1000);
    await Device.updateMany(
      { last_active_at: { $lt: threshold }, status: 'active' },
      { $set: { status: 'inactive' } }
    );
  });
}
