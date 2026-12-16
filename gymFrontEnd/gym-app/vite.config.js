import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  server: {
    proxy: {
      '/backend': {
        target: 'http://localhost:9090',
        changeOrigin: true,
        ws: true,
        rewrite: (path) => path.replace(/^\/backend/, ''),
      },
    },
  },
})
