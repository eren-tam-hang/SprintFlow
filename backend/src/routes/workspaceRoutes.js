import { body } from 'express-validator';
import {
  createWorkspace,
  getWorkspaces,
  getWorkspace,
  inviteMember,
} from '../controllers/workspaceController.js';
import { protect } from '../middleware/auth.js';
import { requireWorkspaceMember } from '../middleware/workspaceAuth.js';

const workspaceValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('description').optional().trim(),
];

export default (router) => {
  router.use(protect);
  router.get('/workspaces', getWorkspaces);
  router.get('/workspaces/:workspaceId', requireWorkspaceMember, getWorkspace);
  router.post('/workspaces', workspaceValidation, createWorkspace);
  router.post('/workspaces/:workspaceId/invite', requireWorkspaceMember, [
    body('email').isEmail().normalizeEmail(),
    body('role').optional().isIn(['admin', 'member']),
  ], inviteMember);
};
