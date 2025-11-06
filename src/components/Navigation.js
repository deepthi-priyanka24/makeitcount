import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, List, Plus, Award, CheckCircle } from 'lucide-react';

const Navigation = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="main-navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <CheckCircle className="brand-icon" />
          <span className="brand-name">PLANWISE</span>
        </div>
        <div className="nav-links">
          <Link to="/" className={`nav-link ${isActive('/')}`}>
            <Home className="nav-icon" />
            <span>Dashboard</span>
          </Link>
          <Link to="/tasks" className={`nav-link ${isActive('/tasks')}`}>
            <List className="nav-icon" />
            <span>Tasks</span>
          </Link>
          <Link to="/add-task" className={`nav-link ${isActive('/add-task')}`}>
            <Plus className="nav-icon" />
            <span>Add Task</span>
          </Link>
          <Link to="/rewards" className={`nav-link ${isActive('/rewards')}`}>
            <Award className="nav-icon" />
            <span>Rewards</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;

