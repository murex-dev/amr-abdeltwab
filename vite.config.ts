import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: absolute sub-path, required for GitHub Pages project sites.
// A relative base ('./') breaks deep links: Pages serves 404.html at the
// requested path, so './assets/...' would resolve under /series/... and the
// page would load with no JS. Keep this in sync with the repo name.
export default defineConfig({
  base: '/amr-abdeltwab/',
  // Tailwind 4 ships as a Vite plugin: without it the utility classes are
  // never generated and the site renders unstyled.
  plugins: [react(), tailwindcss()],
});
