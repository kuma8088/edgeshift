import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Refused, startPublishing } from '../src/publish.ts';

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
    assert.equal(await startPublishing('key', now), 'nothing to publish');
    assert.equal(sent.length, 0);
  }
});

test('starts the workflow on main from the minute an article is due', async () => {
  const sent = answer(waiting('2027-01-20T12:00:00.000Z', '2027-01-10T12:00:00.000Z'));
  assert.equal(await startPublishing('key', now), 'started');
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

test('an expired or missing token is refused, and is not tried again', async () => {
  const due = waiting('2027-01-10T12:00:00.000Z');
  answer(due, new Response('{"message":"Bad credentials"}', { status: 401 }));
  await assert.rejects(startPublishing('old', now), (error: Error) => error instanceof Refused && /401.*Bad credentials/.test(error.message));
  const sent = answer(due);
  await assert.rejects(startPublishing(undefined, now), Refused);
  assert.equal(sent.length, 0);
});

test('a failure at GitHub or a site without the schedule is an error to try again', async () => {
  answer(waiting('2027-01-10T12:00:00.000Z'), new Response('busy', { status: 503 }));
  await assert.rejects(startPublishing('key', now), (error: Error) => !(error instanceof Refused) && /503/.test(error.message));
  const sent = answer('<!doctype html>');
  await assert.rejects(startPublishing('key', now), (error: Error) => !(error instanceof Refused));
  assert.equal(sent.length, 0);
});
