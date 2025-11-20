// Usage:
//   node set-admin-pass.js "NewP@ssw0rd"
// or
//   $env:ADMIN_PASS="NewP@ssw0rd"; node set-admin-pass.js
const bcrypt = require('bcryptjs');
const db = require('./config/db'); // should export promise pool

async function safeSetAdminPassword(plain) {
  if (!plain) throw new Error('Password required as argument or ADMIN_PASS env var.');

  // find a users-like table
  const [tables] = await db.query("SHOW TABLES LIKE '%user%';");
  let usersTable = null;
  if (tables.length) {
    usersTable = Object.values(tables[0])[0]; // first match
  } else {
    // fallback to a common table name
    usersTable = 'users';
  }

  console.log('Using table:', usersTable);

  // get columns
  const [cols] = await db.query(
    "SELECT COLUMN_NAME, COLUMN_KEY FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?",
    [usersTable]
  );
  if (!cols.length) throw new Error(`Table "${usersTable}" not found or has no columns.`);

  const colNames = cols.map(c => c.COLUMN_NAME);
  console.log('Columns found:', colNames.join(', '));

  // common candidate columns for username/email/role/is_admin
  const usernameCandidates = ['username','user_name','login','name','email'];
  const roleCandidates = ['role','user_role'];
  const isAdminCandidates = ['is_admin','admin','isAdmin'];

  const usernameCol = usernameCandidates.find(c => colNames.includes(c));
  const roleCol = roleCandidates.find(c => colNames.includes(c));
  const isAdminCol = isAdminCandidates.find(c => colNames.includes(c));
  const pkCol = cols.find(c => c.COLUMN_KEY === 'PRI')?.COLUMN_NAME || colNames[0];

  // try to locate an admin row
  let adminRow = null;

  // 1) by role column (role='admin')
  if (roleCol) {
    const [rows] = await db.query(`SELECT * FROM \`${usersTable}\` WHERE \`${roleCol}\` = 'admin' LIMIT 1`);
    if (rows.length) adminRow = rows[0];
  }

  // 2) by is_admin boolean/int
  if (!adminRow && isAdminCol) {
    const [rows] = await db.query(`SELECT * FROM \`${usersTable}\` WHERE \`${isAdminCol}\` IN (1,'1',true) LIMIT 1`);
    if (rows.length) adminRow = rows[0];
  }

  // 3) by username == 'admin'
  if (!adminRow && usernameCol) {
    const [rows] = await db.query(`SELECT * FROM \`${usersTable}\` WHERE \`${usernameCol}\` = 'admin' LIMIT 1`);
    if (rows.length) adminRow = rows[0];
  }

  // 4) fallback: take first row
  if (!adminRow) {
    const [rows] = await db.query(`SELECT * FROM \`${usersTable}\` LIMIT 1`);
    if (rows.length) adminRow = rows[0];
  }

  if (!adminRow) throw new Error(`No user rows found in "${usersTable}".`);

  console.log('Found admin candidate. PK column:', pkCol, 'value:', adminRow[pkCol]);

  // determine which password column to update (common names)
  const passCandidates = ['password','pass','passwd','pwd'];
  const passCol = passCandidates.find(c => colNames.includes(c));
  if (!passCol) throw new Error('No password column found (expected password/passwd/pwd).');

  const hash = bcrypt.hashSync(plain, 10);
  const [result] = await db.query(
    `UPDATE \`${usersTable}\` SET \`${passCol}\` = ? WHERE \`${pkCol}\` = ?`,
    [hash, adminRow[pkCol]]
  );

  console.log('Password update OK. Rows affected:', result.affectedRows);
}

const arg = process.argv[2] || process.env.ADMIN_PASS;
safeSetAdminPassword(arg)
  .catch(err => {
    console.error('ERROR:', err.message || err);
    process.exit(1);
  })
  .finally(async () => {
    try { await db.end(); } catch (_) {}
  });