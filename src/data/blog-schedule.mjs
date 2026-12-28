// When an article goes public. Used by the build, scripts/check-blog.mjs and scripts/due-posts.mjs.
const FIELDS = ['id', 'slug', 'title', 'date', 'publishAt', 'topic', 'description', 'cover', 'alt', 'html', 'mark', 'stops', 'revision'];
const DAY = 24 * 60 * 60 * 1000;
// GitHub turns the timer off after 60 days without activity in the repository.
const MAX_DAYS = 50;

/** "2027-01-10 21:00" in Japan time, as milliseconds. NaN when it is written any other way. */
export const japanTime = text => {
  if (typeof text !== 'string' || !/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(text)) return NaN;
  const time = Date.parse(text.replace(' ', 'T') + ':00+09:00');
  // Date.parse turns February 30 into March 2, so compare with what was written.
  return !Number.isNaN(time) && new Date(time + 9 * 60 * 60 * 1000).toISOString().slice(0, 16).replace('T', ' ') === text ? time : NaN;
};

/** The time to build for. BLOG_NOW="2027-01-10 21:00" shows the blog as it will be at that time. */
export const blogNow = () => {
  if (!process.env.BLOG_NOW) return Date.now();
  const now = japanTime(process.env.BLOG_NOW);
  if (Number.isNaN(now)) throw new Error('BLOG_NOW must look like "2027-01-10 21:00" (Japan time)');
  return now;
};

/** Whether the article is public at that time. Without publishAt it always is. A mistake throws, and stops the build. */
export const isPublic = (post, now) => {
  const fail = problem => {
    throw new Error(`src/data/blog/${post.id}.json: ${problem}`);
  };
  // A misspelled publishAt would otherwise publish the article at once.
  const unknown = Object.keys(post).find(key => !FIELDS.includes(key));
  if (unknown) fail(`unknown field "${unknown}"`);
  if (!('publishAt' in post)) return true;
  const time = japanTime(post.publishAt);
  if (Number.isNaN(time)) fail('publishAt must look like "2027-01-10 21:00" (Japan time)');
  if (post.publishAt.slice(0, 10) !== post.date) fail('date must be the same day as publishAt');
  if (time - now > MAX_DAYS * DAY) fail(`publishAt is more than ${MAX_DAYS} days ahead`);
  return time <= now;
};
