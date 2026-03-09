import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export default function TaskCard({ task, onEdit }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`task-card ${isDragging ? 'dragging' : ''}`}
      {...attributes}
      {...listeners}
      onClick={() => onEdit(task)}
      onKeyDown={(e) => e.key === 'Enter' && onEdit(task)}
      role="button"
      tabIndex={0}
    >
      <span className="task-card-title">{task.title}</span>
      <div className="task-card-meta">
        {task.priority && (
          <span className={`task-priority task-priority-${task.priority}`}>{task.priority}</span>
        )}
        {task.assignee && (
          <span className="task-assignee">{task.assignee.name}</span>
        )}
      </div>
    </div>
  );
}
