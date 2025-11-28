import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  
  server: {
    allowedHosts: ['fe4fc14cb4c4.ngrok-free.app'], // ← tambahkan host ngrok kamu di sini
  },
})
