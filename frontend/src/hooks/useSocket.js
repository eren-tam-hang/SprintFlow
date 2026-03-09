import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { getToken } from '../api/client';

const SOCKET_URL = import.meta.env.VITE_API_URL || '';

export function useSocket() {
  const socketRef = useRef(null);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    const socket = io(SOCKET_URL, {
      auth: { token },
      path: '/socket.io',
    });
    socketRef.current = socket;
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const joinProject = useCallback((projectId) => {
    socketRef.current?.emit('join:project', projectId);
  }, []);

  const leaveProject = useCallback((projectId) => {
    socketRef.current?.emit('leave:project', projectId);
  }, []);

  const emitTaskCreated = useCallback((projectId, task) => {
    socketRef.current?.emit('task:created', { projectId, task });
  }, []);

  const emitTaskUpdated = useCallback((projectId, task) => {
    socketRef.current?.emit('task:updated', { projectId, task });
  }, []);

  const emitTaskMoved = useCallback((projectId, task) => {
    socketRef.current?.emit('task:moved', { projectId, task });
  }, []);

  const emitTaskDeleted = useCallback((projectId, taskId) => {
    socketRef.current?.emit('task:deleted', { projectId, taskId });
  }, []);

  const onTaskCreated = useCallback((cb) => {
    if (!socketRef.current) return () => {};
    socketRef.current.on('task:created', cb);
    return () => socketRef.current?.off('task:created', cb);
  }, []);

  const onTaskUpdated = useCallback((cb) => {
    if (!socketRef.current) return () => {};
    socketRef.current.on('task:updated', cb);
    return () => socketRef.current?.off('task:updated', cb);
  }, []);

  const onTaskMoved = useCallback((cb) => {
    if (!socketRef.current) return () => {};
    socketRef.current.on('task:moved', cb);
    return () => socketRef.current?.off('task:moved', cb);
  }, []);

  const onTaskDeleted = useCallback((cb) => {
    if (!socketRef.current) return () => {};
    socketRef.current.on('task:deleted', cb);
    return () => socketRef.current?.off('task:deleted', cb);
  }, []);

  return {
    joinProject,
    leaveProject,
    emitTaskCreated,
    emitTaskUpdated,
    emitTaskMoved,
    emitTaskDeleted,
    onTaskCreated,
    onTaskUpdated,
    onTaskMoved,
    onTaskDeleted,
  };
}
