require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Support SSL/TLS for managed MySQL providers (Aiven, Amazon RDS with SSL, etc.)
const sslEnabled = (process.env.DB_SSL || 'false').toLowerCase() === 'true';
let ssl;
if (sslEnabled) {
  // Prefer a file path to the CA bundle if provided
  if (process.env.DB_SSL_CA_PATH) {
    try {
      const caPath = path.isAbsolute(process.env.DB_SSL_CA_PATH)
        ? process.env.DB_SSL_CA_PATH
        : path.resolve(process.cwd(), process.env.DB_SSL_CA_PATH);
      ssl = { ca: fs.readFileSync(caPath) };
    } catch (err) {
      console.error('Failed to read DB_SSL_CA_PATH:', err.message);
    }
  } else if (process.env.DB_SSL_CA) {
    // Allow passing the CA cert directly in env (use \n for newlines)
    const ca = process.env.DB_SSL_CA.replace(/\\n/g, '\n');
    ssl = { ca };
  } else {
    // If no CA provided, respect rejectUnauthorized flag (default false)
    const reject = (process.env.DB_SSL_REJECT_UNAUTHORIZED || 'false').toLowerCase() === 'true';
    ssl = { rejectUnauthorized: reject };
  }
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'github_analyzer',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  ...(sslEnabled ? { ssl } : {}),
});

module.exports = pool;
