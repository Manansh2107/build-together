import React, { memo, useState } from 'react';
import { CheckCircle2, Circle, Trash2, User, Edit3, Check, X } from 'lucide-react';
import './TaskCard.css';

export const TaskCard = memo(({ task, onToggleStatus, onDelete, onEdit }) => {
  const { id, title, status, priority, assignee } = task;
  const isCompleted = status === 'completed';
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);
  const [editPriority, setEditPriority] = useState(priority);

  const priorityClass = priority === 'High' ? 'priority-high' : priority === 'Medium' ? 'priority-medium' : 'priority-low';

  const handleSave = (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !onEdit) return;
    onEdit(id, { title: editTitle.trim(), priority: editPriority });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(title);
    setEditPriority(priority);
    setIsEditing(false);
  };

  return (
    <div className={`task-card ${isCompleted ? 'task-completed' : ''}`}>
      <button
        type="button"
        className="task-checkbox"
        onClick={() => onToggleStatus(id)}
        aria-label={isCompleted ? "Mark task incomplete" : "Mark task complete"}
      >
        {isCompleted ? (
          <CheckCircle2 size={20} className="check-icon checked" />
        ) : (
          <Circle size={20} className="check-icon unchecked" />
        )}
      </button>

      {isEditing ? (
        <form onSubmit={handleSave} className="task-edit-form">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="task-edit-input"
            aria-label="Edit task title"
            required
          />
          <select
            value={editPriority}
            onChange={(e) => setEditPriority(e.target.value)}
            className="task-edit-select"
            aria-label="Edit task priority"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <button type="submit" className="task-action-btn task-save-btn" title="Save task" aria-label="Save task">
            <Check size={16} />
          </button>
          <button type="button" className="task-action-btn" onClick={handleCancel} title="Cancel editing" aria-label="Cancel editing">
            <X size={16} />
          </button>
        </form>
      ) : (
        <>
          <div className="task-content">
            <span className={`task-title ${isCompleted ? 'line-through' : ''}`}>
              {title}
            </span>
            <div className="task-meta">
              <span className={`task-priority ${priorityClass}`}>
                {priority} Priority
              </span>
              {assignee && (
                <span className="task-assignee">
                  <User size={13} /> {assignee}
                </span>
              )}
            </div>
          </div>

          <div className="task-actions">
            {onEdit && (
              <button
                type="button"
                className="task-action-btn"
                onClick={() => {
                  setEditTitle(title);
                  setEditPriority(priority);
                  setIsEditing(true);
                }}
                title="Edit task"
                aria-label="Edit task"
              >
                <Edit3 size={15} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="task-delete-btn"
                onClick={() => onDelete(id)}
                title="Delete task"
                aria-label="Delete task"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
});
