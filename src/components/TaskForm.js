import React, { useState } from 'react';
import { Plus, Calendar, AlertCircle } from 'lucide-react';

const TaskForm = ({ onAddTask }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    dueTime: '',
    alarm: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('Please enter a task title');
      return;
    }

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

    onAddTask(taskData);

    // Reset form
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      dueTime: '',
      alarm: false
    });
  };

  return (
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
          rows="3"
        />
      </div>

      <div className="form-group">
        <label htmlFor="priority">Priority</label>
        <select
          id="priority"
          name="priority"
          value={formData.priority}
          onChange={handleChange}
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="dueDate">Due Date</label>
        <input
          type="date"
          id="dueDate"
          name="dueDate"
          value={formData.dueDate}
          onChange={handleChange}
          min={new Date().toISOString().split('T')[0]}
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
        />
      </div>

      <div className="form-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            name="alarm"
            checked={formData.alarm}
            onChange={handleChange}
          />
          <span className="checkbox-text">
            <AlertCircle className="inline-icon" />
            Set alarm reminder
          </span>
        </label>
      </div>

      <button type="submit" className="btn">
        <Plus className="inline-icon" />
        Add Task
      </button>
    </form>
  );
};

export default TaskForm;

