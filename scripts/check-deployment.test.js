import test from 'node:test';
import assert from 'node:assert/strict';
import {checkDeployment} from './check-deployment.js';

test('checks the public shell, manifest and ping without credentials', async () => {
  const fixtures = {
    '/': '<title>Band Chat</title><script src="/_app/immutable/start.js"></script>',
    '/manifest.json': '{"short_name":"BandChat"}',
    '/api/ping': '{"ok":true}'
  };
  const request = async (url, options) => {
    assert.equal(url.origin, 'https://band-msg.vercel.app');
    assert.equal(options.redirect, 'error');
    return new Response(fixtures[url.pathname]);
  };
  await checkDeployment(request);
  fixtures['/'] = '<title>Deployment unavailable</title>';
  await assert.rejects(checkDeployment(request));
  await assert.rejects(checkDeployment(async () => new Response('', {status: 503})));
});
