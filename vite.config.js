import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const BACKEND = 'https://projeto-academia-0-2-3.onrender.com'

const proxy = {
  '/api': {
    target: BACKEND,
    changeOrigin: true,
    rewrite: (caminho) => caminho.replace(/^\/api/, ''),
  },
}

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
