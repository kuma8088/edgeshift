// Run after npm run build. No network access or runtime dependencies.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const data = 'src/data/blog';
const posts = readdirSync(data).filter(name => name.endsWith('.json'))
  .map(name => JSON.parse(read(data + '/' + name)));
const sitemap = read('dist/sitemap-0.xml');
const list = read('dist/blog/index.html');
const paths = new Set(posts.map(post => '/' + post.slug + '/'));
assert.equal(paths.size, posts.length);
assert.ok(paths.size >= 22);
assert.ok(JSON.parse(read('dist/_routes.json')).exclude.includes('/api/*'));
for (const path of ['/blog/', ...paths]) {
  const page = read('dist' + path + 'index.html');
  const canonical = page.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical && new URL(canonical).pathname === path, path);
  assert.ok(sitemap.includes('<loc>' + canonical + '</loc>'), path);
  assert.ok(list.includes('href="' + path + '"'), path);
  assert.ok(!page.includes('前回記事URL'), path);

}
for (const post of posts) {
  assert.ok(readFileSync('dist' + post.cover).length > 0, post.cover);
  for (const [, link] of post.html.matchAll(/href="(\/[^"]*)"/g)) {
    assert.ok(paths.has(link), link);
  }
  const page = read('dist/' + post.slug + '/index.html');
  assert.ok(page.includes('src="' + post.cover + '"'));
  assert.ok(page.includes('href="/blog/"'));
  for (const [, id] of page.matchAll(/href="#(section-\d+)"/g)) {
    assert.ok(page.includes('id="' + id + '"'), post.slug);
  }
}
const byId = id => posts.find(post => post.id === id);
assert.ok(byId(441).html.includes('href="/' + byId(433).slug + '/"'));
console.log('Verified blog index and ' + posts.length + ' articles.');
