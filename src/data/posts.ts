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
