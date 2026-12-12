import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

export async function checkDeployment(request = fetch) {
  const read = async path => {
    const response = await request(new URL(path, 'https://band-msg.vercel.app'), {
      redirect: 'error', signal: AbortSignal.timeout(15000)
    });
    assert.equal(response.status, 200, `Unexpected HTTP status at ${path}`);
    return response;
  };
  assert.equal((await (await read('/api/ping')).json()).ok, true);
  assert.equal((await (await read('/manifest.json')).json()).short_name, 'BandChat');
  const html = await (await read('/')).text();
  assert.match(html, /<title>Band Chat( - Discord Clone)?<\/title>/i);
  assert.match(html, /_app\/immutable\//);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await checkDeployment();
  console.log('Production shell, manifest and health endpoint passed.');
}
