import React from 'react';
import { CheckCircle, Trash2, Clock } from 'lucide-react';

const TaskList = ({ tasks, onToggleTask, onDeleteTask }) => {
  const now = new Date();

  return (
    <div className="task-list">
      {tasks.length === 0 ? (
        <div className="empty-state">
          <h3>No tasks yet</h3>
          <p>Add a task to get started.</p>
        </div>
      ) : (
        tasks.map(task => {
          const due = task.dueDate ? new Date(task.dueDate) : null;
          const isOverdue = !task.completed && due && due < now;
          const priorityClass =
            task.priority === 'high' ? 'priority-high' :
            task.priority === 'medium' ? 'priority-medium' : 'priority-low';

          return (
            <div
              key={task.id}
              className={`task-item ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}
            >
              <div className="task-header">
                <div className="task-title-container">
                  <div className="task-title">{task.title}</div>
                  <div className="task-priority-container">
                    <span className={`task-priority ${priorityClass}`}>{task.priority}</span>
                    {due && (
                      <div className={`due-date ${isOverdue ? 'overdue' : ''}`}>
                        <Clock className="inline-icon overdue-icon" />
                        {due.toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>

                <div className="task-actions">
                  <button
                    className="btn btn-success"
                    onClick={() => onToggleTask(task.id)}
                    title={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
                    aria-label="toggle-complete"
                    type="button"
                  >
                    <CheckCircle />
                    {task.completed ? 'Undo' : 'Done'}
                  </button>

                  <button
                    className="btn btn-danger"
                    onClick={() => onDeleteTask(task.id)}
                    title="Delete task"
                    aria-label="delete-task"
                    type="button"
                  >
                    <Trash2 />
                    Delete
                  </button>
                </div>
              </div>

              {task.description && <div className="task-description">{task.description}</div>}

              <div className="task-meta">
                <div className="created-date">Created: {new Date(task.createdAt).toLocaleString()}</div>
                {isOverdue && <div className="alarm-indicator">Overdue</div>}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default TaskList;