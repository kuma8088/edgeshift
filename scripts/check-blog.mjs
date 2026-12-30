// Run after npm run build. No runtime dependencies.
// With the URL of a local server (npx wrangler pages dev dist), also opens the top page and every sitemap page.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { blogNow, isPublic, japanTime } from '../src/data/blog-schedule.mjs';

const read = path => readFileSync(path, 'utf8');
const data = 'src/data/blog';
const all = readdirSync(data).filter(name => name.endsWith('.json'))
  .map(name => JSON.parse(read(data + '/' + name)));
const now = blogNow(); // Set BLOG_NOW to the same time as in the build
const posts = all.filter(post => isPublic(post, now));
const waiting = all.filter(post => !isPublic(post, now));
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
    // Another article, or a file to download or enlarge.
    assert.ok(paths.has(link) || statSync('dist' + link, { throwIfNoEntry: false })?.isFile(), link);
  }
  const page = read('dist/' + post.slug + '/index.html');
  assert.ok(page.includes('src="' + post.cover + '"'));
  assert.ok(page.includes('href="/blog/"'));
  for (const [, id] of page.matchAll(/href="#(section-\d+)"/g)) {
    assert.ok(page.includes('id="' + id + '"'), post.slug);
  }
  // The road in the head: each number leads to the heading with the same number.
  const top = page.split('aria-label="この記事の主な見出し"')[1]?.split('</nav>')[0] ?? '';
  const stops = [...top.matchAll(/href="#(section-\d+)" data-stop="(\d)"( data-answer)?/g)];
  const count = stops.length; // 0 when an article has fewer than two headings to choose from
  assert.ok(count === 0 || (count >= 2 && count <= 5), post.slug + ': ' + count + ' headings on the road');
  stops.forEach(([, id, number, answer], index) => {
    assert.equal(Number(number), index + 1);
    assert.ok(page.includes('<h2 id="' + id + '" data-stop="' + number + '"' + (answer ?? '') + '>'), post.slug);
  });
}
// Articles waiting for their publishAt are nowhere in the built site.
// To check their links and pages as well, build and run this with BLOG_NOW set to the publishAt.
const built = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && /\.(html|xml|js|mjs|json)$/.test(entry.name))
  .map(entry => entry.parentPath + '/' + entry.name);
for (const post of waiting) {
  assert.ok(readFileSync('dist' + post.cover).length > 0, post.cover);
  for (const path of built) {
    const text = read(path);
    assert.ok(!text.includes('/' + post.slug + '/') && !text.includes(post.title), post.slug + ' is not public yet, but is in ' + path);
  }
}
assert.deepEqual(JSON.parse(read('dist/blog-schedule.json')).waiting,
  waiting.map(post => new Date(japanTime(post.publishAt)).toISOString()).sort());
const byId = id => posts.find(post => post.id === id);
assert.ok(byId(441).html.includes('href="/' + byId(433).slug + '/"'));

// Sitemap: only pages meant for search, and true dates on the articles.
const entries = [...sitemap.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)]
  .map(([, loc, lastmod]) => ({ path: new URL(loc).pathname, lastmod }));
assert.equal(entries.length, sitemap.split('<loc>').length - 1);
const listed = new Map(entries.map(entry => [entry.path, entry.lastmod]));
const noindex = readdirSync('src/layouts').filter(name => read('src/layouts/' + name).includes('noindex'));
const pages = readdirSync('src/pages', { recursive: true })
  .filter(name => name.endsWith('.astro') && !name.includes('['));
const hidden = pages.filter(name => noindex.some(layout => read('src/pages/' + name).includes(layout)))
  .map(name => '/' + name.replace(/(index)?\.astro$/, '/').replace(/\/+$/, '') + '/');
assert.ok(hidden.includes('/admin/') && hidden.includes('/auth/login/'));
for (const path of [...hidden, '/newsletter/confirmed/', '/newsletter/unsubscribed/', '/newsletter/archive/', '/shop/', '/shop/success/', '/courses/elementor-manual/']) {
  assert.ok(!listed.has(path), 'should not be in the sitemap: ' + path);
}
for (const path of ['/', '/blog/', '/contact/', '/privacy/', '/works/', '/about/', '/notedock/', '/polaris-planner/']) {
  assert.ok(listed.has(path), 'missing from the sitemap: ' + path);
}
// The old course takes no new registrations: no form on its page, and nothing on the site calls the register endpoint.
const closed = read('dist/courses/elementor-manual/index.html');
assert.ok(!/<(form|input|astro-island)/.test(closed) && closed.includes('content="noindex"'));
for (const entry of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(js|mjs|html)$/.test(entry.name)) continue;
  const path = entry.parentPath + '/' + entry.name;
  assert.ok(!read(path).includes('/auth/register'), path);
}
const dates = new Map(posts.map(post => ['/' + post.slug + '/', post.revision?.date ?? post.date]));
for (const [path, lastmod] of listed) {
  assert.equal(lastmod?.slice(0, 10), dates.get(path), 'lastmod of ' + path);
}

// Related articles: same topic, never itself, and every article is linked at least once.
const linked = new Map(posts.map(post => [post.slug, 0]));
for (const post of posts) {
  const section = read('dist/' + post.slug + '/index.html').split('の関連記事</h2>')[1]?.split('</section>')[0] ?? '';
  const slugs = [...section.matchAll(/<a href="\/([^"]+)\/"/g)].map(match => match[1]);
  assert.ok(slugs.length <= 3 && new Set(slugs).size === slugs.length, post.slug);
  for (const slug of slugs) {
    const other = posts.find(item => item.slug === slug);
    assert.ok(other && other.id !== post.id && other.topic === post.topic, post.slug + ' -> ' + slug);
    linked.set(slug, linked.get(slug) + 1);
  }
}
const orphans = [...linked].filter(([, count]) => count === 0).map(([slug]) => slug);
assert.deepEqual(orphans, [], 'never shown as related');
// Without 404.html, Cloudflare Pages answers a missing page with the top page and 200.
const missing = read('dist/404.html');
assert.ok(missing.includes('ページが見つかりません') && missing.includes('content="noindex"') && !sitemap.includes('/404'));
const popular = [...missing.matchAll(/<a href="(\/[^"]+)" class="group/g)].map(match => match[1]);
assert.ok(popular.length === 3 && popular.every(path => paths.has(path)), 'articles on the 404 page: ' + popular);
const server = process.argv[2];
if (server) {
  const open = async path => {
    const response = await fetch(new URL(path, server), { redirect: 'manual' });
    assert.equal(response.status, 200, path);
    return response.text();
  };
  for (const path of listed.keys()) {
    assert.ok(!(await open(path)).includes('noindex'), 'noindex: ' + path);
  }
  for (const path of ['/no-such-page/', '/no-such-page', '/blog/no-such/', '/polaris-planner/no-such/', '/sitemap.xml']) {
    const response = await fetch(new URL(path, server));
    assert.equal(response.status, 404, path);
    assert.ok((await response.text()).includes('ページが見つかりません'), path);
  }
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 3);
  const section = (await open('/')).split('id="latest-posts"')[1]?.split('</section>')[0] ?? '';
  assert.deepEqual([...section.matchAll(/<a href="(\/[^"]+)" class="group/g)].map(match => match[1]),
    latest.map(post => '/' + post.slug + '/'));
  console.log('Verified the top page and ' + listed.size + ' sitemap pages on ' + server);
}

// Fonts: characters the articles use should be in the one file that every page already loads.
const core = read('src/styles/fonts.css').split('400-core.woff2')[1].match(/unicode-range:([^}]+)/)[1]
  .split(',').map(range => range.slice(2).split('-').map(code => parseInt(code, 16)));
const text = posts.map(post => post.title + post.description + post.html.replace(/<[^>]+>/g, '')).join('');
const extra = [...new Set(text)].filter(letter => {
  const code = letter.codePointAt(0);
  return code > 32 && !core.some(([from, to = from]) => code >= from && code <= to);
});
console.log(extra.length + ' characters outside the core font' +
  (extra.length > 40 ? ': run scripts/build-fonts.py again to keep the articles light.' : '.'));
console.log('Verified blog index and ' + posts.length + ' articles. Waiting for publishAt: ' + waiting.length + '.');
