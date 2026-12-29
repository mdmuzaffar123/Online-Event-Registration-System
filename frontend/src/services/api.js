import axios from "axios";

// In dev, Vite proxies "/api" -> backend (configured in vite.config.js once backend runs).
// In production, set VITE_API_URL to the deployed backend origin.
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : "/api";

const api = axios.create({
  baseURL,
  withCredentials: true, // send HTTP-only auth cookie
  headers: { "Content-Type": "application/json" },
});

// Attach bearer token fallback (if the backend also accepts Authorization headers).
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("eh_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Normalize error messages so UI can show err.message directly.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export default api;
