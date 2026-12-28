// Not edgeshift.tech: this address has none of the zone's rules in front of it.
const SCHEDULE = 'https://edgeshift.pages.dev/blog-schedule.json';
const DISPATCH = 'https://api.github.com/repos/kuma8088/edgeshift/actions/workflows/scheduled-posts.yml/dispatches';

/** Starts scheduled-posts.yml when the time of a waiting article has come. force starts it anyway, to try a new token. */
export async function startPublishing(token: string | undefined, now: number, force: boolean): Promise<string> {
  if (!force) {
    const site = await fetch(SCHEDULE, { signal: AbortSignal.timeout(10_000) });
    // A page that does not exist also answers 200, with HTML. Then json() throws.
    const { waiting } = await site.json() as { waiting: string[] };
    if (!waiting.some(time => Date.parse(time) <= now)) return 'nothing to publish';
  }
  if (!token) throw new Error('GITHUB_TOKEN is not set');
  const response = await fetch(DISPATCH, {
    method: 'POST',
    signal: AbortSignal.timeout(10_000),
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'User-Agent': 'edgeshift-blog-clock',
      'X-GitHub-Api-Version': '2026-03-10',
    },
    body: JSON.stringify({ ref: 'main' }),
  });
  await response.body?.cancel();
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return 'started';
}
