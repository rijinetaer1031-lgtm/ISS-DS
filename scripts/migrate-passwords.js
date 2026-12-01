'use strict';
// One-time migration: re-hash any legacy non-bcrypt passwords so login can be bcrypt-only.
// Run BEFORE deploying the updated routes/auth.js:   node scripts/migrate-passwords.js
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

(async () => {
  const { rows } = await pool.query("SELECT id, username, password_hash FROM UserAccount WHERE password_hash NOT LIKE '$2%'");
  for (const u of rows) {
    await pool.query('UPDATE UserAccount SET password_hash = $1 WHERE id = $2', [await bcrypt.hash(u.password_hash, 10), u.id]);
    console.log(`Re-hashed: ${u.username}`);
  }
  console.log(`Done. Migrated ${rows.length} account(s).`);
  await pool.end();
})().catch((err) => { console.error('Migration failed:', err.message); process.exit(1); });
