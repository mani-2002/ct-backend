import { verifyJwt } from '../utils/jwt.js';
import { User } from '../models/User.js';

export async function auth(req, res, next) {
  try {
    const hdr = req.headers.authorization || '';
    const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, message: 'Missing token' });
    const payload = verifyJwt(token);
    const user = await User.findById(payload.sub).select('_id name email role');
    if (!user) return res.status(401).json({ success: false, message: 'Invalid token' });
    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
}
