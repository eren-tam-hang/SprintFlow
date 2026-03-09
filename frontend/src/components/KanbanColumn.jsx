import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';

export default function KanbanColumn({ id, title, tasks, onEditTask }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`board-column ${isOver ? 'droppable' : ''}`}
    >
      <div className="board-column-header">
        <span className="board-column-title">{title}</span>
        <span className="board-column-count">{tasks.length}</span>
      </div>
      <SortableContext items={tasks.map((t) => t._id)} strategy={verticalListSortingStrategy}>
        <div className="board-column-list">
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} onEdit={onEditTask} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}
