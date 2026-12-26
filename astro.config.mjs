import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { siteRedirects } from './scripts/site-redirects.mjs';

const site = process.env.SITE_URL ?? process.env.CF_PAGES_URL ?? 'https://example.invalid';

export default defineConfig({
  site,
  integrations: [siteRedirects(site)],
  output: 'static',
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
});
