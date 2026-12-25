import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  // GitHub Pages serves the site from /Klint.Dev/ (set in .github/workflows/pages.yml); other hosts use the root.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      // Content-Security-Policy as a meta tag so GitHub Pages (no custom headers) gets it too.
      // Build only: the dev server needs inline scripts. Everything is self-hosted; outbound links are plain navigation.
      name: 'csp',
      apply: 'build',
      transformIndexHtml: (html) =>
        html.replace(
          '<head>',
          `<head>\n    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; media-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests" />`,
        ),
    },
  ],
  // Keep font subsets as separate files so unicode-range loads only what a page needs.
  build: {assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined)},
});
