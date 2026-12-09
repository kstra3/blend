import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        links: resolve(__dirname, 'links/index.html'),
        notFound: resolve(__dirname, '404.html'),
        forbidden: resolve(__dirname, '403.html'),
        serverError: resolve(__dirname, '500.html'),
        maintenance: resolve(__dirname, 'maintenance.html'),
      },
    },
  },
})
