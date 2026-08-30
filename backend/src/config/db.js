const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

if (!process.env.DATABASE_URL && !process.env.PGDATABASE) {
  console.error('❌ ERROR: DATABASE_URL is not set in your .env file!');
  console.error('Please create a .env file inside marketplace-mvp/server/.env with:');
  console.error('DATABASE_URL=postgresql://<user>:<password>@127.0.0.1:5432/<dbname>');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

module.exports = pool;
