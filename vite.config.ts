import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' — required for GitHub Pages (project site under a sub-path).
export default defineConfig({
  base: './',
  plugins: [react()],
});
