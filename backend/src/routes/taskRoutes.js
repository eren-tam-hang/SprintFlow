import { body } from 'express-validator';
import {
  createTask,
  getTasksByProject,
  updateTask,
  moveTask,
  deleteTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';

const taskValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('project').notEmpty().withMessage('Project is required'),
  body('description').optional().trim(),
  body('status').optional().isIn(['backlog', 'todo', 'in_progress', 'in_review', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('assignee').optional(),
  body('dueDate').optional(),
];

export default (router) => {
  router.use(protect);
  router.get('/projects/:projectId/tasks', getTasksByProject);
  router.post('/tasks', taskValidation, createTask);
  router.patch('/tasks/:taskId', updateTask);
  router.patch('/tasks/:taskId/move', [
    body('status').optional().isIn(['backlog', 'todo', 'in_progress', 'in_review', 'done']),
    body('order').optional().isInt(),
  ], moveTask);
  router.delete('/tasks/:taskId', deleteTask);
};
