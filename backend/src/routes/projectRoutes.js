import { body } from 'express-validator';
import {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';
import { requireWorkspaceMember } from '../middleware/workspaceAuth.js';

const projectValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('description').optional().trim(),
];

export default (router) => {
  router.use(protect);
  router.get('/workspaces/:workspaceId/projects', requireWorkspaceMember, getProjects);
  router.get('/projects/:projectId', getProject);
  router.post('/workspaces/:workspaceId/projects', requireWorkspaceMember, projectValidation, createProject);
  router.patch('/projects/:projectId', updateProject);
  router.delete('/projects/:projectId', deleteProject);
};
