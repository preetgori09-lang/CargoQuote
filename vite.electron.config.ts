import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

// Dedicated build configuration for Electron (.exe) packaging.
// Uses relative asset paths (base: './') so dist-electron/index.html works
// cleanly when loaded via file:// inside Electron with no local web server.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    outDir: 'dist-electron',
    emptyOutDir: true,
  },
});
