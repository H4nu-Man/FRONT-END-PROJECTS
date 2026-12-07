// Every request goes through this file. To connect a real backend,
// set VITE_API_URL in .env (see .env.example) and nothing else changes.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }
  if (!response.ok) {
    throw new Error(`The server returned an error (${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
}

const json = (body) => JSON.stringify(body);

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: json(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: json(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: json(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
