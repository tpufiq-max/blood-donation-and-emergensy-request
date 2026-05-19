// Centralized API client with auth token + JSON handling.
// Throws ApiError on non-2xx responses.

const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const TOKEN_KEY = "bb_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(method, path, body, opts = {}) {
  const headers = {
    Accept: "application/json",
    ...(opts.headers || {}),
  };

  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (body !== undefined && body !== null) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: payload,
    });
  } catch (err) {
    throw new ApiError(0, "Network error: cannot reach the server");
  }

  // 204 No Content
  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-json body — ignore */
  }

  if (!res.ok) {
    const message = data?.message || res.statusText || "Request failed";
    // Auto-logout on 401 (except for the login call itself)
    if (res.status === 401 && !path.startsWith("/auth/login")) {
      tokenStore.clear();
      window.dispatchEvent(new CustomEvent("auth:expired"));
    }
    throw new ApiError(res.status, message, data?.details);
  }

  return data;
}

export const api = {
  get: (path, opts) => request("GET", path, undefined, opts),
  post: (path, body, opts) => request("POST", path, body, opts),
  put: (path, body, opts) => request("PUT", path, body, opts),
  patch: (path, body, opts) => request("PATCH", path, body, opts),
  del: (path, opts) => request("DELETE", path, undefined, opts),
};
