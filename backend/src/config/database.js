
import mysql from 'mysql2/promise';
import fs from 'node:fs';

const caCertificatePath =
  process.env.DB_SSL_CA_PATH ||
  new URL('../../certs/ca.pem', import.meta.url);

const caCertificate = fs.readFileSync(caCertificatePath);

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 4000),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  ssl: {
    ca: caCertificate,
    minVersion: 'TLSv1.2'
  },

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: 'Z',
  decimalNumbers: true
});

export async function testConnection() {
  const connection = await pool.getConnection();

  try {
    await connection.ping();
    console.log('TiDB Cloud connected successfully!');
  } finally {
    connection.release();
  }
}
