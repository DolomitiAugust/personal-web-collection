import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {gzipSync} from 'node:zlib';
import {packedWalk, walkResponse} from '../src/walk-transfer.js';

// Stored gzip blocks give a predictable multi-range fixture without a real house.
const model = Buffer.alloc(2_000_003, 'glTF-test');
const archive = gzipSync(model, {level:0});
const pack = {
  key:'normal', size:archive.length, bytes:model.length,
  sha:createHash('sha256').update(model).digest('hex')
};
const requests = [];
const cut = 4096;
const host = createServer(async (req, res) => {
  const key = new URL(req.url, origin).searchParams.get('v');
  requests.push(req.headers.range);
  if (req.url === '/walk.glb') return res.end(model);
  if (key === 'full') return res.end(archive);
  const [, start, end] = /^bytes=(\d+)-(\d+)$/.exec(req.headers.range).map(Number);
  assert.equal(new URL(req.url, origin).searchParams.get('start'), String(start));
  // Simulate a connection queue: one stream keeps progressing for longer
  // than the idle limit before the other streams receive any headers.
  if (key === 'queued' && start) await new Promise(resolve => setTimeout(resolve, 720));
  const from = key === 'shifted' ? start + 1 : start;
  if (key === 'encoded') res.setHeader('Content-Encoding', 'gzip');
  res.writeHead(206, {'Content-Range':`bytes ${from}-${end}/${archive.length}`});
  if (key === 'queued' && !start) {
    for (let i = 0; i < 5; i++) {
      res.write(archive.subarray(i * cut, (i+1) * cut));
      await new Promise(resolve => setTimeout(resolve, 125));
    }
    res.end(archive.subarray(5 * cut, end + 1));
    return;
  }
  if (!start && ['short','dropped','stalled'].includes(key)) {
    res.write(archive.subarray(0, cut));
    if (key === 'short') res.end();
    if (key === 'dropped') setTimeout(() => res.destroy(), 60);
    return;
  }
  const body = Buffer.from(archive.subarray(start, end + 1));
  if (!start && key === 'corrupt') body[128] ^= 1;
  res.end(body);
});
host.listen(0, '127.0.0.1');
await once(host, 'listening');
const origin = 'http://127.0.0.1:' + host.address().port;
const nativeFetch = globalThis.fetch;
const warn = console.warn;
// Resolve browser-relative URLs while retaining real HTTP and abort behavior.
globalThis.fetch = (url, init) => nativeFetch(new URL(url, origin), init);

async function read(key, metadata = pack) {
  requests.length = 0;
  let last = 0;
  const bytes = await packedWalk('./walk.bin?v=' + key, metadata, (n, total) => {
    assert.equal(total, archive.length);
    assert(n > last && n <= total);
    last = n;
  }, 400);
  assert.equal(last, archive.length);
  assert(model.equals(Buffer.from(bytes)));
}

try {
  await read('normal');
  const ranges = [...requests];
  assert(ranges.length > 1);
  await read('queued');
  assert.deepEqual(requests.sort(), [...ranges].sort());
  await read('full');
  assert.equal(requests.length, 1);
  for (const key of ['short','dropped','stalled']) {
    await read(key);
    const resume = ranges[0].replace('bytes=0-', 'bytes=' + cut + '-');
    assert.deepEqual(requests.sort(), [...ranges, resume].sort());
  }
  for (const key of ['shifted','encoded']) await assert.rejects(read(key), /range/i);
  await assert.rejects(read('corrupt'), e => !(e instanceof assert.AssertionError));
  await assert.rejects(read('normal', {...pack, bytes:model.length + 1}), /incomplete/i);
  if (globalThis.crypto?.subtle)
    await assert.rejects(read('normal', {...pack, sha:'0'.repeat(64)}), /version/i);

  for (const key of ['normal','corrupt']) {
    requests.length = 0;
    const progress = [], warnings = [];
    console.warn = (...args) => warnings.push(args);
    const response = await walkResponse('./walk.glb', {...pack, key}, n => progress.push(n));
    assert(model.equals(Buffer.from(await response.arrayBuffer())));
    assert.equal(warnings.length, key === 'normal' ? 0 : 1);
    assert.equal(requests.includes(undefined), key === 'corrupt');
    if (key === 'normal') assert.equal(progress.at(-1), 100);
  }
  console.log('Walk transfer OK (ranges, full response, recovery, integrity and fallback).');
} finally {
  globalThis.fetch = nativeFetch;
  console.warn = warn;
  host.close();
  host.closeAllConnections();
}
