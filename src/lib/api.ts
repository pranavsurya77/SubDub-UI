const API = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:3000/api/v1';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

async function request<T = unknown>(path: string, { method = 'GET', body, headers, signal }: RequestOptions = {}): Promise<T> {
  const init: RequestInit = {
    method,
    credentials: 'include',
    headers: { ...(headers || {}) },
    signal,
  };
  if (body instanceof FormData) {
    init.body = body;
  } else if (body !== undefined) {
    (init.headers as Record<string, string>)['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  const res = await fetch(`${API}${path}`, init);
  const text = await res.text();
  const data = text ? safeJSON(text) : null;
  if (!res.ok) {
    const raw = (data && typeof data === 'object' && 'message' in data ? (data as { message: string }).message : null) || `${res.status} ${res.statusText}`;
    const message = humanizeError(raw, res.status, path);
    throw new ApiError(message, res.status);
  }
  return (data && typeof data === 'object' && data !== null && 'data' in data ? (data as { data: T }).data : (data as T)) as T;
}

function safeJSON(text: string): unknown {
  try { return JSON.parse(text); } catch { return null; }
}

/**
 * Maps raw API errors to user-friendly messages. The backend returns messages
 * like "Invalid user credentials", "User not found", etc. — we translate the
 * common ones into copy that doesn't read as a status code.
 */
function humanizeError(raw: string, status: number, path: string): string {
  const lower = raw.toLowerCase();
  if (path.includes('/auth/sign-in')) {
    if (lower.includes('invalid user credentials') || status === 401) {
      return 'Wrong email or password. Try again or reset your password.';
    }
    if (lower.includes('not found')) return 'We couldn’t find an account with that email.';
  }
  if (path.includes('/auth/sign-up')) {
    if (lower.includes('already exists')) return 'An account with this email or username already exists.';
  }
  if (path.includes('/auth/verify-otp')) {
    if (lower.includes('expired')) return 'That code has expired. Request a new one below.';
    if (lower.includes('invalid')) return 'That code doesn’t look right. Try again.';
  }
  if (status === 401) return 'You need to sign in to do that.';
  if (status === 403) return 'You don’t have permission to do that.';
  if (status === 404) return 'We couldn’t find what you were looking for.';
  if (status === 409) return raw; // duplicates, etc — the backend message is fine
  if (status === 429) return 'Too many attempts. Please wait a moment and try again.';
  if (status >= 500) return 'Something went wrong on our end. Please try again in a moment.';
  return raw;
}

export const api = {
  get:    <T = unknown>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) => request<T>(path, { ...(opts || {}), method: 'GET' }),
  post:   <T = unknown>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method'>) => request<T>(path, { ...(opts || {}), method: 'POST', body }),
  put:    <T = unknown>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method'>) => request<T>(path, { ...(opts || {}), method: 'PUT', body }),
  del:    <T = unknown>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) => request<T>(path, { ...(opts || {}), method: 'DELETE' }),
  patch:  <T = unknown>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method'>) => request<T>(path, { ...(opts || {}), method: 'PATCH', body }),
};

export const apiBase = API;
