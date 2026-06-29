import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Proxy all /api-like calls to the backend to avoid CORS in development
    proxy: {
      '/auth':           { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/user':           { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/admin-dashboard':{ target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/announcement':   { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/notifications':  { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/schoolUsers':    { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/attendance':     { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/classes':        { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/subjects':       { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/fees':           { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/exams':          { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/results':        { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/timetables':     { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/assignments':    { target: 'http://localhost:5000', changeOrigin: true, secure: false },
    },
  },
})
