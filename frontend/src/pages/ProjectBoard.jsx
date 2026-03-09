import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  closestCorners,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { projects as projectsApi, tasks as tasksApi } from '../api/client';
import { useSocket } from '../hooks/useSocket';
import KanbanColumn from '../components/KanbanColumn';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import './ProjectBoard.css';

const STATUSES = ['backlog', 'todo', 'in_progress', 'in_review', 'done'];
const STATUS_LABELS = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  in_review: 'In Review',
  done: 'Done',
};

export default function ProjectBoard() {
  const { workspaceId, projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const socket = useSocket();

  const loadProject = useCallback(() => {
    projectsApi.get(projectId).then(setProject).catch(() => setProject(null));
  }, [projectId]);

  const loadTasks = useCallback(() => {
    tasksApi.list(projectId).then(setTasks).catch(() => setTasks([]));
  }, [projectId]);

  useEffect(() => {
    loadProject();
    loadTasks();
  }, [loadProject, loadTasks]);

  useEffect(() => {
    if (!projectId) return;
    socket.joinProject(projectId);
    const unCreated = socket.onTaskCreated(({ projectId: pId, task }) => {
      if (pId === projectId) setTasks((prev) => [...prev.filter((t) => t._id !== task._id), task]);
    });
    const unUpdated = socket.onTaskUpdated(({ projectId: pId, task }) => {
      if (pId === projectId) setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
    });
    const unMoved = socket.onTaskMoved(({ projectId: pId, task }) => {
      if (pId === projectId) setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
    });
    const unDeleted = socket.onTaskDeleted(({ projectId: pId, taskId }) => {
      if (pId === projectId) setTasks((prev) => prev.filter((t) => t._id !== taskId));
    });
    setLoading(false);
    return () => {
      socket.leaveProject(projectId);
      unCreated();
      unUpdated();
      unMoved();
      unDeleted();
    };
  }, [projectId, socket]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragStart = (event) => setActiveId(event.active.id);
  const handleDragEnd = (event) => setActiveId(null);

  const handleDragOver = async (event) => {
    const { active, over } = event;
    if (!over) return;
    const taskId = active.id;
    const overId = over.id;
    const task = tasks.find((t) => t._id === taskId);
    if (!task) return;
    let newStatus = task.status;
    if (typeof overId === 'string' && STATUSES.includes(overId)) {
      newStatus = overId;
    } else {
      const overTask = tasks.find((t) => t._id === overId);
      if (overTask) newStatus = overTask.status;
    }
    if (newStatus === task.status) return;
    try {
      const updated = await tasksApi.move(taskId, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
      socket.emitTaskMoved(projectId, updated);
    } catch (_) {}
  };

  const handleTaskCreated = (task) => {
    setTasks((prev) => [...prev, task]);
    socket.emitTaskCreated(projectId, task);
    setShowTaskForm(false);
  };

  const handleTaskUpdated = (task) => {
    setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
    socket.emitTaskUpdated(projectId, task);
    setEditingTask(null);
  };

  const handleTaskDeleted = (taskId) => {
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
    socket.emitTaskDeleted(projectId, taskId);
    setEditingTask(null);
  };

  const tasksByStatus = (status) => tasks.filter((t) => t.status === status);
  const activeTask = activeId ? tasks.find((t) => t._id === activeId) : null;

  if (loading || !project) {
    return (
      <div className="board-loading">
        {loading ? 'Loading…' : 'Project not found'}
      </div>
    );
  }

  return (
    <div className="project-board">
      <header className="board-header">
        <button type="button" className="board-back" onClick={() => navigate('/')}>
          ← Dashboard
        </button>
        <h1 className="board-title">{project.name}</h1>
        <button type="button" className="btn-primary" onClick={() => setShowTaskForm(true)}>
          Add task
        </button>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
      >
        <div className="board-columns">
          {STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              id={status}
              title={STATUS_LABELS[status]}
              tasks={tasksByStatus(status)}
              onEditTask={setEditingTask}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="task-card overlay">
              <span className="task-card-title">{activeTask.title}</span>
              {activeTask.priority && (
                <span className={`task-priority ${activeTask.priority}`}>{activeTask.priority}</span>
              )}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {showTaskForm && (
        <TaskForm
          projectId={projectId}
          onSave={handleTaskCreated}
          onClose={() => setShowTaskForm(false)}
        />
      )}
      {editingTask && (
        <TaskForm
          projectId={projectId}
          task={editingTask}
          onSave={handleTaskUpdated}
          onDelete={handleTaskDeleted}
          onClose={() => setEditingTask(null)}
        />
      )}
    </div>
  );
}
