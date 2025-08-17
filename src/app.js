import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { errorHandler } from './middleware/errorHandler.js';
import { rateLimit } from './middleware/rateLimit.js';

import authRoutes from './routes/auth.routes.js';
import deviceRoutes from './routes/devices.routes.js';
import logsRoutes from './routes/logs.routes.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Global rate-limit (per user/IP)
app.use(rateLimit);

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/auth', authRoutes);
app.use('/devices', deviceRoutes);
app.use('/', logsRoutes); // /devices/:id/logs and /devices/:id/usage

app.use(errorHandler);

export default app;
