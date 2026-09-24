import { defineConfig } from 'vite'

export default defineConfig({
  base: './', // Use relative paths for GitHub Pages
  server: {
    host: true, // Expose to network for phone access
    port: 5173
  },
  preview: {
    host: true,
    port: 4173
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets'
  }
})