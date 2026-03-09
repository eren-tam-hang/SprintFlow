import Workspace from '../models/Workspace.js';
import { validationResult } from 'express-validator';

const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

export const createWorkspace = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, description } = req.body;
    const base = slugify(name);
    let slug = base;
    let n = 0;
    while (await Workspace.findOne({ slug })) slug = `${base}-${++n}`;
    const workspace = await Workspace.create({
      name,
      description: description || '',
      slug,
      members: [{ user: req.user._id, role: 'owner' }],
    });
    res.status(201).json(workspace);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getWorkspaces = async (req, res) => {
  try {
    const workspaces = await Workspace.find({ 'members.user': req.user._id })
      .populate('members.user', 'name email')
      .sort({ updatedAt: -1 });
    res.json(workspaces);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getWorkspace = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId)
      .populate('members.user', 'name email');
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });
    res.json(workspace);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const inviteMember = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const User = (await import('../models/User.js')).default;
    const { email, role = 'member' } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const workspace = req.workspace;
    if (workspace.members.some((m) => m.user.toString() === user._id.toString())) {
      return res.status(400).json({ message: 'Already a member' });
    }
    workspace.members.push({ user: user._id, role });
    await workspace.save();
    res.json(workspace);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
