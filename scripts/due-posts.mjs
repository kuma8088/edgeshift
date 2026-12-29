// Prints due=true when an article has reached its publishAt but is not on the site yet, and late=true when that
// was more than 30 minutes ago: workers/blog-clock should have started the publishing by then. No dependencies.
// Looks at the site itself, so a run that GitHub skipped is made up for by the next one.
import { readFileSync, readdirSync } from 'node:fs';
import { blogNow, isPublic, japanTime } from '../src/data/blog-schedule.mjs';

const site = process.argv[2] ?? 'https://edgeshift.pages.dev';
const data = new URL('../src/data/blog/', import.meta.url);
const now = blogNow();
const reached = readdirSync(data).filter(name => name.endsWith('.json'))
  .map(name => JSON.parse(readFileSync(new URL(name, data), 'utf8')))
  .filter(post => isPublic(post, now) && post.publishAt);

let missing = [];
if (reached.length > 0) {
  // Not the article's own URL: until 2026-12-29 the site answered 200 for pages that do not exist.
  const response = await fetch(new URL('/sitemap-0.xml', site));
  const sitemap = await response.text();
  if (!response.ok || !sitemap.includes('<urlset')) throw new Error(`Could not read the sitemap of ${site}: ${response.status}`);
  const live = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname));
  missing = reached.filter(post => !live.has(new URL('/' + post.slug + '/', site).pathname));
}
console.error(missing.length ? 'To publish: ' + missing.map(post => post.slug).join(', ') : 'Nothing to publish.');
console.log('due=' + (missing.length > 0));
console.log('late=' + missing.some(post => now - japanTime(post.publishAt) > 30 * 60 * 1000));
