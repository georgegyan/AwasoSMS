const request = require('supertest');
const app = require('../app');
const db = require('../config/db');

describe('Fees API', () => {
  const agent = request.agent(app);
  let feeId, paymentId;

  beforeAll(async () => {
    // login as admin
    await agent.post('/auth/login').type('form').send({ username: process.env.ADMIN_USER || 'admin', password: process.env.ADMIN_PASS || 'admin123' });
  });

  it('POST /api/fees should create a fee (admin)', async () => {
    // ensure a class exists to attach the fee to
    let classId = null;
    const classes = await new Promise((resolve, reject) => db.query('SELECT id FROM classes LIMIT 1', (err, r) => err ? reject(err) : resolve(r)));
    if (classes && classes.length > 0) classId = classes[0].id;
    else {
      const ins = await new Promise((resolve, reject) => db.query("INSERT INTO classes (name) VALUES ('Default Class')", (err, r) => err ? reject(err) : resolve(r)));
      classId = ins.insertId;
    }

    const res = await agent.post('/api/fees').send({ class_id: classId, term: '1st Term', amount: 200 });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    feeId = res.body.id;
  });

  it('GET /api/fees should list fees', async () => {
    const res = await request(app).get('/api/fees');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBeTruthy();
  });

  it('POST /api/fees/pay should record a payment', async () => {
    // create a temporary student if none exists
    const rows = await new Promise((resolve, reject) => db.query('SELECT id FROM students LIMIT 1', (err, r) => err ? reject(err) : resolve(r)));
    let studentId = rows && rows.length > 0 ? rows[0].id : null;
    if (!studentId) {
      const ins = await new Promise((resolve, reject) => db.query("INSERT INTO students (first_name,last_name,enrollment_date) VALUES ('Pay','Test',CURDATE())", (err, r) => err ? reject(err) : resolve(r)));
      studentId = ins.insertId;
    }

    const res = await agent.post('/api/fees/pay').send({ student_id: studentId, amount_paid: 100 });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('payment_id');
    paymentId = res.body.payment_id;
  });

  it('GET /api/fees/receipt/:payment_id should return a PDF', async () => {
    const res = await agent.get(`/api/fees/receipt/${paymentId}`);
    expect(res.statusCode).toBe(200);
    const ct = res.headers['content-type'] || res.headers['Content-Type'];
    expect(ct).toBeDefined();
    expect(ct).toMatch(/application\/pdf/);
  });
});

afterAll(async () => {
  try {
    if (app && typeof app.close === 'function') await app.close();
    else if (db && typeof db.close === 'function') await db.close();
  } catch (err) {}
});
