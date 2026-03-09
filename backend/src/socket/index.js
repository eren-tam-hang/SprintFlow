import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function setupSocket(io) {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name email');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      socket.userId = user._id.toString();
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('join:project', (projectId) => {
      socket.join(`project:${projectId}`);
    });
    socket.on('leave:project', (projectId) => {
      socket.leave(`project:${projectId}`);
    });
    socket.on('task:created', (payload) => {
      socket.to(`project:${payload.projectId}`).emit('task:created', payload);
    });
    socket.on('task:updated', (payload) => {
      socket.to(`project:${payload.projectId}`).emit('task:updated', payload);
    });
    socket.on('task:moved', (payload) => {
      socket.to(`project:${payload.projectId}`).emit('task:moved', payload);
    });
    socket.on('task:deleted', (payload) => {
      socket.to(`project:${payload.projectId}`).emit('task:deleted', payload);
    });
  });
}
