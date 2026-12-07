import { apiFetch } from './apiClient';

export const authApi = {
  register: ({ email, password }) =>
    apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  login: ({ email, password }) =>
    apiFetch('/api/auth/login?useCookies=true', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    apiFetch('/api/auth/logout', {
      method: 'POST',
    }),

  // Combines MapIdentityApi's /manage/info with your /roles endpoint
  getMe: async (signal) => {
    const info = await apiFetch('/api/auth/manage/info', { signal });
    const roles = await apiFetch('/api/auth/roles', { signal }).catch(() => []);
    return {
      email: info.email,
      roles: roles || [],
    };
  },

  assignEditor: (email) =>
    apiFetch('/api/auth/assign-editor', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
};