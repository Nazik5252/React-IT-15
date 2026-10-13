import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Запросы /api проксируются на бэкенд equipment-rental (Spring Boot, порт 8080),
    // чтобы не настраивать CORS.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})



