import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5139',
        changeOrigin: true,
        secure: false,
      },
      '/login': {
        target: 'http://localhost:5139',
        changeOrigin: true,
        secure: false,
      },
      '/register': {
        target: 'http://localhost:5139',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})