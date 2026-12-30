import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/shourya-portfolio-2d/',
  plugins: [react()],
})
