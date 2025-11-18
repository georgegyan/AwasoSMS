const request = require('supertest');
const app = require('../app');
const db = require('../config/db');

describe('Auth routes', () => {
  it('GET /auth/login should return 200', async () => {
    const res = await request(app).get('/auth/login');
    expect(res.statusCode).toBe(200);
    expect(res.text).toMatch(/login/i);
  });

  it('POST /auth/login with seeded admin should redirect to admin dashboard', async () => {
    const agent = request.agent(app);
    const res = await agent
      .post('/auth/login')
      .type('form')
      .send({ username: process.env.ADMIN_USER || 'admin', password: process.env.ADMIN_PASS || 'admin123' });

    // Expect redirect (302) to admin dashboard
    expect([302, 301]).toContain(res.statusCode);
    // location header should include /admin or redirect target
    const loc = res.headers.location || '';
    expect(loc).toMatch(/admin|dashboard/i);
  }, 10000);
});

afterAll(async () => {
  // close DB connection to allow Jest to exit
  try {
    // Prefer app.close if available to also close session store
    if (app && typeof app.close === 'function') {
      await app.close();
    } else if (db && typeof db.close === 'function') {
      await db.close();
    } else if (db && typeof db.end === 'function') {
      // fallback
      await new Promise((res, rej) => db.end(err => (err ? rej(err) : res())));
    }
  } catch (err) {
    // ignore errors during shutdown
  }
});
