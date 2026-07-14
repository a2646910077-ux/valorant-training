﻿﻿﻿const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');

const getToken = () => localStorage.getItem('token');

const request = async (url, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }
  
  const response = await fetch(API_BASE_URL + url, {
    ...options,
    headers,
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || '请求失败');
  }
  
  return response.json();
};

export const authService = {
  register: (data) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  login: (username, password) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }),
  
  getMe: () => request('/auth/me'),
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

export const scoreService = {
  submitScore: (data) => request('/scores/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  getLeaderboard: (gameMode = null, limit = 10) => {
    const params = new URLSearchParams();
    if (gameMode) params.append('game_mode', gameMode);
    if (limit) params.append('limit', limit);
    return request('/scores/leaderboard?' + params);
  },
  
  getUserScores: (userId, gameMode = null) => {
    const params = new URLSearchParams();
    if (gameMode) params.append('game_mode', gameMode);
    return request('/scores/user/' + userId + '?' + params);
  },
};
