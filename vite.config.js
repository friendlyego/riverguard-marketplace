import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Replace 'riverguard-marketplace' with your actual GitHub repository name
export default defineConfig({
  plugins: [react()],
  base: '/riverguard-marketplace/',
})
