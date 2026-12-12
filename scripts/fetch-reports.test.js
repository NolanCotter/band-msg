import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchSummary, summarize } from './fetch-reports.js';

test('only counts are exported', () => {
  const output = summarize([{message: 'private'}, {status:'pending'}, {status:'resolved'}, {status:'__proto__'}]);
  assert.match(output, /pending \| 2/);
  assert.match(output, /other \| 1/);
  assert.doesNotMatch(output, /private|__proto__/);
});

test('missing credentials and query errors do not look like zero reports', async () => {
  await assert.rejects(fetchSummary('', ''), /Configure/);
  await assert.rejects(fetchSummary('https://example.invalid', 'fixture', async () => ({
    ok: true, json: async () => ({status:'error'})
  })), /query failed/);
});

test('fetches the deployed status query', async () => {
  const text = await fetchSummary('https://example.invalid', 'fixture', async (url, options) => {
    assert.equal(url.pathname, '/api/query');
    assert.equal(JSON.parse(options.body).path, 'users:reportStatuses');
    return {ok:true, json:async () => ({status:'success', value:[{status:'reviewed'}]})};
  });
  assert.match(text, /reviewed \| 1/);
});
