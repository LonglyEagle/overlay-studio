import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { exportServer } from './scripts/export-server.mjs'

export default defineConfig({
  plugins: [react(), exportServer()],
  server: {
    host: '127.0.0.1',
    // Frozen export bundles contain index.html. Watching them refreshes every
    // editor tab during an export, interrupting playback and local edits.
    watch: { ignored: ['**/exports/**', '**/plans/**', '**/drafts/**', '**/media/**', '**/output/**', '**/upgrade-backups/**'] },
    fs: { deny: ['**/exports/**', '**/.git/**', '**/.env*'] },
  },
  preview: { host: '127.0.0.1' },
})
