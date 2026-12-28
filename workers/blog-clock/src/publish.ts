// Not edgeshift.tech: this address has none of the zone's rules in front of it.
const SCHEDULE = 'https://edgeshift.pages.dev/blog-schedule.json';
const DISPATCH = 'https://api.github.com/repos/kuma8088/edgeshift/actions/workflows/scheduled-posts.yml/dispatches';

/** GitHub refused the request, so asking again with the same token cannot help. */
export class Refused extends Error {}

/** Starts scheduled-posts.yml when the time of a waiting article has come. force starts it anyway, to try the token. */
export async function startPublishing(token: string | undefined, now: number, force = false): Promise<string> {
  if (!force) {
    const site = await fetch(SCHEDULE);
    // A page that does not exist also answers 200, with HTML. Then json() throws.
    const { waiting } = await site.json() as { waiting: string[] };
    if (!waiting.some(time => Date.parse(time) <= now)) return 'nothing to publish';
  }
  if (!token) throw new Refused('GITHUB_TOKEN is not set');
  const response = await fetch(DISPATCH, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'User-Agent': 'edgeshift-blog-clock',
      'X-GitHub-Api-Version': '2026-03-10',
    },
    body: JSON.stringify({ ref: 'main' }),
  });
  if (response.ok) return 'started';
  const problem = `GitHub answered ${response.status}: ${(await response.text()).slice(0, 200)}`;
  throw [401, 403, 404, 422].includes(response.status) ? new Refused(problem) : new Error(problem);
}
