// Only reviewed, local article HTML belongs here. Never render remote input via set:html.
export interface Post {
  id: number;
  slug: string;
  title: string;
  date: string;
  topic: string;
  description: string;
  cover: string;
  alt: string;
  html: string;
  revision?: {
    date: string;
    text: string;
    sources: { label: string; url: string }[];
  };
}

const files = import.meta.glob<Post>('./blog/*.json', { eager: true, import: 'default' });

export const posts = Object.values(files).sort(
  (a, b) => b.date.localeCompare(a.date) || b.id - a.id,
);

export const pathFor = (post: Post) => '/' + post.slug + '/';

// The next three articles on the same topic, wrapping around, so none is left unlinked.
export const relatedTo = (post: Post) => {
  const same = posts.filter(other => other.topic === post.topic);
  const index = same.findIndex(other => other.id === post.id);
  return [...same.slice(index + 1), ...same.slice(0, index)].slice(0, 3);
};
