import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    assetsInlineLimit: file => /\.woff2?$|\.ttf$/.test(file) ? true : undefined,
    license: { fileName: 'third-party-notices.md' },
  },
})
