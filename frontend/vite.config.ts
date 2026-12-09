import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  optimizeDeps: {
    exclude: [
      '@wasmedia/wghostscript',
      '@ffmpeg/ffmpeg',
      '@ffmpeg/util',
    ],
  },
  worker: {
    format: 'es',
  },
  build: {
    target: 'esnext',
  },
})
