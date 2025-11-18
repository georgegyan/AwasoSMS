// config/db.js
const mysql = require('mysql2');
require('dotenv').config();

// Create the connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'awasouser',
  password: process.env.DB_PASSWORD || 'awasopass',
  database: process.env.DB_NAME || 'school',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Export the promise-based pool
const promisePool = pool.promise();

promisePool.getConnection()
  .then(() => console.log('MySQL connected successfully!'))
  .catch(err => console.error('MySQL connection error:', err.message));

module.exports = promisePool;
