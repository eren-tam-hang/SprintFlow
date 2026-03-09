import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Workspace from '../models/Workspace.js';
import { validationResult } from 'express-validator';

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

export const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password });
    const defaultWorkspace = await Workspace.create({
      name: `${user.name}'s Workspace`,
      slug: `ws-${user._id.toString().slice(-8)}`,
      members: [{ user: user._id, role: 'owner' }],
    });
    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email },
      token: generateToken(user._id),
      defaultWorkspaceId: defaultWorkspace._id,
    });
  } catch (err) {
    const msg = err.message?.includes('ECONNREFUSED') || err.name === 'MongoServerError'
      ? 'Database unavailable. Please start MongoDB (e.g. docker-compose up -d).'
      : err.message;
    res.status(500).json({ message: msg });
  }
};

export const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({
      user: { id: user._id, name: user.name, email: user.email },
      token: generateToken(user._id),
    });
  } catch (err) {
    const msg = err.message?.includes('ECONNREFUSED') || err.name === 'MongoServerError'
      ? 'Database unavailable. Please start MongoDB (e.g. docker-compose up -d).'
      : err.message;
    res.status(500).json({ message: msg });
  }
};

export const getMe = async (req, res) => {
  res.json({ user: req.user });
};
