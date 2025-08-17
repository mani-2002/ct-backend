import request from 'supertest';
import app from '../src/app.js';
import mongoose from 'mongoose';

let token = '';

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/curvvtech_test');
  await mongoose.connection.db.dropDatabase();

  await request(app).post('/auth/signup').send({
    name: 'A',
    email: 'a@example.com',
    password: 'Password123'
  });
  const login = await request(app).post('/auth/login').send({
    email: 'a@example.com',
    password: 'Password123'
  });
  token = login.body.token;
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe('Devices flow', () => {
  let deviceId;
  it('create device', async () => {
    const r = await request(app)
      .post('/devices')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Living Room Light', type: 'light', status: 'active' });
    expect(r.status).toBe(200);
    deviceId = r.body.device.id;
  });

  it('list devices', async () => {
    const r = await request(app).get('/devices').set('Authorization', `Bearer ${token}`);
    expect(r.status).toBe(200);
    expect(r.body.devices.length).toBeGreaterThan(0);
  });

  it('heartbeat', async () => {
    const r = await request(app)
      .post(`/devices/${deviceId}/heartbeat`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'active' });
    expect(r.status).toBe(200);
    expect(r.body.last_active_at).toBeTruthy();
  });

  it('logs + usage', async () => {
    await request(app)
      .post(`/devices/${deviceId}/logs`)
      .set('Authorization', `Bearer ${token}`)
      .send({ event: 'units_consumed', value: 2.5 });

    const logs = await request(app)
      .get(`/devices/${deviceId}/logs?limit=10`)
      .set('Authorization', `Bearer ${token}`);
    expect(logs.status).toBe(200);
    expect(logs.body.logs[0].event).toBe('units_consumed');

    const usage = await request(app)
      .get(`/devices/${deviceId}/usage?range=24h`)
      .set('Authorization', `Bearer ${token}`);
    expect(usage.status).toBe(200);
    expect(typeof usage.body.total_units_last_24h).toBe('number');
  });
});
