const API_BASE_URL = 'http://localhost:5000/api';

const apiCall = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};

export const tasksAPI = {
  getAll: () => apiCall('/tasks'),
  create: (taskData) => apiCall('/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData),
  }),
  update: (id, taskData) => apiCall(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData),
  }),
  delete: (id) => apiCall(`/tasks/${id}`, {
    method: 'DELETE',
  }),
};

export const badgesAPI = {
  getAll: () => apiCall('/badges'),
  create: (badgeData) => apiCall('/badges', {
    method: 'POST',
    body: JSON.stringify(badgeData),
  }),
};

export const statsAPI = {
  getStats: () => apiCall('/stats'),
  getUserStats: () => apiCall('/user-stats'),
  updateUserStats: (stats) => apiCall('/user-stats', {
    method: 'PUT',
    body: JSON.stringify(stats),
  }),
};

