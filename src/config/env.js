import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/curvvtech',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  rateLimitPerMinute: Number(process.env.RATE_LIMIT_PER_MINUTE || 100),
  nodeEnv: process.env.NODE_ENV || 'development'
};
