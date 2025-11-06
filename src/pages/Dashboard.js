import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Clock, Star, TrendingUp, Plus, List, Award } from 'lucide-react';
import { tasksAPI, statsAPI, badgesAPI } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({ totalTasks: 0, completedTasks: 0, overdueTasks: 0 });
  const [userStats, setUserStats] = useState({ points: 0, level: 1 });
  const [tasks, setTasks] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, userStatsData, tasksData, badgesData] = await Promise.all([
        statsAPI.getStats(),
        statsAPI.getUserStats(),
        tasksAPI.getAll(),
        badgesAPI.getAll(),
      ]);

      setStats(statsData);
      setUserStats(userStatsData);
      setTasks(tasksData.slice(0, 5)); // Show only recent 5 tasks
      setBadges(badgesData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevel = (points) => {
    if (points < 50) return { level: 1, name: 'Beginner', color: '#8b5cf6' };
    if (points < 100) return { level: 2, name: 'Apprentice', color: '#06b6d4' };
    if (points < 250) return { level: 3, name: 'Practitioner', color: '#10b981' };
    if (points < 500) return { level: 4, name: 'Expert', color: '#f59e0b' };
    if (points < 1000) return { level: 5, name: 'Master', color: '#ef4444' };
    if (points < 2500) return { level: 6, name: 'Grandmaster', color: '#8b5cf6' };
    return { level: 7, name: 'Legend', color: '#fbbf24' };
  };

  const currentLevel = getLevel(userStats.points);
  const completionRate = stats.totalTasks > 0 
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100) 
    : 0;

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's your overview.</p>
      </div>

      <div className="dashboard-stats-grid">
        <div className="stat-card stat-card-primary">
          <div className="stat-icon">
            <List />
          </div>
          <div className="stat-content">
            <h3>{stats.totalTasks}</h3>
            <p>Total Tasks</p>
          </div>
        </div>

        <div className="stat-card stat-card-success">
          <div className="stat-icon">
            <CheckCircle />
          </div>
          <div className="stat-content">
            <h3>{stats.completedTasks}</h3>
            <p>Completed</p>
          </div>
        </div>

        <div className="stat-card stat-card-warning">
          <div className="stat-icon">
            <Clock />
          </div>
          <div className="stat-content">
            <h3>{stats.overdueTasks}</h3>
            <p>Overdue</p>
          </div>
        </div>

        <div className="stat-card stat-card-info">
          <div className="stat-icon">
            <TrendingUp />
          </div>
          <div className="stat-content">
            <h3>{completionRate}%</h3>
            <p>Completion Rate</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content-grid">
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h2><Star className="inline-icon" /> Level & Points</h2>
          </div>
          <div className="level-display">
            <div className="level-badge-large" style={{ backgroundColor: currentLevel.color }}>
              Level {currentLevel.level}
            </div>
            <div className="level-name-large">{currentLevel.name}</div>
            <div className="points-display-large">{userStats.points} Points</div>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h2><Award className="inline-icon" /> Recent Badges</h2>
          </div>
          <div className="badges-preview">
            {badges.length === 0 ? (
              <p className="no-badges">Complete tasks to earn badges!</p>
            ) : (
              <div className="badges-list-preview">
                {badges.slice(0, 3).map(badge => (
                  <div key={badge.id} className="badge-preview-item">
                    <span className="badge-icon-preview">{badge.icon}</span>
                    <span className="badge-name-preview">{badge.name}</span>
                  </div>
                ))}
              </div>
            )}
            <Link to="/rewards" className="view-all-link">View All Badges →</Link>
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <h2><Clock className="inline-icon" /> Recent Tasks</h2>
          <Link to="/tasks" className="view-all-link">View All →</Link>
        </div>
        <div className="recent-tasks">
          {tasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks yet. Create your first task!</p>
              <Link to="/add-task" className="btn">
                <Plus className="inline-icon" />
                Add Task
              </Link>
            </div>
          ) : (
            <div className="tasks-preview-list">
              {tasks.map(task => (
                <div key={task.id} className={`task-preview-item ${task.completed ? 'completed' : ''}`}>
                  <div className="task-preview-title">{task.title}</div>
                  <div className="task-preview-meta">
                    <span className={`priority-badge priority-${task.priority}`}>
                      {task.priority}
                    </span>
                    {task.dueDate && (
                      <span className="task-preview-date">
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/add-task" className="btn btn-primary">
          <Plus className="inline-icon" />
          Add New Task
        </Link>
        <Link to="/tasks" className="btn btn-secondary">
          <List className="inline-icon" />
          View All Tasks
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;

