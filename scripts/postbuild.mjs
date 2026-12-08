// GitHub Pages has no server-side routing: a direct visit or a refresh on
// /series/:slug would 404. Copying index.html to 404.html makes Pages serve
// the app for unknown paths, and the router then renders the right page.
// Paths stay relative because vite.config.ts sets base: './'.
import { copyFileSync, existsSync } from 'node:fs';

const index = 'dist/index.html';
const fallback = 'dist/404.html';

if (!existsSync(index)) {
  console.error('postbuild: dist/index.html not found, run the build first');
  process.exit(1);
}

copyFileSync(index, fallback);
console.log('postbuild: wrote dist/404.html');
