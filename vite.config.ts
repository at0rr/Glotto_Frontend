import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      // Прокси для бэкенда
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      // Прокси для MinIO (картинки и видео)
      '/media': {
        target: 'http://localhost:9000/glotto', // Перенаправляем в бакет glotto
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/media/, ''), // Убираем /media из пути
      },
    },
  },
})
