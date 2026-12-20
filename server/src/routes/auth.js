import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import auth from '../middleware/auth.js';

const router = Router();
const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const role = ['tester', 'developer'].includes(req.body.role) ? req.body.role : 'tester';

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (name.length > 60) return res.status(400).json({ message: 'Name must be 60 characters or fewer' });
  if (!emailPattern.test(email) || email.length > 254) {
    return res.status(400).json({ message: 'Enter a valid email address' });
  }
  if (password.length < 8 || password.length > 72) {
    return res.status(400).json({ message: 'Password must contain 8 to 72 characters' });
  }

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role });
  return res.status(201).json({
    token: tokenFor(user._id),
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  return res.json({
    token: tokenFor(user._id),
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

router.get('/me', auth, async (req, res) => res.json({ user: req.user }));
export default router;
