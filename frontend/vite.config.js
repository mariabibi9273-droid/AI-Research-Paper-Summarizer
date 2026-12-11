import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // Build the React app plus the standalone login and library pages.
      input: {
        main: resolve('index.html'),
        login: resolve('login.html'),
        signup: resolve('signup.html'),
        library: resolve('library.html'),
      },
    },
  },
})
