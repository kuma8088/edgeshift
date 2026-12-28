import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { startPublishing } from '../src/publish.ts';

const now = Date.parse('2027-01-10T12:00:00Z');
const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

/** Answers for the site and for GitHub. Returns the requests that reached GitHub. */
const answer = (site: string, github = new Response('{"workflow_run_id":1}')) => {
  const sent: Request[] = [];
  globalThis.fetch = async (input, init) => {
    const request = new Request(input as string, init);
    if (new URL(request.url).hostname === 'edgeshift.pages.dev') return new Response(site);
    sent.push(request);
    return github;
  };
  return sent;
};
const waiting = (...times: string[]) => JSON.stringify({ waiting: times });

test('leaves GitHub alone when no article is due', async () => {
  for (const site of [waiting(), waiting('2027-01-10T12:01:00.000Z')]) {
    const sent = answer(site);
    assert.equal(await startPublishing('key', now, false), 'nothing to publish');
    assert.equal(sent.length, 0);
  }
});

test('starts the workflow on main from the minute an article is due', async () => {
  const sent = answer(waiting('2027-01-20T12:00:00.000Z', '2027-01-10T12:00:00.000Z'));
  assert.equal(await startPublishing('key', now, false), 'started');
  assert.equal(sent.length, 1);
  assert.equal(sent[0].method + ' ' + sent[0].url,
    'POST https://api.github.com/repos/kuma8088/edgeshift/actions/workflows/scheduled-posts.yml/dispatches');
  assert.equal(sent[0].headers.get('authorization'), 'Bearer key');
  assert.ok(sent[0].headers.get('user-agent'));
  assert.deepEqual(await sent[0].json(), { ref: 'main' });
});

test('force starts it with no article due', async () => {
  answer(waiting());
  assert.equal(await startPublishing('key', now, true), 'started');
});

test('an expired or missing token, or a failure at GitHub, is an error', async () => {
  const due = waiting('2027-01-10T12:00:00.000Z');
  for (const status of [401, 503]) {
    answer(due, new Response('{}', { status }));
    await assert.rejects(startPublishing('key', now, false), new Error('GitHub answered ' + status));
  }
  const sent = answer(due);
  await assert.rejects(startPublishing(undefined, now, false), /GITHUB_TOKEN is not set/);
  assert.equal(sent.length, 0);
});

test('a site without the schedule is an error, and GitHub is left alone', async () => {
  const sent = answer('<!doctype html>');
  await assert.rejects(startPublishing('key', now, false), SyntaxError);
  assert.equal(sent.length, 0);
});
