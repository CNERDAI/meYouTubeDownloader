import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createExtractionGate, createMetadataCache, upstreamError, downloadWithCertificateFallback, H264_1080P_HTTPS_FORMAT} from '../server/lib/youtube-reliability.js';
test('extraction gate serializes requests with a gap and stops requests during rate-limit cooldown', async()=>{
 let time=0,active=0,peak=0;const starts=[];
 const gate=createExtractionGate({gap:5,cooldown:60,now:()=>time,sleep:async ms=>{time+=ms;}});
 const action=async()=>{starts.push(time);peak=Math.max(peak,++active);await Promise.resolve();active--;};
 await Promise.all([gate(action),gate(action),gate(action)]);assert.equal(peak,1);assert.deepEqual(starts,[0,5,10]);
 await assert.rejects(gate(()=>{throw upstreamError('HTTP 429');}),{status:429});
 let called=false;await assert.rejects(gate(()=>{called=true;}),{status:429});assert.equal(called,false);
 time+=61;await gate(action);assert.equal(starts.at(-1),76);
});
test('metadata cache coalesces duplicate requests, expires data, bounds storage, and never caches errors', async()=>{
 let time=0,calls=0;const load=createMetadataCache(async key=>{calls++;if(key==='fail')throw new Error('failed');return {key,calls};},{ttl:10,limit:2,now:()=>time});
 const [a,b]=await Promise.all([load('a'),load('a')]);assert.deepEqual(a,b);assert.equal(calls,1);
 await load('a');assert.equal(calls,1);time=11;await load('a');assert.equal(calls,2);
 await load('b');await load('c');await load('a');assert.equal(calls,5);
 await assert.rejects(load('fail'));await assert.rejects(load('fail'));assert.equal(calls,7);
});
test('upstream messages do not expose credential-bearing URLs',()=>{
 const error=upstreamError('HTTP 429 https://user:secret@proxy.example');assert.equal(error.status,429);assert.ok(!error.message.includes('secret'));assert.equal(error.retryAfter,60);
});

const mp4 = { format: 'mp4', mergeQuality: '1080p', effectiveMerge: '1080p', lastErrorLine: () => '' };
const certificateError = new Error('unable to download video data: [SSL: CERTIFICATE_VERIFY_FAILED]');

test('1080p MP4 recovers from a certificate error with the HTTPS H.264 selector', async () => {
  const attempts = [];
  const file = await downloadWithCertificateFallback({
    ...mp4,
    lastErrorLine: () => 'certificate verify failed: self-signed certificate in certificate chain',
    async attempt(selector) {
      attempts.push(selector);
      if (!selector) throw new Error('Unknown yt-dlp error');
      return 'alternate.mp4';
    },
  });
  assert.deepEqual(attempts, [undefined, H264_1080P_HTTPS_FORMAT]);
  assert.equal(file, 'alternate.mp4');
});

test('a failed H.264 retry reports both failures and does not try again', async () => {
  let attempts = 0;
  const unavailable = new Error('Requested format is not available');
  await assert.rejects(downloadWithCertificateFallback({
    ...mp4,
    async attempt() { throw attempts++ === 0 ? certificateError : unavailable; },
  }), { message: /Certificate verification failed.*H\.264 retry failed: Requested format is not available/, cause: unavailable });
  assert.equal(attempts, 2);
});

test('successful downloads, other quality or format requests, and non-certificate errors do not retry', async () => {
  const attempts = [];
  assert.equal(await downloadWithCertificateFallback({
    ...mp4,
    async attempt(selector) { attempts.push(selector); return 'primary.mp4'; },
  }), 'primary.mp4');
  assert.deepEqual(attempts, [undefined]);

  for (const [options, failure] of [
    [{ format: 'webm' }, certificateError],
    [{ mergeQuality: '720p', effectiveMerge: '720p' }, certificateError],
    [{ effectiveMerge: '720p' }, certificateError],
    [{ mergeQuality: 'highest' }, certificateError],
    [{}, new Error('HTTP 429: Too Many Requests')],
  ]) {
    let calls = 0;
    await assert.rejects(downloadWithCertificateFallback({
      ...mp4, ...options,
      async attempt() { calls++; throw failure; },
    }), error => error === failure);
    assert.equal(calls, 1);
  }
});
