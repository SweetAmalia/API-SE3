import { apiFetch } from './apiClient';

export const blogsApi = {
  getAll: (signal) => apiFetch('/api/blogs', { signal }),
  getById: (id, signal) => apiFetch(`/api/blogs/${id}`, { signal }),
  create: (dto) => apiFetch('/api/blogs', { method: 'POST', body: JSON.stringify(dto) }),
  update: (id, dto) => apiFetch(`/api/blogs/${id}`, { method: 'PUT', body: JSON.stringify(dto) }),
  remove: (id) => apiFetch(`/api/blogs/${id}`, { method: 'DELETE' }),
};