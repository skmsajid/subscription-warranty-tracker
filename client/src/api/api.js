const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });
  const responseText = await response.text();
  let body = {};
  if (responseText) {
    try {
      body = JSON.parse(responseText);
    } catch {
      if (response.ok) throw new Error('The server returned an invalid JSON response.');
    }
  }

  if (!response.ok) {
    const error = new Error(body?.message || `Request failed with status ${response.status}.`);
    error.status = response.status;
    error.errors = Array.isArray(body?.errors) ? body.errors : [];
    throw error;
  }

  return body;
}

const jsonOptions = (method, payload) => ({
  method,
  body: JSON.stringify(payload),
});

export async function registerUser(payload) {
  const response = await apiRequest('/auth/register', jsonOptions('POST', payload));
  return response.data;
}

export async function loginUser(payload) {
  const response = await apiRequest('/auth/login', jsonOptions('POST', payload));
  return response.data;
}

export async function getCurrentUser() {
  const response = await apiRequest('/auth/me');
  return response.data.user;
}

export async function getDashboard() {
  const response = await apiRequest('/dashboard');
  return response.data;
}

export async function getItems(filters = {}) {
  const query = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  const suffix = query.size ? `?${query.toString()}` : '';
  const response = await apiRequest(`/items${suffix}`);
  return response.data.items;
}

export async function createItem(payload) {
  const response = await apiRequest('/items', jsonOptions('POST', payload));
  return response.data.item;
}

export async function updateItem(id, payload) {
  const response = await apiRequest(`/items/${encodeURIComponent(id)}`, {
    ...jsonOptions('PATCH', payload),
  });
  return response.data.item;
}

export async function deleteItem(id) {
  return apiRequest(`/items/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
