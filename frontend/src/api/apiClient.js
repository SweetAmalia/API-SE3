const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  constructor(status, message, validationErrors = null) {
    super(message);
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

export async function apiFetch(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...options.headers,
    },
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const contentType = response.headers.get('content-type');
  if (contentType && (contentType.includes('application/json') || contentType.includes('application/problem+json'))) {
    data = await response.json();
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError(401, '401 Unauthorized: You must be logged in to perform this action.');
    }
    if (response.status === 403) {
      throw new ApiError(403, '403 Forbidden: Your role (e.g. Gast) does not have permission for this action. Editor or Admin required.');
    }
    if (response.status === 404) {
      throw new ApiError(404, data?.message || '404 Not Found: The requested item does not exist.');
    }
    if (response.status === 400) {
      let fieldErrors = null;
      let detailMessage = data?.title || data?.message || 'Validation failed.';

      if (data?.errors && typeof data.errors === 'object' && !Array.isArray(data.errors)) {
        fieldErrors = {};
        const allMessages = [];

        for (const [key, messages] of Object.entries(data.errors)) {
          const list = Array.isArray(messages) ? messages : [String(messages)];
          allMessages.push(...list);

          const lowerKey = key.toLowerCase();
          if (lowerKey.startsWith('password')) {
            fieldErrors.password = [...(fieldErrors.password || []), ...list];
          } else if (lowerKey.includes('email') || lowerKey.includes('username')) {
            fieldErrors.email = [...(fieldErrors.email || []), ...list];
          } else {
            fieldErrors[lowerKey] = list;
          }
        }

        if (allMessages.length > 0) {
          detailMessage = allMessages.join(' ');
        }
      } else if (Array.isArray(data)) {
        const msg = data.map((e) => e.description || e.message).join(' ');
        throw new ApiError(400, msg || 'Validation failed.');
      }

      throw new ApiError(400, detailMessage, fieldErrors);
    }
    throw new ApiError(response.status, data?.message || `Request failed with status ${response.status}.`);
  }

  return data;
}

export const api = {
  // --- Auth (MapIdentityApi + custom endpoints) ---
  register: (email, password) =>
    apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  login: (email, password) =>
    apiFetch('/api/auth/login?useCookies=true', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    apiFetch('/api/auth/logout', { method: 'POST' }),

  getUserInfo: () =>
    apiFetch('/api/auth/manage/info'),

  getUserRoles: () =>
    apiFetch('/api/auth/roles'),

  assignEditor: (email) =>
    apiFetch('/api/auth/assign-editor', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  // --- Projects ---
  getProjects: () => apiFetch('/api/projects'),
  getProject: (id) => apiFetch(`/api/projects/${id}`),
  createProject: (project) =>
    apiFetch('/api/projects', { method: 'POST', body: JSON.stringify(project) }),
  updateProject: (id, project) =>
    apiFetch(`/api/projects/${id}`, { method: 'PUT', body: JSON.stringify(project) }),
  deleteProject: (id) =>
    apiFetch(`/api/projects/${id}`, { method: 'DELETE' }),

  // --- Blogs ---
  getBlogs: () => apiFetch('/api/blogs'),
  getBlog: (id) => apiFetch(`/api/blogs/${id}`),
  createBlog: (blog) =>
    apiFetch('/api/blogs', { method: 'POST', body: JSON.stringify(blog) }),
  updateBlog: (id, blog) =>
    apiFetch(`/api/blogs/${id}`, { method: 'PUT', body: JSON.stringify(blog) }),
  deleteBlog: (id) =>
    apiFetch(`/api/blogs/${id}`, { method: 'DELETE' }),
};