import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET, WATCH_USE_POLLING } = loadEnv(mode, process.cwd(), ['API_', 'WATCH_'])
  const proxy = {
    '/api': {
      target: API_PROXY_TARGET || 'http://127.0.0.1:8000',
      changeOrigin: true,
    },
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy,
      watch: WATCH_USE_POLLING === 'true' ? { usePolling: true, interval: 250 } : undefined,
    },
    preview: { proxy },
  }
})
