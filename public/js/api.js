const API_BASE = '';

function getToken() {
  return localStorage.getItem('authToken');
}

function setToken(token) {
  localStorage.setItem('authToken', token);
}

function clearToken() {
  localStorage.removeItem('authToken');
}

async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

async function login(email, password) {
  const result = await apiRequest('/api/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  setToken(result.token);
  localStorage.setItem('userProfile', JSON.stringify(result.user));
  return result.user;
}

function logout() {
  clearToken();
  localStorage.removeItem('userProfile');
  window.location.href = '/index.html';
}

function getUserProfile() {
  const raw = localStorage.getItem('userProfile');
  return raw ? JSON.parse(raw) : null;
}

function requireAuth() {
  const token = getToken();
  if (!token) {
    window.location.href = '/index.html';
  }
}

export {
  apiRequest,
  login,
  logout,
  requireAuth,
  getUserProfile,
  getToken
};
