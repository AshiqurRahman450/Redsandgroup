const API_BASE_URL = 'http://localhost:5000/api';

// Simple wrapper around fetch to handle JWT token and credentials
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const config = {
    ...options,
    headers,
  };

  // Support credentials (cookies) for refresh token
  if (typeof window !== 'undefined') {
    config.credentials = 'include';
  }

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Check if unauthorized, try to refresh token
    if (res.status === 403 && typeof window !== 'undefined') {
      const refreshed = await tryTokenRefresh();
      if (refreshed) {
        // Retry original request with new token
        const newToken = localStorage.getItem('accessToken');
        headers.set('Authorization', `Bearer ${newToken}`);
        const retryRes = await fetch(`${API_BASE_URL}${endpoint}`, { ...config, headers });
        return await handleResponse(retryRes);
      }
    }

    return await handleResponse(res);
  } catch (error) {
    console.error(`API Fetch Error [${endpoint}]:`, error);
    throw error;
  }
}

async function handleResponse(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

// Token refresh implementation
async function tryTokenRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include' // Sends the HttpOnly refresh token cookie
    });

    if (res.ok) {
      const data = await res.json();
      if (data.accessToken) {
        localStorage.setItem('accessToken', data.accessToken);
        return true;
      }
    }
  } catch (err) {
    console.error('Failed to refresh access token:', err);
  }
  
  // Clear tokens if refresh fails
  if (typeof window !== 'undefined') {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
  }
  return false;
}

export const api = {
  // Auth API
  auth: {
    register: (body: any) => fetchAPI('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body: any) => fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    logout: () => fetchAPI('/auth/logout', { method: 'POST' }),
    me: () => fetchAPI('/auth/me'),
  },
  
  // Properties API
  properties: {
    list: (params: Record<string, any>) => {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          query.set(key, String(val));
        }
      });
      return fetchAPI(`/properties?${query.toString()}`);
    },
    get: (id: string | number) => fetchAPI(`/properties/${id}`),
    getSimilar: (id: string | number) => fetchAPI(`/properties/${id}/similar`),
    create: (body: any) => fetchAPI('/properties', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string | number, body: any) => fetchAPI(`/properties/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: string | number) => fetchAPI(`/properties/${id}`, { method: 'DELETE' }),
  },

  // Inquiries API
  inquiries: {
    submit: (body: any) => fetchAPI('/inquiries', { method: 'POST', body: JSON.stringify(body) }),
    received: () => fetchAPI('/inquiries/received'),
    sent: () => fetchAPI('/inquiries/sent'),
  }
};
