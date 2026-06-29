// In development, Vite proxies all API requests to localhost:5000.
// BASE_URL is empty so requests go to the same origin (no CORS).
// In production set VITE_API_URL to your deployed backend URL.
export const BASE_URL = import.meta.env.VITE_API_URL || '';
