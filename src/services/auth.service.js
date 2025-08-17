import { User } from '../models/User.js';
import { hashPassword, comparePassword } from '../utils/passwords.js';
import { signJwt } from '../utils/jwt.js';

export async function signup({ name, email, password, role = 'user' }) {
  const exists = await User.findOne({ email });
  if (exists) throw Object.assign(new Error('Email already registered'), { status: 409 });
  const hashed = await hashPassword(password);
  await User.create({ name, email, password: hashed, role });
  return { success: true, message: 'User registered successfully' };
}

export async function login({ email, password }) {
  const user = await User.findOne({ email });
  if (!user) throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  const ok = await comparePassword(password, user.password);
  if (!ok) throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  const token = signJwt({ sub: user._id.toString(), role: user.role });
  return {
    success: true,
    token,
    user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role }
  };
}
