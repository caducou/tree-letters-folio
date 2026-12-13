import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 纯前端静态 Demo：不配置任何外部代理、后端或 CDN。
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2019',
    sourcemap: false,
    chunkSizeWarningLimit: 800
  },
  server: {
    host: '127.0.0.1',
    port: 5173
  }
})
