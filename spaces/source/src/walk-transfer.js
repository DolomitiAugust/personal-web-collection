// The first request also negotiates Range support. A 200 is the entire
// archive, so a static server without byte ranges needs just one request.
async function download(url, size, count, onProgress, idleMs) {
  const data = new Uint8Array(size);
  const active = new Set();
  let total = 0, cancelled = false, lastProgress = performance.now();

  // Some HTTP/2 connections deliver otherwise parallel ranges in sequence.
  // A queued part is not stalled if another part is still arriving.
  async function open(start, end) {
    const ctrl = new AbortController();
    let timer;
    const checkIdle = () => {
      const left = idleMs - (performance.now() - lastProgress);
      if (left > 0) timer = setTimeout(checkIdle, left);
      else ctrl.abort();
    };
    const stop = () => {
      clearTimeout(timer);
      active.delete(stop);
      ctrl.abort();
    };
    active.add(stop);
    timer = setTimeout(checkIdle, idleMs);
    try {
      // A distinct cache key prevents intermediate caches and browsers
      // from serializing simultaneous reads of the exact same URL.
      const partUrl = url + (url.includes('?') ? '&' : '?') + 'start=' + start;
      const response = await fetch(partUrl, {
        headers: { Range: 'bytes=' + start + '-' + end },
        cache: 'no-store', signal: ctrl.signal
      });
      lastProgress = performance.now();
      return { response, stop };
    } catch (error) {
      stop();
      throw error;
    }
  }

  async function part(start, end, first) {
    for (let attempt = 0; ; attempt++) {
      let request;
      let invalidRange = false;
      try {
        request = first || await open(start, end);
        const {response} = request;
        const full = first && response.status === 200;
        if (!full && (response.status !== 206 || response.headers.has('content-encoding') ||
            response.headers.get('content-range') !== 'bytes ' + start + '-' + end + '/' + size)) {
          invalidRange = true;
          throw Error('Inconsistent model range');
        }
        const reader = response.body.getReader();
        for (;;) {
          const {value, done} = await reader.read();
          if (done && start === end + 1) return;
          if (done || start + value.length > end + 1) throw Error('Incomplete model range');
          data.set(value, start);
          lastProgress = performance.now();
          start += value.length;
          total += value.length;
          onProgress(total, size);
        }
      } catch (error) {
        // Resume only the missing suffix once. The versioned URL, gzip CRC
        // and final GLB digest guard against a mix of different deployments.
        if (attempt || cancelled || invalidRange || start > end) throw error;
        first = null;
      } finally {
        request?.stop();
      }
    }
  }

  try {
    const first = await open(0, Math.floor(size / count) - 1);
    if (first.response.status === 200) count = 1;
    else if (first.response.status !== 206) throw Error('Model HTTP ' + first.response.status);
    await Promise.all(Array.from({length: count}, (_, i) =>
      part(Math.floor(i * size / count), Math.floor((i+1) * size / count) - 1, i ? null : first)));
    if (total !== size) throw Error('Missing model bytes');
    return data;
  } finally {
    cancelled = true;
    for (const stop of active) stop();
  }
}

export async function packedWalk(url, pack, onProgress, idleMs = 25000) {
  const count = Math.min(6, Math.ceil(pack.size / 950000));
  const data = await download(url, pack.size, count, onProgress, idleMs);
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
  const bytes = await new Response(stream).arrayBuffer();
  if (bytes.byteLength !== pack.bytes) throw Error('Incomplete model');
  if (globalThis.crypto?.subtle) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    if (Array.from(hash, n => n.toString(16).padStart(2,'0')).join('') !== pack.sha)
      throw Error('Mismatched model version');
  }
  return bytes;
}

// Keep the regular GLB path for older browsers and any host serving a stale,
// missing, incomplete or encoded range. The viewer caches only decoded GLBs.
export async function walkResponse(url, pack, report) {
  if (typeof DecompressionStream === 'function') {
    try {
      const archive = './walk.bin?v=' + pack.key;
      let shown = -1;
      const bytes = await packedWalk(archive, pack, (n, total) => {
        const percent = Math.floor(n * 100 / total);
        if (percent !== shown) {
          shown = percent;
          report(percent);
        }
      });
      return new Response(bytes, {headers:{'Content-Length':String(bytes.byteLength)}});
    } catch (error) {
      console.warn('Using original GLB', error);
    }
  }
  return fetch(url, {cache:'force-cache'});
}

// Start the same requests used by TextureLoader and readShade while Three.js
// downloads. Trigger only on 3D entry, never on gallery visits.
export function preloadLighting(asset) {
  for (const file of ['terrace.jpg', 'floor-shade.webp', 'shade.bin']) {
    if (file === 'shade.bin' && typeof DecompressionStream !== 'function') continue;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = file === 'shade.bin' ? 'fetch' : 'image';
    link.crossOrigin = 'anonymous';
    link.href = asset(file);
    document.head.appendChild(link);
  }
}
