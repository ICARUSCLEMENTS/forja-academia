import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Backend da academia. O navegador chama /api e o Vite repassa para cá,
// porque o backend ainda não libera CORS para outros endereços.
const BACKEND = 'https://projeto-academia-0-2-3.onrender.com'

const proxy = {
  '/api': {
    target: BACKEND,
    changeOrigin: true,
    rewrite: (caminho) => caminho.replace(/^\/api/, ''),
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
