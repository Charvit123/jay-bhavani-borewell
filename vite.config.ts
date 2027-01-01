import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Folder the site is served from. deploy.sh sets it for github.io.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
})
