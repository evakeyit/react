const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      'Cannot reach the API. Start the backend: cd backend-project && npm start'
    );
  }

  const text = await res.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (!res.ok) {
        throw new Error(
          res.status === 404
            ? 'API route not found. Restart the backend (npm start in backend-project).'
            : `Server error (${res.status}). Check the backend terminal.`
        );
      }
    }
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error(data.message || 'Please sign in again.');
    }
    throw new Error(data.message || `Request failed (${res.status})`);
  }

  return data;
}

export const api = {
  auth: {
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    register: (body) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me'),
  },
  dashboard: {
    stats: () => request('/dashboard/stats'),
  },
  reports: {
    daily: (date) => {
      const q = date ? `?date=${encodeURIComponent(date)}` : '';
      return request(`/reports/daily${q}`);
    },
    range: (startDate, endDate) =>
      request(
        `/reports/range?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`
      ),
  },
  products: {
    list: () => request('/products'),
    get: (code) => request(`/products/${encodeURIComponent(code)}`),
    create: (body) => request('/products', { method: 'POST', body: JSON.stringify(body) }),
    update: (code, body) =>
      request(`/products/${encodeURIComponent(code)}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    remove: (code) =>
      request(`/products/${encodeURIComponent(code)}`, { method: 'DELETE' }),
  },
  warehouses: {
    list: () => request('/warehouses'),
    get: (code) => request(`/warehouses/${encodeURIComponent(code)}`),
    create: (body) => request('/warehouses', { method: 'POST', body: JSON.stringify(body) }),
    update: (code, body) =>
      request(`/warehouses/${encodeURIComponent(code)}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    remove: (code) =>
      request(`/warehouses/${encodeURIComponent(code)}`, { method: 'DELETE' }),
  },
  stockTransactions: {
    list: () => request('/stock-transactions'),
    get: (id) => request(`/stock-transactions/${id}`),
    create: (body) =>
      request('/stock-transactions', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) =>
      request(`/stock-transactions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    remove: (id) => request(`/stock-transactions/${id}`, { method: 'DELETE' }),
  },
};
