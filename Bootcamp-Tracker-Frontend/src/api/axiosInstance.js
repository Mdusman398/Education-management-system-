// src/api/axiosInstance.js
// ─────────────────────────────────────────────────────────────────────────────
//  Single Axios instance — all API calls use this.
//  Token is attached automatically via the request interceptor.
// ─────────────────────────────────────────────────────────────────────────────

import axios from "axios";
import { BASE_URL } from "../utils/constants"; // adjust path if needed

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Attach token to every request ────────────────────────────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    // ✅ Using 'authToken' — same key used everywhere (socket.js, axiosInstance.js)
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Handle global errors ──────────────────────────────────────────────────────
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Uncomment when ready to auto-logout:
      // localStorage.removeItem("authToken");
      // window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;