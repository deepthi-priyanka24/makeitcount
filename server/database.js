const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'planwise.db');

let db = null;

const init = () => {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err);
        reject(err);
      } else {
        console.log('Connected to SQLite database');
        createTables().then(resolve).catch(reject);
      }
    });
  });
};

const createTables = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Tasks table
      db.run(`CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        priority TEXT NOT NULL DEFAULT 'medium',
        due_date TEXT,
        alarm INTEGER DEFAULT 0,
        completed INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        overdue_notified INTEGER DEFAULT 0
      )`);

      // Badges table
      db.run(`CREATE TABLE IF NOT EXISTS badges (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        badge_id TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        description TEXT,
        earned_at TEXT NOT NULL
      )`);

      // User stats table
      db.run(`CREATE TABLE IF NOT EXISTS user_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        points INTEGER DEFAULT 0,
        level INTEGER DEFAULT 1,
        updated_at TEXT NOT NULL
      )`, (err) => {
        if (err) {
          reject(err);
        } else {
          // Initialize user stats if not exists
          db.get('SELECT * FROM user_stats WHERE id = 1', (err, row) => {
            if (err) {
              reject(err);
            } else if (!row) {
              const now = new Date().toISOString();
              db.run('INSERT INTO user_stats (points, level, updated_at) VALUES (0, 1, ?)', [now], (err) => {
                if (err) reject(err);
                else resolve();
              });
            } else {
              resolve();
            }
          });
        }
      });
    });
  });
};

const getAllTasks = () => {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM tasks ORDER BY created_at DESC', [], (err, rows) => {
      if (err) {
        reject(err);
      } else {
        const tasks = rows.map(row => ({
          id: row.id.toString(),
          title: row.title,
          description: row.description || '',
          priority: row.priority,
          dueDate: row.due_date || null,
          alarm: row.alarm === 1,
          completed: row.completed === 1,
          createdAt: row.created_at,
          overdueNotified: row.overdue_notified === 1
        }));
        resolve(tasks);
      }
    });
  });
};

const createTask = (taskData) => {
  return new Promise((resolve, reject) => {
    const now = new Date().toISOString();
    const sql = `INSERT INTO tasks (title, description, priority, due_date, alarm, completed, created_at, overdue_notified)
                 VALUES (?, ?, ?, ?, ?, 0, ?, 0)`;
    
    db.run(sql, [
      taskData.title,
      taskData.description || '',
      taskData.priority || 'medium',
      taskData.dueDate || null,
      taskData.alarm ? 1 : 0,
      now
    ], function(err) {
      if (err) {
        reject(err);
      } else {
        db.get('SELECT * FROM tasks WHERE id = ?', [this.lastID], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve({
              id: row.id.toString(),
              title: row.title,
              description: row.description || '',
              priority: row.priority,
              dueDate: row.due_date || null,
              alarm: row.alarm === 1,
              completed: row.completed === 1,
              createdAt: row.created_at,
              overdueNotified: row.overdue_notified === 1
            });
          }
        });
      }
    });
  });
};

const updateTask = (id, taskData) => {
  return new Promise((resolve, reject) => {
    const updates = [];
    const values = [];
    
    if (taskData.title !== undefined) {
      updates.push('title = ?');
      values.push(taskData.title);
    }
    if (taskData.description !== undefined) {
      updates.push('description = ?');
      values.push(taskData.description);
    }
    if (taskData.priority !== undefined) {
      updates.push('priority = ?');
      values.push(taskData.priority);
    }
    if (taskData.dueDate !== undefined) {
      updates.push('due_date = ?');
      values.push(taskData.dueDate);
    }
    if (taskData.alarm !== undefined) {
      updates.push('alarm = ?');
      values.push(taskData.alarm ? 1 : 0);
    }
    if (taskData.completed !== undefined) {
      updates.push('completed = ?');
      values.push(taskData.completed ? 1 : 0);
    }
    if (taskData.overdueNotified !== undefined) {
      updates.push('overdue_notified = ?');
      values.push(taskData.overdueNotified ? 1 : 0);
    }
    
    if (updates.length === 0) {
      return db.get('SELECT * FROM tasks WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else if (!row) resolve(null);
        else resolve({
          id: row.id.toString(),
          title: row.title,
          description: row.description || '',
          priority: row.priority,
          dueDate: row.due_date || null,
          alarm: row.alarm === 1,
          completed: row.completed === 1,
          createdAt: row.created_at,
          overdueNotified: row.overdue_notified === 1
        });
      });
    }
    
    values.push(id);
    const sql = `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`;
    
    db.run(sql, values, function(err) {
      if (err) {
        reject(err);
      } else if (this.changes === 0) {
        resolve(null);
      } else {
        db.get('SELECT * FROM tasks WHERE id = ?', [id], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve({
              id: row.id.toString(),
              title: row.title,
              description: row.description || '',
              priority: row.priority,
              dueDate: row.due_date || null,
              alarm: row.alarm === 1,
              completed: row.completed === 1,
              createdAt: row.created_at,
              overdueNotified: row.overdue_notified === 1
            });
          }
        });
      }
    });
  });
};

const deleteTask = (id) => {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM tasks WHERE id = ?', [id], function(err) {
      if (err) {
        reject(err);
      } else {
        resolve(this.changes > 0);
      }
    });
  });
};

const getStats = () => {
  return new Promise((resolve, reject) => {
    db.get(`SELECT 
      COUNT(*) as total_tasks,
      SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) as completed_tasks,
      SUM(CASE WHEN completed = 0 AND due_date IS NOT NULL AND datetime(due_date) < datetime('now') THEN 1 ELSE 0 END) as overdue_tasks
      FROM tasks`, [], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve({
          totalTasks: row.total_tasks || 0,
          completedTasks: row.completed_tasks || 0,
          overdueTasks: row.overdue_tasks || 0
        });
      }
    });
  });
};

const getAllBadges = () => {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM badges ORDER BY earned_at DESC', [], (err, rows) => {
      if (err) {
        reject(err);
      } else {
        const badges = rows.map(row => ({
          id: row.badge_id,
          name: row.name,
          icon: row.icon,
          description: row.description || '',
          earnedAt: row.earned_at
        }));
        resolve(badges);
      }
    });
  });
};

const createBadge = (badgeData) => {
  return new Promise((resolve, reject) => {
    const now = new Date().toISOString();
    const sql = `INSERT INTO badges (badge_id, name, icon, description, earned_at)
                 VALUES (?, ?, ?, ?, ?)`;
    
    db.run(sql, [
      badgeData.id,
      badgeData.name,
      badgeData.icon,
      badgeData.description || '',
      now
    ], function(err) {
      if (err) {
        // If badge already exists, return existing one
        if (err.message.includes('UNIQUE')) {
          db.get('SELECT * FROM badges WHERE badge_id = ?', [badgeData.id], (err, row) => {
            if (err) reject(err);
            else resolve({
              id: row.badge_id,
              name: row.name,
              icon: row.icon,
              description: row.description || '',
              earnedAt: row.earned_at
            });
          });
        } else {
          reject(err);
        }
      } else {
        db.get('SELECT * FROM badges WHERE id = ?', [this.lastID], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve({
              id: row.badge_id,
              name: row.name,
              icon: row.icon,
              description: row.description || '',
              earnedAt: row.earned_at
            });
          }
        });
      }
    });
  });
};

const getUserStats = () => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM user_stats WHERE id = 1', [], (err, row) => {
      if (err) {
        reject(err);
      } else if (!row) {
        // Initialize if not exists
        const now = new Date().toISOString();
        db.run('INSERT INTO user_stats (points, level, updated_at) VALUES (0, 1, ?)', [now], function(err) {
          if (err) reject(err);
          else resolve({ points: 0, level: 1 });
        });
      } else {
        resolve({
          points: row.points,
          level: row.level
        });
      }
    });
  });
};

const updateUserStats = (stats) => {
  return new Promise((resolve, reject) => {
    const now = new Date().toISOString();
    const sql = `UPDATE user_stats SET points = ?, level = ?, updated_at = ? WHERE id = 1`;
    
    db.run(sql, [stats.points || 0, stats.level || 1, now], function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({
          points: stats.points || 0,
          level: stats.level || 1
        });
      }
    });
  });
};

module.exports = {
  init,
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
  getStats,
  getAllBadges,
  createBadge,
  getUserStats,
  updateUserStats
};

