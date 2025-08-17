import app from './app.js';
import { connectDB } from './db/connection.js';
import { config } from './config/env.js';
import { scheduleAutoDeactivate } from './jobs/autoDeactivate.js';

(async () => {
  const conn = await connectDB();
  conn.on('error', (e) => console.error('Mongo error', e));
  scheduleAutoDeactivate();
  app.listen(config.port, () => {
    console.log(`API running on http://0.0.0.0:${config.port}`);
  });
})();
