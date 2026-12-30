import { cpSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * The static pages and brand files live at the repository root, so they keep working at the same
 * paths whether GitHub Pages serves the branch directly or the Actions build. This copies them
 * into the build output unchanged.
 */
const STATIC_PATHS = ['brand', 'sms-space', 'feedback', 'assets', '404.html', 'robots.txt', '.nojekyll']

function copyStaticPages(): Plugin {
  return {
    name: 'claybird-copy-static-pages',
    apply: 'build',
    closeBundle() {
      for (const path of STATIC_PATHS) {
        const from = resolve(__dirname, path)
        if (existsSync(from)) cpSync(from, resolve(__dirname, 'dist', path), { recursive: true })
      }
    },
  }
}

export default defineConfig({
  // Served at the root of https://claybird-apps.github.io/. A custom domain later keeps this as it is.
  base: '/',
  publicDir: false,
  plugins: [react(), tailwindcss(), copyStaticPages()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    sourcemap: false,
  },
})
