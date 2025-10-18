export const API_BASE = import.meta.env.VITE_API_BASE_URL;

async function handle(res: Response) {
  if (!res.ok) throw new Error(await res.text() || res.statusText);
  const ct = res.headers.get('content-type') || '';
  return ct.includes('application/json') ? res.json() : res.text();
}

export const api = {
  post: (path: string, body: any) =>
    fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then(handle),

  get: (path: string) =>
    fetch(`${API_BASE}${path}`).then(handle),

  put: (path: string, body: any) =>
    fetch(`${API_BASE}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then(handle),

  del: (path: string) =>
    fetch(`${API_BASE}${path}`, { method: 'DELETE' }).then(handle),

  getPage: (path: string, params: Record<string, string | number | boolean>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) q.set(k, String(v));
    return fetch(`${API_BASE}${path}?${q.toString()}`).then(handle);
  },
};