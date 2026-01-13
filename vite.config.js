import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  base: "/doska/",   // 👈 очень важно: совпадает с именем репозитория
  plugins: [react()],
})
