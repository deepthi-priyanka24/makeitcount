import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Trash2, Clock, Plus, Filter } from 'lucide-react';
import { tasksAPI, statsAPI, badgesAPI } from '../services/api';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all'); // all, active, completed, overdue
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const tasksData = await tasksAPI.getAll();
      setTasks(tasksData);
    } catch (error) {
      showNotification('error', 'Failed to load tasks');
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePoints = (task) => {
    let basePoints = 10;
    
    // Priority multiplier
    switch (task.priority) {
      case 'high': basePoints *= 3; break;
      case 'medium': basePoints *= 2; break;
      case 'low': basePoints *= 1; break;
    }

    // On-time bonus
    if (task.dueDate && new Date(task.dueDate) >= new Date()) {
      basePoints *= 1.5;
    }

    return Math.round(basePoints);
  };

  const checkForNewBadges = async (task) => {
    try {
      const [allTasks, userStats, existingBadges] = await Promise.all([
        tasksAPI.getAll(),
        statsAPI.getUserStats(),
        badgesAPI.getAll()
      ]);

      const completedTasks = allTasks.filter(t => t.completed);
      const newBadges = [];
      const earnedBadgeIds = existingBadges.map(b => b.id);

      // First task badge
      if (completedTasks.length === 1 && !earnedBadgeIds.includes('first-task')) {
        newBadges.push({ id: 'first-task', name: 'Getting Started', icon: '🎯', description: 'Complete your first task' });
      }
      
      // 10 tasks badge
      if (completedTasks.length === 10 && !earnedBadgeIds.includes('ten-tasks')) {
        newBadges.push({ id: 'ten-tasks', name: 'Task Master', icon: '⭐', description: 'Complete 10 tasks' });
      }
      
      // 50 tasks badge
      if (completedTasks.length === 50 && !earnedBadgeIds.includes('fifty-tasks')) {
        newBadges.push({ id: 'fifty-tasks', name: 'Productivity Pro', icon: '🏆', description: 'Complete 50 tasks' });
      }
      
      // High priority badge
      if (task.priority === 'high' && !earnedBadgeIds.includes('high-priority')) {
        newBadges.push({ id: 'high-priority', name: 'High Priority Hero', icon: '⚡', description: 'Complete a high priority task' });
      }
      
      // Perfect week badge (7 tasks in 7 days)
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const recentTasks = completedTasks.filter(t => 
        new Date(t.createdAt) >= weekAgo
      );
      if (recentTasks.length === 7 && !earnedBadgeIds.includes('perfect-week')) {
        newBadges.push({ id: 'perfect-week', name: 'Perfect Week', icon: '🌟', description: 'Complete 7 tasks in 7 days' });
      }

      // Create badges
      for (const badge of newBadges) {
        await badgesAPI.create(badge);
        showNotification('success', `New badge earned: ${badge.name}! ${badge.icon}`);
      }
    } catch (error) {
      console.error('Error checking for badges:', error);
    }
  };

  const getLevel = (points) => {
    if (points < 50) return 1;
    if (points < 100) return 2;
    if (points < 250) return 3;
    if (points < 500) return 4;
    if (points < 1000) return 5;
    if (points < 2500) return 6;
    return 7;
  };

  const toggleTask = async (taskId) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      const wasCompleted = task.completed;
      const updatedTask = await tasksAPI.update(taskId, {
        completed: !task.completed
      });
      
      setTasks(tasks.map(t => t.id === taskId ? updatedTask : t));
      
      // If task was just completed, calculate points and check badges
      if (updatedTask.completed && !wasCompleted) {
        const pointsEarned = calculatePoints(updatedTask);
        const userStats = await statsAPI.getUserStats();
        const newPoints = userStats.points + pointsEarned;
        const newLevel = getLevel(newPoints);
        
        await statsAPI.updateUserStats({ points: newPoints, level: newLevel });
        await checkForNewBadges(updatedTask);
        
        showNotification('success', `Task completed! +${pointsEarned} points`);
      } else {
        showNotification('success', `Task ${updatedTask.completed ? 'completed' : 'reopened'}!`);
      }
      
      // Reload to update stats
      loadTasks();
    } catch (error) {
      showNotification('error', 'Failed to update task');
      console.error('Failed to update task:', error);
    }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await tasksAPI.delete(taskId);
      setTasks(tasks.filter(t => t.id !== taskId));
      showNotification('success', 'Task deleted successfully!');
    } catch (error) {
      showNotification('error', 'Failed to delete task');
      console.error('Failed to delete task:', error);
    }
  };

  const showNotification = (type, message) => {
    const notification = {
      id: Date.now().toString(),
      type,
      message
    };
    
    setNotifications(prev => [...prev, notification]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 3000);
  };

  const getFilteredTasks = () => {
    const now = new Date();
    switch (filter) {
      case 'active':
        return tasks.filter(task => !task.completed);
      case 'completed':
        return tasks.filter(task => task.completed);
      case 'overdue':
        return tasks.filter(task => 
          !task.completed && 
          task.dueDate && 
          new Date(task.dueDate) < now
        );
      default:
        return tasks;
    }
  };

  const filteredTasks = getFilteredTasks();
  const now = new Date();

  if (loading) {
    return (
      <div className="tasks-loading">
        <div className="loading-spinner"></div>
        <p>Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="tasks-page">
      <div className="page-header">
        <h1>My Tasks</h1>
        <Link to="/add-task" className="btn btn-primary">
          <Plus className="inline-icon" />
          Add Task
        </Link>
      </div>

      <div className="filter-section">
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({tasks.length})
          </button>
          <button
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active ({tasks.filter(t => !t.completed).length})
          </button>
          <button
            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed ({tasks.filter(t => t.completed).length})
          </button>
          <button
            className={`filter-btn ${filter === 'overdue' ? 'active' : ''}`}
            onClick={() => setFilter('overdue')}
          >
            Overdue ({tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < now).length})
          </button>
        </div>
      </div>

      <div className="task-list-container">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks found</h3>
            <p>
              {filter === 'all' 
                ? 'Create your first task to get started!' 
                : `No ${filter} tasks found.`}
            </p>
            <Link to="/add-task" className="btn">
              <Plus className="inline-icon" />
              Add Task
            </Link>
          </div>
        ) : (
          <div className="task-list">
            {filteredTasks.map(task => {
              const due = task.dueDate ? new Date(task.dueDate) : null;
              const isOverdue = !task.completed && due && due < now;
              const priorityClass = `priority-${task.priority}`;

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
                        onClick={() => toggleTask(task.id)}
                        title={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
                      >
                        <CheckCircle />
                        {task.completed ? 'Undo' : 'Done'}
                      </button>

                      <button
                        className="btn btn-danger"
                        onClick={() => deleteTask(task.id)}
                        title="Delete task"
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
            })}
          </div>
        )}
      </div>

      {notifications.map(notification => (
        <div key={notification.id} className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      ))}
    </div>
  );
};

export default Tasks;

