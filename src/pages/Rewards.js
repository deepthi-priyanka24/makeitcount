import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Trophy, Zap, Target, Crown, Award, ArrowLeft } from 'lucide-react';
import { badgesAPI, statsAPI } from '../services/api';

const Rewards = () => {
  const [badges, setBadges] = useState([]);
  const [userStats, setUserStats] = useState({ points: 0, level: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRewardsData();
  }, []);

  const loadRewardsData = async () => {
    try {
      setLoading(true);
      const [badgesData, userStatsData] = await Promise.all([
        badgesAPI.getAll(),
        statsAPI.getUserStats(),
      ]);

      setBadges(badgesData);
      setUserStats(userStatsData);
    } catch (error) {
      console.error('Failed to load rewards data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getBadgeIcon = (badgeId) => {
    switch (badgeId) {
      case 'first-task': return <Target size={24} />;
      case 'ten-tasks': return <Star size={24} />;
      case 'fifty-tasks': return <Trophy size={24} />;
      case 'high-priority': return <Zap size={24} />;
      case 'perfect-week': return <Crown size={24} />;
      default: return <Award size={24} />;
    }
  };

  const getBadgeDescription = (badgeId) => {
    switch (badgeId) {
      case 'first-task': return 'Complete your first task';
      case 'ten-tasks': return 'Complete 10 tasks';
      case 'fifty-tasks': return 'Complete 50 tasks';
      case 'high-priority': return 'Complete a high priority task';
      case 'perfect-week': return 'Complete 7 tasks in 7 days';
      default: return 'Special achievement';
    }
  };

  const allPossibleBadges = [
    { id: 'first-task', name: 'Getting Started', icon: '🎯', description: 'Complete your first task' },
    { id: 'ten-tasks', name: 'Task Master', icon: '⭐', description: 'Complete 10 tasks' },
    { id: 'fifty-tasks', name: 'Productivity Pro', icon: '🏆', description: 'Complete 50 tasks' },
    { id: 'high-priority', name: 'High Priority Hero', icon: '⚡', description: 'Complete a high priority task' },
    { id: 'perfect-week', name: 'Perfect Week', icon: '🌟', description: 'Complete 7 tasks in 7 days' }
  ];

  const earnedBadgeIds = badges.map(badge => badge.id);
  const nextMilestone = getNextMilestone(userStats.points);

  function getNextMilestone(currentPoints) {
    const milestones = [50, 100, 250, 500, 1000, 2500, 5000];
    return milestones.find(milestone => currentPoints < milestone) || null;
  }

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

  if (loading) {
    return (
      <div className="rewards-loading">
        <div className="loading-spinner"></div>
        <p>Loading rewards...</p>
      </div>
    );
  }

  return (
    <div className="rewards-page">
      <div className="page-header">
        <Link to="/" className="back-link">
          <ArrowLeft className="inline-icon" />
          Back to Dashboard
        </Link>
        <h1>Rewards & Achievements</h1>
        <p>Track your progress and earned badges</p>
      </div>

      <div className="rewards-container">
        <div className="card">
          <h2><Star className="inline-icon" /> Your Rewards</h2>
          
          <div className="level-section">
            <div className="level-info">
              <div className="level-badge" style={{ backgroundColor: currentLevel.color }}>
                Level {currentLevel.level}
              </div>
              <div className="level-name">{currentLevel.name}</div>
            </div>
            
            <div className="points-progress">
              <div className="points-current">{userStats.points} points</div>
              {nextMilestone && (
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${Math.min((userStats.points / nextMilestone) * 100, 100)}%`,
                      backgroundColor: currentLevel.color
                    }}
                  ></div>
                </div>
              )}
              {nextMilestone && (
                <div className="points-next">Next: {nextMilestone} points</div>
              )}
            </div>
          </div>

          <div className="badges-section">
            <h3>Badges</h3>
            <div className="badges-container">
              {allPossibleBadges.map(badge => {
                const isEarned = earnedBadgeIds.includes(badge.id);
                return (
                  <div 
                    key={badge.id} 
                    className={`badge ${isEarned ? 'earned' : ''}`}
                    title={`${badge.name}: ${badge.description}`}
                  >
                    <span className="badge-icon">{badge.icon}</span>
                    {isEarned && <div className="badge-check">✓</div>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="achievements-section">
            <h3>Recent Achievements</h3>
            {badges.length === 0 ? (
              <p className="no-achievements">Complete tasks to earn your first badge!</p>
            ) : (
              <div className="achievements-list">
                {badges.slice().reverse().map(badge => (
                  <div key={badge.id} className="achievement-item">
                    <div className="achievement-icon">{badge.icon}</div>
                    <div className="achievement-info">
                      <div className="achievement-name">{badge.name}</div>
                      <div className="achievement-description">{getBadgeDescription(badge.id)}</div>
                      <div className="achievement-date">
                        Earned: {new Date(badge.earnedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rewards;

