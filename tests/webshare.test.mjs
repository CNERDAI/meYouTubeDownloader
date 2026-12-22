import test from 'node:test';
import assert from 'node:assert/strict';
import { freshSession, withSessionRecovery } from '../server/lib/webshare.js';

const raw = 'http://example1-123456:test%21@p.webshare.io:80';
const failure = new Error('Got error: <urlopen error Tunnel connection failed: 502 Bad Gateway>. Giving up after 10 retries');

test('tunnel failure gets a new session without changing global proxy or account', async () => {
  const previous = process.env.HTTPS_PROXY;
  const result = await withSessionRecovery(proxy => {
    if (!proxy) throw failure;
    assert.equal(process.env.HTTPS_PROXY, previous);
    return new URL(proxy);
  }, raw);
  assert.match(result.username, /^example1-\d{6}$/);
  assert.notEqual(result.username, 'example1-123456');
  assert.equal(result.password, 'test%21');
  assert.equal(result.host, 'p.webshare.io');
});

test('sanitized lookup failures retry only once and propagate final failure', async () => {
  let calls = 0;
  await assert.rejects(withSessionRecovery(() => {
    if (++calls === 1) throw Object.assign(new Error('lookup failed'), { tunnelFailure: true });
    throw failure;
  }, raw), failure);
  assert.equal(calls, 2);
});

test('no rotation for other providers, unsupported credentials, or unrelated failures', async () => {
  for (const input of ['', raw.replace('p.webshare.io', 'example.com'), raw.replace('123456','rotate')]) {
    assert.equal(freshSession(input), null);
  }
  for (const message of ['HTTP Error 502', 'HTTP Error 429', 'Tunnel connection failed: 407', 'certificate verify failed']) {
    let calls = 0;
    await assert.rejects(withSessionRecovery(() => { calls++; throw new Error(message); }, raw));
    assert.equal(calls, 1);
  }
});
