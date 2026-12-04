import axios from "axios";

/**
 * API client. In development Vite proxies /api to the Laravel server; in production
 * Vercel rewrites /api/* to the deployed backend, so the default "/api" works everywhere.
 * VITE_API_URL can point somewhere else (e.g. a separately hosted API) if needed.
 */
export const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
export const TOKEN_KEY = "wr_token";

const api = axios.create({
  baseURL: API_BASE,
  headers: { Accept: "application/json" },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("wr:unauthorized"));
    }
    return Promise.reject(error);
  },
);

/** Human-friendly message from an axios error. */
export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  if (error.code === "ECONNABORTED") return "The request took too long. Please check your connection and try again.";
  if (!error.response) return "We couldn't reach the studio. Please check your connection.";
  const data = error.response.data || {};
  if (error.response.status === 429) return "Too many attempts — please wait a minute and try again.";
  if (data.errors) {
    const first = Object.values(data.errors)[0];
    if (Array.isArray(first) && first[0]) return first[0];
  }
  return data.message || fallback;
}

/** Field errors keyed by field name (first message each). */
export function fieldErrors(error) {
  const errors = error?.response?.data?.errors || {};
  return Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
}

/** Resolve a stored media path (/api/media/…) against the API base when it differs. */
export function mediaUrl(url) {
  if (!url) return url;
  if (url.startsWith("/api/") && API_BASE !== "/api") return API_BASE.replace(/\/api$/, "") + url;
  return url;
}

export default api;
