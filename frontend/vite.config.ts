import react from '@vitejs/plugin-react'
import { copyFileSync, renameSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

// Vercel serves a built index.html before any rewrite runs, so the landing page has to be
// that file. The app moves to app.html and every other path is rewritten to it (see vercel.json).
const landingAtRoot = (landing: string): Plugin => {
  let outDir = 'dist'
  return {
    name: 'landing-at-root',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      renameSync(resolve(outDir, 'index.html'), resolve(outDir, 'app.html'))
      copyFileSync(resolve(outDir, landing), resolve(outDir, 'index.html'))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), landingAtRoot('landing/index.html')],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
