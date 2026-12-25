import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  // GitHub Pages serves the site from /Klint.Dev/ (set in .github/workflows/pages.yml); other hosts use the root.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  // Keep font subsets as separate files so unicode-range loads only what a page needs.
  build: {assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined)},
});
