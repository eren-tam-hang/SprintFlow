import express from 'express';
import authRoutes from './authRoutes.js';
import workspaceRoutes from './workspaceRoutes.js';
import projectRoutes from './projectRoutes.js';
import taskRoutes from './taskRoutes.js';

const router = express.Router();
authRoutes(router);
workspaceRoutes(router);
projectRoutes(router);
taskRoutes(router);
export default router;
