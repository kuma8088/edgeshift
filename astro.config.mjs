// @ts-check
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';

// Pages behind a login (noindex) and pages shown only after an action. Not for search results.
const notForSearch = [
  '/admin/', '/auth/', '/learn/', '/my/',
  '/newsletter/confirmed/', '/newsletter/unsubscribed/',
  '/newsletter/archive/', '/shop/', // Nothing to read there yet
  '/courses/elementor-manual/', // Registration closed
];

// The date the text last changed: the update date shown on the article, or its publication date.
const blogDir = new URL('./src/data/blog/', import.meta.url);
const articleDates = new Map(readdirSync(blogDir).filter(name => name.endsWith('.json')).map(name => {
  const post = JSON.parse(readFileSync(new URL(name, blogDir), 'utf8'));
  return ['/' + post.slug + '/', post.revision?.date ?? post.date];
}));

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || 'https://edgeshift.tech',
  output: 'server',
  adapter: cloudflare(),
  integrations: [sitemap({
    filter: page => !notForSearch.some(path => new URL(page).pathname.startsWith(path)),
    serialize: item => {
      const lastmod = articleDates.get(new URL(item.url).pathname);
      return lastmod ? { ...item, lastmod } : item;
    },
  }), react()],
  vite: {
    plugins: [tailwindcss()]
  }
});