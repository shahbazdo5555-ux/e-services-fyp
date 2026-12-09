import jwt from 'jsonwebtoken';
import { pool } from '../config/database.js';
export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.accessToken || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null);
    if (!token) return res.status(401).json({ success:false, message:'Authentication required' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const [rows] = await pool.execute('SELECT user_id, name, email, phone, account_status FROM users WHERE user_id=?', [payload.userId]);
    if (!rows.length || rows[0].account_status !== 'active') return res.status(401).json({ success:false, message:'Account unavailable' });
    req.user = { ...rows[0], role: payload.role };
    next();
  } catch { return res.status(401).json({ success:false, message:'Invalid or expired token' }); }
}
