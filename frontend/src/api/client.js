const API = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || res.statusText || 'Request failed');
  return data;
}

export const auth = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
};

export const workspaces = {
  list: () => request('/workspaces'),
  get: (id) => request(`/workspaces/${id}`),
  create: (body) => request('/workspaces', { method: 'POST', body: JSON.stringify(body) }),
  invite: (workspaceId, body) =>
    request(`/workspaces/${workspaceId}/invite`, { method: 'POST', body: JSON.stringify(body) }),
};

export const projects = {
  list: (workspaceId) => request(`/workspaces/${workspaceId}/projects`),
  get: (id) => request(`/projects/${id}`),
  create: (workspaceId, body) =>
    request(`/workspaces/${workspaceId}/projects`, { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
};

export const tasks = {
  list: (projectId) => request(`/projects/${projectId}/tasks`),
  create: (body) => request('/tasks', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  move: (id, body) => request(`/tasks/${id}/move`, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
};

export { getToken };
