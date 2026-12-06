import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build`         → standard multi-file production build (deploy to Vercel/Netlify/etc.)
// `npm run build:preview` → single self-contained index.html (used for the hosted preview)
export default defineConfig(({ mode }) => ({
  plugins: mode === 'preview' ? [react(), viteSingleFile()] : [react()],
  build: mode === 'preview' ? { outDir: 'dist-preview' } : {},
}))
