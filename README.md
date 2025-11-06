# PLANWISE - Smart To-Do List with Alarms and Rewards

A modern, feature-rich to-do list application built with React.js and Node.js that helps students stay organized and motivated through gamification elements.

## Features

### ✅ Task Management
- **Add Tasks**: Create tasks with titles, descriptions, and priority levels
- **Due Dates**: Set specific due dates and times for tasks
- **Priority Levels**: High, Medium, and Low priority tasks with visual indicators
- **Task Completion**: Mark tasks as complete/incomplete with visual feedback
- **Task Deletion**: Remove tasks you no longer need
- **Task Filtering**: Filter tasks by All, Active, Completed, or Overdue

### 🔔 Smart Alarms & Reminders
- **Due Date Alerts**: Visual indicators for overdue tasks
- **Alarm Notifications**: Optional alarm reminders for important tasks
- **Overdue Detection**: Automatic detection and highlighting of overdue tasks
- **Real-time Updates**: Continuous monitoring of task deadlines

### 🏆 Rewards & Gamification
- **Points System**: Earn points for completing tasks (more points for high-priority tasks)
- **Level Progression**: 7 different levels from Beginner to Legend
- **Achievement Badges**: Unlock badges for various accomplishments:
  - 🎯 Getting Started (First task)
  - ⭐ Task Master (10 tasks)
  - 🏆 Productivity Pro (50 tasks)
  - ⚡ High Priority Hero (Complete high-priority task)
  - 🌟 Perfect Week (7 tasks in 7 days)
- **Progress Tracking**: Visual progress bars and milestone tracking
- **Dashboard**: Overview of your stats, recent tasks, and achievements

### 💾 Data Persistence
- **SQLite Database**: All data is stored in a SQLite database
- **RESTful API**: Backend API for all data operations
- **Automatic Save**: Changes are saved automatically
- **Data Recovery**: Your tasks and progress persist between sessions

### 🎨 Modern UI
- **Multi-page Navigation**: Dashboard, Tasks, Add Task, and Rewards pages
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Modern Design**: Beautiful gradient backgrounds and smooth animations
- **Intuitive Navigation**: Easy-to-use navigation bar

## Tech Stack

### Frontend
- **React.js** - Frontend framework
- **React Router** - Multi-page navigation
- **Lucide React** - Icon library
- **CSS3** - Modern styling with gradients and animations

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite** - Database
- **RESTful API** - API endpoints for data operations

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone or download the project**
   ```bash
   # If you have git installed
   git clone <repository-url>
   cd "dbms project"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the application**
   
   You have two options:
   
   **Option 1: Run both frontend and backend together (Recommended)**
   ```bash
   npm run dev
   ```
   
   **Option 2: Run separately**
   
   In one terminal, start the backend:
   ```bash
   npm run server
   ```
   
   In another terminal, start the frontend:
   ```bash
   npm start
   ```

4. **Open your browser**
   - Frontend: Navigate to `http://localhost:3000`
   - Backend API: `http://localhost:5000`

The database will be automatically created when you first run the server.

## Project Structure

```
dbms project/
├── server/                 # Backend code
│   ├── index.js           # Express server setup
│   ├── database.js        # Database operations
│   └── schema.sql         # Database schema
├── src/                   # Frontend code
│   ├── components/        # React components
│   │   ├── Navigation.js  # Navigation bar
│   │   ├── TaskForm.js    # Task creation form (legacy)
│   │   └── Rewards.js     # Rewards component (legacy)
│   ├── pages/             # Page components
│   │   ├── Dashboard.js   # Dashboard page
│   │   ├── Tasks.js       # Tasks listing page
│   │   ├── AddTask.js     # Add task page
│   │   └── Rewards.js     # Rewards page
│   ├── services/          # API services
│   │   └── api.js         # API client
│   ├── App.js             # Main app component with routing
│   ├── index.js           # Application entry point
│   └── index.css          # Global styles
├── public/                # Static files
├── package.json           # Dependencies and scripts
└── README.md              # This file
```

## API Endpoints

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Stats
- `GET /api/stats` - Get task statistics
- `GET /api/user-stats` - Get user statistics (points, level)
- `PUT /api/user-stats` - Update user statistics

### Badges
- `GET /api/badges` - Get all earned badges
- `POST /api/badges` - Create a new badge

## Database Schema

The application uses SQLite with three main tables:

1. **tasks** - Stores all task information
2. **badges** - Stores earned badges
3. **user_stats** - Stores user points and level

See `server/schema.sql` for the complete schema.

## How to Use

### Adding a Task
1. Navigate to "Add Task" from the navigation bar
2. Fill in the task title (required)
3. Add a description (optional)
4. Select priority level (Low, Medium, High)
5. Set a due date and time (optional)
6. Enable alarm reminder if needed
7. Click "Add Task"

### Managing Tasks
1. Go to the "Tasks" page
2. Use filters to view All, Active, Completed, or Overdue tasks
3. **Complete a task**: Click the "Done" button
4. **Delete a task**: Click the "Delete" button

### Viewing Progress
1. Go to the "Dashboard" to see an overview
2. Check your stats, recent tasks, and badges
3. Visit the "Rewards" page to see all your achievements

## Building for Production

To create a production build:

```bash
npm run build
```

The built files will be in the `build` folder.

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Contributing

Feel free to contribute to this project by:
1. Reporting bugs
2. Suggesting new features
3. Submitting pull requests
4. Improving documentation

## License

This project is open source and available under the MIT License.

## Support

If you encounter any issues or have questions, please create an issue in the project repository.

---

**Happy Planning with PLANWISE! 🚀**
