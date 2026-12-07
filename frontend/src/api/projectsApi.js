import { apiFetch } from './apiClient';

export const projectsApi = {
  getAll: (signal) => apiFetch('/api/projects', { signal }),
  getById: (id, signal) => apiFetch(`/api/projects/${id}`, { signal }),
  create: (dto) => apiFetch('/api/projects', { method: 'POST', body: JSON.stringify(dto) }),
  update: (id, dto) => apiFetch(`/api/projects/${id}`, { method: 'PUT', body: JSON.stringify(dto) }),
  remove: (id) => apiFetch(`/api/projects/${id}`, { method: 'DELETE' }),
};