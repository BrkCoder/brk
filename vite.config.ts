import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const page = (file: string) => fileURLToPath(new URL(file, import.meta.url))

/*
 * About, Blog, Beyond code and Mind games still hold placeholder copy, so a
 * normal build leaves them out and `npm run deploy` never ships them. Build
 * with `--mode drafts` (`npm run build:drafts`) to include them. The dev
 * server always serves them.
 */
const drafts = {
  about: page('./about/index.html'),
  blog: page('./blog/index.html'),
  beyondCode: page('./beyond-code/index.html'),
  mindGames: page('./mind-games/index.html'),
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  build: {
    rolldownOptions: {
      input: { index: page('./index.html'), ...(mode === 'drafts' ? drafts : {}) },
    },
  },
}))
