import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Calendar, AlertCircle } from 'lucide-react';
import { tasksAPI } from '../services/api';

const AddTask = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    dueTime: '',
    alarm: false
  });
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      showNotification('error', 'Please enter a task title');
      return;
    }

    setLoading(true);

    try {
      // Combine date and time for due date
      let dueDate = null;
      if (formData.dueDate) {
        if (formData.dueTime) {
          dueDate = new Date(`${formData.dueDate}T${formData.dueTime}`).toISOString();
        } else {
          dueDate = new Date(`${formData.dueDate}T23:59:59`).toISOString();
        }
      }

      const taskData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        priority: formData.priority,
        dueDate,
        alarm: formData.alarm
      };

      await tasksAPI.create(taskData);
      showNotification('success', 'Task added successfully!');
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        dueTime: '',
        alarm: false
      });

      // Navigate to tasks page after a short delay
      setTimeout(() => {
        navigate('/tasks');
      }, 1000);
    } catch (error) {
      showNotification('error', 'Failed to add task. Please try again.');
      console.error('Failed to add task:', error);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  return (
    <div className="add-task-page">
      <div className="page-header">
        <h1>Add New Task</h1>
        <p>Create a new task to stay organized</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-group">
            <label htmlFor="title">Task Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter task title..."
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Add task description (optional)..."
              rows="4"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dueDate">Due Date</label>
              <input
                type="date"
                id="dueDate"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="dueTime">Due Time (optional)</label>
              <input
                type="time"
                id="dueTime"
                name="dueTime"
                value={formData.dueTime}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="alarm"
                checked={formData.alarm}
                onChange={handleChange}
                disabled={loading}
              />
              <span className="checkbox-text">
                <AlertCircle className="inline-icon" />
                Set alarm reminder
              </span>
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Plus className="inline-icon" />
              {loading ? 'Adding...' : 'Add Task'}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => navigate('/tasks')}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}
    </div>
  );
};

export default AddTask;

