import request from 'supertest';
import app from '../src/app.js';
import { connectDB } from '../src/db/connection.js';
import mongoose from 'mongoose';

beforeAll(async () => {
  await connectDB();
  await mongoose.connection.db.dropDatabase();
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe('Auth', () => {
  it('should signup and login', async () => {
    const sig = await request(app).post('/auth/signup').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'SecurePass123',
      role: 'user'
    });
    expect(sig.status).toBe(200);
    expect(sig.body.success).toBe(true);

    const log = await request(app).post('/auth/login').send({
      email: 'john@example.com',
      password: 'SecurePass123'
    });
    expect(log.status).toBe(200);
    expect(log.body.token).toBeTruthy();
    expect(log.body.user.email).toBe('john@example.com');
  });
});
