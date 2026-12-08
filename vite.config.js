import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // During local development, send /api calls to the Worker (npm run dev:api on port 8787).
  server: { proxy: { '/api': 'http://localhost:8787' } },
})
