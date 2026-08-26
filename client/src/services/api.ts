import axios from "axios";

// Never expose secret keys in frontend code (Section 8) -- this is the
// only piece of "configuration" the client needs, and it is just a URL.
export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("rg_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Never surface raw backend internals to the UI; the backend already
    // returns calm, generic messages (Section 73) -- we just pass them
    // through as-is here.
    return Promise.reject(err);
  }
);
