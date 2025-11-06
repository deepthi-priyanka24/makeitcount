import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import AddTask from './pages/AddTask';
import Rewards from './pages/Rewards';
import { tasksAPI, statsAPI, badgesAPI } from './services/api';

function App() {
  // Check for overdue tasks periodically
  useEffect(() => {
    const checkOverdueTasks = async () => {
      try {
        const tasks = await tasksAPI.getAll();
        const now = new Date();
        
        tasks.forEach(async (task) => {
          if (!task.completed && task.dueDate && new Date(task.dueDate) < now && !task.overdueNotified) {
            // Mark as notified
            await tasksAPI.update(task.id, { overdueNotified: true });
          }
        });
      } catch (error) {
        console.error('Error checking overdue tasks:', error);
      }
    };

    checkOverdueTasks();
    const interval = setInterval(checkOverdueTasks, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <Router>
      <div className="app">
        <Navigation />
        <div className="app-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/add-task" element={<AddTask />} />
            <Route path="/rewards" element={<Rewards />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
