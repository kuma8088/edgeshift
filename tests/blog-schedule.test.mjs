import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPublic } from '../src/data/blog-schedule.mjs';

const now = Date.parse('2027-01-10T12:00:00Z'); // 21:00 in Japan
const at = (publishAt, date = String(publishAt).slice(0, 10)) => isPublic({ id: 1, date, publishAt }, now);

test('an article without publishAt is public', () => {
  assert.equal(isPublic({ id: 1, date: '2099-01-01' }, now), true);
});

test('publishAt is Japan time, and the article is public from that minute', () => {
  assert.equal(at('2027-01-10 21:00'), true);
  assert.equal(at('2027-01-10 21:01'), false);
  assert.equal(at('2027-01-11 00:00'), false);
});

test('a publishAt written wrong stops the build', () => {
  for (const wrong of ['', null, 0, '2027-01-10', '2027-01-10T21:00', '2027-01-10 21:00:00', '2027-01-10 21:00+09:00',
    '2027/01/10 21:00', '2027-1-10 21:00', '2027-01-10 9:00', '2027-02-30 21:00', '2027-01-10 24:00', '2027-01-10 21:60', '2027-13-01 21:00']) {
    assert.throws(() => at(wrong), /publishAt must look like/, String(wrong));
  }
});

test('a misspelled field stops the build', () => {
  assert.throws(() => isPublic({ id: 1, date: '2027-01-11', publishedAt: '2027-01-11 21:00' }, now), /unknown field "publishedAt"/);
});

test('date must be the day of publishAt', () => {
  assert.throws(() => at('2027-01-11 21:00', '2027-01-10'), /same day/);
});

test('publishAt can be at most 50 days ahead', () => {
  assert.equal(at('2027-03-01 21:00'), false);
  assert.throws(() => at('2027-03-01 21:01'), /more than 50 days/);
});
