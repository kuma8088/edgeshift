// Only reviewed, local article HTML belongs here. Never render remote input via set:html.
import { blogNow, isPublic, japanTime } from './blog-schedule.mjs';

export interface Stop {
  /** The text of an <h2> in html, exactly. */
  heading: string;
  /** Shown instead at the top when the heading is long. */
  short?: string;
  /** The one heading that states the conclusion or the main advice. */
  answer?: boolean;
}

export interface Post {
  id: number;
  slug: string;
  title: string;
  date: string;
  /** "2027-01-10 21:00" in Japan time. Until then the article is left out of the site. Left out: public at once. */
  publishAt?: string;
  topic: string;
  description: string;
  cover: string;
  alt: string;
  html: string;
  /** Words in the title that carry the answer. Leave out when no words clearly do. */
  mark?: string;
  /** 2 to 5 headings shown on the road at the top. Left out: picked by stopsFor. */
  stops?: Stop[];
  revision?: {
    date: string;
    text: string;
    sources: { label: string; url: string }[];
  };
}

const files = import.meta.glob<Post>('./blog/*.json', { eager: true, import: 'default' });

const now = blogNow();

export const posts = Object.values(files).filter(post => isPublic(post, now)).sort(
  (a, b) => b.date.localeCompare(a.date) || b.id - a.id,
);

/** When the waiting articles go public, for the clock that starts the publishing. */
export const waitingTimes = Object.values(files).filter(post => !isPublic(post, now))
  .map(post => new Date(japanTime(post.publishAt)).toISOString()).sort();

export const pathFor = (post: Post) => '/' + post.slug + '/';

// The next three articles on the same topic, wrapping around, so none is left unlinked.
export const relatedTo = (post: Post) => {
  const same = posts.filter(other => other.topic === post.topic);
  const index = same.findIndex(other => other.id === post.id);
  return [...same.slice(index + 1), ...same.slice(0, index)].slice(0, 3);
};

// Opening and closing headings that say nothing about the article.
const GENERIC = /^(はじめに|おわりに|さいごに|最後に|まとめ|参考|参考リンク|関連リンク|前提.*|この記事は.*)$/;

export const headingsOf = (post: Post) =>
  [...post.html.matchAll(/<h2>(.*?)<\/h2>/gs)].map(match => match[1]);

/**
 * Headings for the road at the top, in the order they appear. place counts the <h2>s from 0.
 * Without stops in the data: the first five that are not generic, or none when fewer than two are left.
 */
export const stopsFor = (post: Post): (Stop & { place: number })[] => {
  const fail = (problem: string): never => {
    throw new Error(`src/data/blog/${post.id}.json: ${problem}`);
  };
  if (/<h2\s/.test(post.html)) fail('an <h2> has attributes, so it would get no number');
  if (post.mark && !post.title.includes(post.mark)) fail('mark is not in the title');

  const headings = headingsOf(post);
  if (!post.stops?.length) {
    const picked = headings.map((heading, place) => ({ heading, place }))
      .filter(({ heading }) => !GENERIC.test(heading.trim())).slice(0, 5);
    return picked.length < 2 ? [] : picked;
  }
  if (post.stops.length < 2 || post.stops.length > 5) fail('stops needs 2 to 5 headings');
  if (post.stops.filter(stop => stop.answer).length > 1) fail('stops has more than one answer');
  let place = -1;
  return post.stops.map(stop => {
    const unknown = Object.keys(stop).find(key => !['heading', 'short', 'answer'].includes(key));
    if (unknown) fail(`stops has an unknown field "${unknown}"`);
    // Search after the previous one, so the same heading can appear twice in an article.
    place = headings.indexOf(stop.heading, place + 1);
    if (place < 0) fail(`stops: "${stop.heading}" is not in the article, or not in this order`);
    return { ...stop, place };
  });
};

// Also the articles still waiting, so a mistake stops the build today and not when they are due.
Object.values(files).forEach(stopsFor);
