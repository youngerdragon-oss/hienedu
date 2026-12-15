import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 海恩学堂 源码框架配置
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  build: {
    outDir: 'dist',
  },
})
