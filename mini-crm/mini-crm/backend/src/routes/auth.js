import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { registerValidator, loginValidator } from '../validators/index.js';
import { validationResult } from 'express-validator';
import { signAccessToken, signRefreshToken, verifyRefresh } from '../utils/jwt.js';
import { config } from '../config.js';

const router = express.Router();

router.post('/register', registerValidator, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const { email, name, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(422).json({ message: 'User already exists' });

  const hashed = await bcrypt.hash(password, 12);
  const user = await User.create({ email, name, role: role || 'agent', password: hashed });
  res.status(201).json({ id: user._id, email: user.email, role: user.role, name: user.name });
});

router.post('/login', loginValidator, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });

  const payload = { sub: String(user._id), role: user.role, name: user.name, email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  res
    .cookie('accessToken', accessToken, { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 })
    .cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 24 * 7 })
    .json({ message: 'Logged in', user: payload });
});

router.post('/refresh', async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) return res.status(401).json({ message: 'No refresh token' });
  try {
    const decoded = verifyRefresh(token);
    const payload = { sub: decoded.sub, role: decoded.role, name: decoded.name, email: decoded.email };
    const accessToken = signAccessToken(payload);
    res.cookie('accessToken', accessToken, { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 }).json({ ok: true });
  } catch {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('accessToken').clearCookie('refreshToken').json({ message: 'Logged out' });
});

export default router;
