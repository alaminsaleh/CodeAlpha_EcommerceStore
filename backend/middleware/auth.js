import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Is this email an admin? (set ADMIN_EMAIL in .env, more than one: separate with commas)
export const isAdminEmail = (email) =>
  (process.env.ADMIN_EMAIL || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .includes((email || '').toLowerCase());

// Checks the token sent as "Authorization: Bearer <token>"
export default function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
  if (!token) return res.status(401).json({ message: 'Please log in' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token, log in again' });
  }
}

// Use after protect: only admins can continue
export async function adminOnly(req, res, next) {
  const user = await User.findById(req.userId);
  if (!user || !isAdminEmail(user.email)) return res.status(403).json({ message: 'Admins only' });
  next();
}