const mysql = require('mysql2');
require('dotenv').config();

// First connect WITHOUT db to auto-create it
const initPool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  waitForConnections: true,
  connectionLimit: 2,
});

const promiseInit = initPool.promise();

async function initDB() {
  try {
    await promiseInit.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``);
    console.log(`✅ Database '${process.env.DB_NAME}' ready`);
  } catch (err) {
    console.error('❌ DB init error:', err.message);
  }
}

initDB();

// Main pool with the database selected
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const promisePool = pool.promise();

module.exports = promisePool;
