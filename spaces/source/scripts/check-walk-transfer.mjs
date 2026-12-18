import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {setTimeout as delay} from 'node:timers/promises';
import {gzipSync} from 'node:zlib';
import {packedWalk, readWalk} from '../src/walk-transfer.js';

// A padded JSON chunk makes a valid GLB. Split its single gzip stream at
// arbitrary offsets, not at compression boundaries or equal file sizes.
const model = Buffer.alloc(300_004, 32);
model.write('glTF');
model.writeUInt32LE(2, 4);
model.writeUInt32LE(model.length, 8);
model.writeUInt32LE(model.length - 20, 12);
model.write('JSON{"asset":{"version":"2.0"}}', 16);
const archive = gzipSync(model, {level:0});
const chunks = [archive.subarray(0, 90_003), archive.subarray(90_003, 200_011), archive.subarray(200_011)];
const badHeader = Buffer.from(model);
badHeader.write('HTML');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
function pack(key) {
  // Match even the malformed fixture's digest to isolate header validation.
  return {size:archive.length, bytes:model.length, sha:digest(key === 'badheader' ? badHeader : model),
    parts:chunks.map((b, i) => ({url:'./'+key+'/walk-'+i+'.bin', size:b.length, hash:digest(b)}))};
}

const cut = 4096, idle = 500;
const requests = [], pending = [];
const host = createServer(async (req, res) => {
  const [, key, file] = new URL(req.url, origin).pathname.split('/');
  const range = req.headers.range;
  assert.equal(req.method, 'GET');
  requests.push([file, range]);
  if (file === 'walk.glb') {
    if (key === 'badheader') return res.end(badHeader);
    if (key === 'truncated') return res.end(model.subarray(0, -1));
    const raw = Buffer.from(model);
    if (key === 'stale') raw[raw.length - 1] = 9; // same length, still valid JSON
    return res.end(raw);
  }
  const i = chunks.findIndex((_, n) => file === 'walk-'+n+'.bin');
  assert.notEqual(i, -1);
  const body = chunks[i];
  if (key === 'parallel') {
    // Nothing can arrive until all initial requests have reached the server.
    pending.push(() => res.end(body));
    if (pending.length === chunks.length) pending.splice(0).reverse().forEach(send => send());
    return;
  }
  if (key === 'queued') {
    if (i) await delay(800);
    else for (let j = 0; j < 6; j++) {
      res.write(body.subarray(j*cut, (j+1)*cut));
      await delay(120);
    }
    return res.end(body.subarray(i ? 0 : 6*cut));
  }
  if (i !== 1) return res.end(body);
  if (['missing','stale','truncated','badheader'].includes(key)) return res.writeHead(503).end();
  if (key === 'corrupt' || (key === 'repair' && requests.filter(([name]) => name === file).length === 1)) {
    const bad = Buffer.from(body);
    bad[123] ^= 1;
    return res.end(bad);
  }
  const first = requests.filter(([name]) => name === file).length === 1;
  if (key === 'temporary' && first) return res.writeHead(503).end();
  if (['short','dropped','stalled','ignored','shifted'].includes(key)) {
    if (first) {
      res.write(body.subarray(0, cut));
      if (key === 'dropped') setTimeout(() => res.destroy(), 70);
      else if (key !== 'stalled') res.end();
      return;
    }
    if (key !== 'ignored') {
      const offset = key === 'shifted' ? cut + 1 : cut;
      res.writeHead(206, {'Content-Range':'bytes '+offset+'-'+(body.length-1)+'/'+body.length});
      // Even a correct body must not be used with a shifted Range header.
      return res.end(body.subarray(cut));
    }
  }
  res.end(body);
});
host.listen(0, '127.0.0.1');
await once(host, 'listening');
const origin = 'http://127.0.0.1:' + host.address().port;
const nativeFetch = globalThis.fetch, warn = console.warn;
globalThis.fetch = (url, init) => nativeFetch(new URL(url, origin), init);

function checkModel(bytes) {
  assert(bytes instanceof ArrayBuffer);
  assert(model.equals(Buffer.from(bytes)));
}
async function transfer(key, retry = false, resume = false) {
  requests.length = 0;
  const progress = [];
  checkModel(await packedWalk(pack(key), (n, total) => progress.push([n,total]), idle));
  let last = 0;
  for (const [n, total] of progress) {
    assert.equal(total, archive.length);
    assert(n >= last && n <= total, key+' progress regressed or double-counted');
    last = n;
  }
  assert.equal(last, archive.length);
  const expected = chunks.map((_, i) => ['walk-'+i+'.bin', undefined]);
  if (retry) expected.push(['walk-1.bin', resume ? 'bytes='+cut+'-' : undefined]);
  assert.deepEqual(requests.sort(), expected.sort(), key);
}
function read(key) {
  requests.length = 0;
  return readWalk({url:'./'+key+'/walk.glb', pack:pack(key), cacheName:'test:'+key,
    report:()=>{}, modelReader:r=>r.body.getReader()});
}

try {
  await transfer('parallel');
  await transfer('queued');
  await transfer('temporary', true);
  if(globalThis.crypto?.subtle) await transfer('repair', true);
  for (const key of ['short','dropped','stalled','ignored']) await transfer(key, true, true);
  const reject = metadata => {
    requests.length = 0;
    return assert.rejects(packedWalk(metadata, ()=>{}, idle));
  };
  await reject(pack('shifted'));
  assert(requests.some(([,range]) => range === 'bytes='+cut+'-'));
  await reject(pack('corrupt'));
  await reject({...pack('normal'), bytes:model.length + 1});
  if (globalThis.crypto?.subtle) await reject({...pack('normal'), sha:'0'.repeat(64)});

  console.warn = () => {};
  for (const key of ['normal','missing','corrupt']) {
    checkModel(await read(key));
    assert.equal(requests.filter(([file]) => file === 'walk.glb').length, key === 'normal' ? 0 : 1);
    if (key === 'missing') assert.equal(requests.filter(([file]) => file === 'walk-1.bin').length, 2);
  }
  const invalid = ['truncated','badheader'];
  if (globalThis.crypto?.subtle) invalid.push('stale');
  for (const key of invalid) {
    await assert.rejects(read(key));
    assert(requests.some(([file]) => file === 'walk.glb'));
  }
  console.log('Walk transfer OK (parallel GET, retries, resume, integrity and GLB fallback).');
} finally {
  globalThis.fetch = nativeFetch;
  console.warn = warn;
  host.close();
  host.closeAllConnections();
}
