import mysql from 'mysql2/promise';
export const pool = mysql.createPool({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME, waitForConnections: true,
  connectionLimit: 10, queueLimit: 0, timezone: 'Z',
  decimalNumbers: true
});
export async function testConnection() {
  const c = await pool.getConnection();
  await c.ping(); c.release();
  console.log('MySQL connected');
}
