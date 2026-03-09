import Workspace from '../models/Workspace.js';

export const requireWorkspaceMember = async (req, res, next) => {
  const workspaceId = req.params.workspaceId || req.body.workspace;
  if (!workspaceId) return res.status(400).json({ message: 'Workspace required' });
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) return res.status(404).json({ message: 'Workspace not found' });
  const isMember = workspace.members.some(
    (m) => m.user.toString() === req.user._id.toString()
  );
  if (!isMember) return res.status(403).json({ message: 'Access denied to workspace' });
  req.workspace = workspace;
  next();
};
