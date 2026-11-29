import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const apiTarget = process.env.API_URL || 'http://localhost:3001'

// Preview proxy-dən gələn Host başlığı üçün allowlist.
// BASE44_PREVIEW_MODE yalnız sandbox-da "1" olur; digər mühitlərdə davranış dəyişmir.
const allowedHosts = ['localhost', '127.0.0.1']
if (process.env.BASE44_PREVIEW_MODE === '1' && process.env.BASE44_SANDBOX_HOST_DOMAIN) {
  allowedHosts.push(`.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`)
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts,
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true },
      '/uploads': { target: apiTarget, changeOrigin: true },
    },
    watch: { usePolling: true, interval: 400 },
  },
})
