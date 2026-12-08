// GitHub Pages has no server-side routing: a direct visit or a refresh on any
// route other than "/" is answered with the 404.html file, which the router
// then renders. The page looks right, but the response carries a 404 status,
// and search engines read that as "this page does not exist".
//
// So every route we can name at build time also gets its own index.html, and
// Pages then serves it with a 200. Anything not listed here still falls back
// to 404.html and renders exactly as before.
//
// Asset URLs are absolute (vite base is /amr-abdeltwab/), so the same
// index.html works unchanged from any depth.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';

const index = 'dist/index.html';
const fallback = 'dist/404.html';

if (!existsSync(index)) {
  console.error('postbuild: dist/index.html not found, run the build first');
  process.exit(1);
}

copyFileSync(index, fallback);
console.log('postbuild: wrote dist/404.html');

// Routes that exist without any data: one file each.
const routes = ['about', 'achievements', 'suggestions', 'login', 'setup'];
for (const route of routes) {
  mkdirSync(`dist/${route}`, { recursive: true });
  copyFileSync(index, `dist/${route}/index.html`);
}
console.log(`postbuild: wrote ${routes.length} static route files`);

// Series pages are named after data in Supabase, so ask the same REST endpoint
// the site uses. Best effort on purpose: a network hiccup must never fail a
// deploy, and the 404.html fallback still renders the page if it does.
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.log('postbuild: no Supabase env at build time, series routes left to 404.html');
} else {
  try {
    const res = await fetch(`${url}/rest/v1/series?select=slug`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    const slugs = rows
      .map((row) => row?.slug)
      .filter((slug) => typeof slug === 'string' && /^[A-Za-z0-9_-]+$/.test(slug));
    for (const slug of slugs) {
      mkdirSync(`dist/series/${slug}`, { recursive: true });
      copyFileSync(index, `dist/series/${slug}/index.html`);
    }
    console.log(`postbuild: wrote ${slugs.length} series route file(s)`);
  } catch (error) {
    console.log(`postbuild: series routes left to 404.html (${error.message})`);
  }
}
