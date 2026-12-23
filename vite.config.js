import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative paths, so the site works at username.github.io and at
  // username.github.io/any-repository-name without changes.
  base: './',
  plugins: [react()],
  // Three.js is about 500 kB and loads on its own after the text.
  build: { chunkSizeWarningLimit: 700 }
});
