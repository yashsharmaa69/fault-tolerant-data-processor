const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function createQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  const string = query.toString();
  return string ? `?${string}` : '';
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  const body = await response.json().catch(() => ({ message: 'The server returned an invalid response.' }));
  if (!response.ok) throw new Error(body.error || body.message || 'Request failed');
  return body;
}

export const api = {
  submitEvent: (event) => request('/events', { method: 'POST', body: JSON.stringify(event) }),
  getEvents: (filters) => request(`/events${createQuery(filters)}`),
  getFailedEvents: (filters) => request(`/events/failed${createQuery(filters)}`),
  getAggregation: (filters) => request(`/events/aggregate${createQuery(filters)}`)
};

