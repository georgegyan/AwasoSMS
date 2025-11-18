const request = require('supertest');
const app = require('../app');
const db = require('../config/db');

describe('Students API', () => {
  let createdId;
  const agent = request.agent(app);

  beforeAll(async () => {
    // login as admin so we can perform write operations
    const user = process.env.ADMIN_USER || 'admin';
    const pass = process.env.ADMIN_PASS || 'admin123';
    await agent.post('/auth/login').type('form').send({ username: user, password: pass });
  });

  it('GET /api/students should return 200 and an array', async () => {
    const res = await request(app).get('/api/students');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBeTruthy();
  });

  it('POST /api/students should create a student', async () => {
    const payload = {
      first_name: 'Test',
      last_name: 'Student',
      dob: '2010-01-01',
      gender: 'male'
    };
  const res = await agent.post('/api/students').send(payload);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    createdId = res.body.id;
  }, 10000);

  it('GET /api/students/:id should return the created student', async () => {
    const res = await request(app).get(`/api/students/${createdId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('first_name', 'Test');
  });

  it('PUT /api/students/:id should update the student', async () => {
  const res = await agent.put(`/api/students/${createdId}`).send({ last_name: 'Updated' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
  });

  it('DELETE /api/students/:id should remove the student', async () => {
  const res = await agent.delete(`/api/students/${createdId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
  });
});

afterAll(async () => {
  // close app and db
  try {
    if (app && typeof app.close === 'function') await app.close();
    else if (db && typeof db.close === 'function') await db.close();
  } catch (err) {}
});
