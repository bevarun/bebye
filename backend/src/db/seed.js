const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
require('dotenv').config();

async function seed() {
  const sql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
  try {
    await pool.query(sql);
    console.log('Seed completed successfully');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
