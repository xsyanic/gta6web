'use strict';
const GTGTA_MEDIA_CDN = {"origin": "https://media.grandtheftgta.com", "segmentSize": 50331648, "films": {"downloading-2160.mp4": {"path": "/video/f7f1a6ee7067755f/downloading-2160.mp4", "size": 152653793, "etag": "\"f7f1a6ee7067755f068c99453e93b71ace42ded7e68a19094fb4c13214942309\"", "segments": [], "legacy": "/assets/downloading-2160.mp4"}, "downloading-720.mp4": {"path": "/video/a317a0825c534e78/downloading-720.mp4", "size": 25731812, "etag": "\"a317a0825c534e78fe4c5c88a7700dd4555966d4bf36d3285ee5ab2e0ad37338\"", "segments": [], "legacy": "/assets/downloading-720.mp4"}, "downloading-portrait-1280.mp4": {"path": "/video/76450b516bd25573/downloading-portrait-1280.mp4", "size": 30783357, "etag": "\"76450b516bd255735ee900a3716877b60b8e8006ba7d90f7f3b053bc4359b58c\"", "segments": [], "legacy": "/assets/downloading-portrait-1280.mp4"}, "downloading-portrait-1920.mp4": {"path": "/video/361b39cb862f23d7/downloading-portrait-1920.mp4", "size": 64740737, "etag": "\"361b39cb862f23d7a01c22f1939c3b8e9feda76e8b3b998f9dfa29f2735d786c\"", "segments": [], "legacy": "/assets/downloading-portrait-1920.mp4"}, "downloading.mp4": {"path": "/video/f3fc1c95fa3ee381/downloading.mp4", "size": 52214894, "etag": "\"f3fc1c95fa3ee38106ccabc4f124e9f5d937ca421f857a8165bb7a00b1ee647b\"", "segments": [], "legacy": "/assets/downloading.mp4"}, "opening-1440.mp4": {"path": "/video/11f96d401fa291d3/opening-1440.mp4", "size": 460188036, "etag": "\"11f96d401fa291d37be388c8f4e0b87e95a6751270ec4e7963529d4e933a92e5\"", "segments": [], "legacy": "/assets/opening-1440.mp4?cut=37-source"}, "opening-2160.mp4": {"path": "/video/2811a11ca0d758f3/opening-2160.mp4", "size": 700323404, "etag": "\"2811a11ca0d758f3d96d342cd89b470add4fdd17a90192786de918fdf9503754\"", "segments": ["/video/2811a11ca0d758f3/opening-2160-0.mp4", "/video/2811a11ca0d758f3/opening-2160-1.mp4", "/video/2811a11ca0d758f3/opening-2160-2.mp4", "/video/2811a11ca0d758f3/opening-2160-3.mp4", "/video/2811a11ca0d758f3/opening-2160-4.mp4", "/video/2811a11ca0d758f3/opening-2160-5.mp4", "/video/2811a11ca0d758f3/opening-2160-6.mp4", "/video/2811a11ca0d758f3/opening-2160-7.mp4", "/video/2811a11ca0d758f3/opening-2160-8.mp4", "/video/2811a11ca0d758f3/opening-2160-9.mp4", "/video/2811a11ca0d758f3/opening-2160-10.mp4", "/video/2811a11ca0d758f3/opening-2160-11.mp4", "/video/2811a11ca0d758f3/opening-2160-12.mp4", "/video/2811a11ca0d758f3/opening-2160-13.mp4"], "legacy": "/assets/opening-2160.mp4?cut=37-source"}, "opening-720.mp4": {"path": "/video/d776c9efb94adcc6/opening-720.mp4", "size": 187251601, "etag": "\"d776c9efb94adcc6beccca01337b7c3803fbfb5fb8586780324f2d1c169047c5\"", "segments": [], "legacy": "/assets/opening-720.mp4?cut=37-source"}, "opening.mp4": {"path": "/video/460f0469cc6221c3/opening.mp4", "size": 319582274, "etag": "\"460f0469cc6221c317816a99c279c14d3cee930f1efa2546a9313a04375fb850\"", "segments": [], "legacy": "/assets/opening.mp4?cut=37-source"}, "studio-2160.mp4": {"path": "/video/0c7fa613c2f09ae9/studio-2160.mp4", "size": 63080899, "etag": "\"0c7fa613c2f09ae938c20112068a903fdc297948513a727436ab9c85d5d6f994\"", "segments": [], "legacy": "/assets/studio-2160.mp4"}, "studio-720.mp4": {"path": "/video/e72d46765bb7b65c/studio-720.mp4", "size": 11559553, "etag": "\"e72d46765bb7b65ce3bb0fc1eb375815dd10f07904bfba684206012f5d1e90b3\"", "segments": [], "legacy": "/assets/studio-720.mp4"}, "studio.mp4": {"path": "/video/4966028110444ecd/studio.mp4", "size": 22426947, "etag": "\"4966028110444ecde1f1e9f4b90ea0be814d07b25d542d4bced28ea5f9b88154\"", "segments": [], "legacy": "/assets/studio.mp4"}, "title-2160.mp4": {"path": "/video/bc86cf668a79081a/title-2160.mp4", "size": 19930216, "etag": "\"bc86cf668a79081ac3612dfad86df2c445d452316441f0903a43f0b8940fab6f\"", "segments": [], "legacy": "/assets/title-2160.mp4"}, "title-720.mp4": {"path": "/video/13b2d4e3a8b8c00a/title-720.mp4", "size": 4909479, "etag": "\"13b2d4e3a8b8c00a3644c69ba5f223477b511bb16a59a31b700f95b164d1d288\"", "segments": [], "legacy": "/assets/title-720.mp4"}, "title.mp4": {"path": "/video/d5d0fc2ec4a5fd7e/title.mp4", "size": 9925139, "etag": "\"d5d0fc2ec4a5fd7e4f5d923b110565adf12b10e4b2ca0318857068a85db62fc7\"", "segments": [], "legacy": "/assets/title.mp4"}, "wasted-720.mp4": {"path": "/video/ef6e9dc6366df723/wasted-720.mp4", "size": 1351738, "etag": "\"ef6e9dc6366df72366d1cedc3940ee2c2dac8dead9eee5c78abde366275ca212\"", "segments": [], "legacy": "/assets/wasted-720.mp4?cut=hold-title"}, "wasted.mp4": {"path": "/video/8ed2e60f163edbe8/wasted.mp4", "size": 2295984, "etag": "\"8ed2e60f163edbe816b44f3ed7fb230af1f2c5f50353d3d4617062159fcdd814\"", "segments": [], "legacy": "/assets/wasted.mp4?cut=hold-title"}}};

// Cache independent byte ranges so a seek or early Start can use a partial download.
const mediaCache = 'gtgta-video-parts-v1';
const partSize = 4 * 1024 * 1024;
const partsPerBatch = 24; // Each batch spans up to two 48 MiB server parts.
const assetRoot = new URL('assets/', self.registration.scope).href;
const supportedFile = /^(?:downloading|title|studio|opening|wasted)(?:-(?:720|1440|2160))?\.mp4$/;
const descriptions = new Map();
const inFlight = new Map();
const plans = new Map();
const cdn = typeof GTGTA_MEDIA_CDN === 'object' ? GTGTA_MEDIA_CDN : null;
const directSources = new Map(Object.values(cdn?.films ?? {}).map(film => [cdn.origin + film.path, film]));
let storageFull = false;
class NativeTransfer extends Error {}

function isClip(url) {
  return directSources.has(url) || (url.startsWith(assetRoot) && supportedFile.test(url.slice(assetRoot.length).split('?')[0]));
}

function cacheKey(url, parameter) {
  return url + (url.includes('?') ? '&' : '?') + parameter;
}

async function describe(url) {
  const direct = directSources.get(url);
  if (direct) {
    return {url, length:direct.size, version:direct.etag, segments:direct.segments,
      cacheURL:new URL(direct.legacy,self.registration.scope).href};
  }
  let cache;
  try { cache = await caches.open(mediaCache); }
  catch { throw new NativeTransfer('Media storage unavailable'); }
  const key = cacheKey(url,'media-info');
  let response;
  try {
    response = await fetch(url, {method:'HEAD', cache:'no-cache'});
  } catch (error) {
    const previous = await cache.match(key);
    if (previous) return previous.json();
    throw error;
  }
  const length = Number(response.headers.get('Content-Length'));
  if (response.status === 405 || response.status === 501) throw new NativeTransfer('HEAD unavailable');
  if (!response.ok) throw Error('Video metadata unavailable');
  if (!Number.isSafeInteger(length) || length <= 0) throw new NativeTransfer('Unknown video length');
  const version = response.headers.get('ETag') || response.headers.get('Last-Modified');
  if (!version || response.headers.get('Accept-Ranges')?.toLowerCase() !== 'bytes') throw new NativeTransfer('Use native video transfer');
  const info = {url, length, version};
  await cache.put(key, new Response(JSON.stringify(info)));
  return info;
}

function videoInfo(url) {
  if (!descriptions.has(url)) {
    descriptions.set(url, describe(url).catch(error => {
      descriptions.delete(url);
      throw error;
    }));
  }
  return descriptions.get(url);
}

function mediaPart(info, index) {
  const key = cacheKey(info.cacheURL || info.url,'media-part=' + index);
  const start = index * partSize;
  return {index, key, jobKey:key + ' ' + info.version, start, end:Math.min(start + partSize,info.length) - 1};
}

async function savedPart(cache, info, part) {
  const saved = await cache.match(part.key);
  return saved?.headers.get('X-Source-Version') === info.version ? saved : null;
}

async function openRange(info,start,end,priority) {
  const direct = directSources.has(info.url);
  const segment = info.segments?.length ? Math.floor(start / cdn.segmentSize) : -1;
  const offset = segment < 0 ? 0 : segment * cdn.segmentSize;
  const length = segment < 0 ? info.length : Math.min(cdn.segmentSize,info.length - offset);
  const url = segment < 0 ? info.url : cdn.origin + info.segments[segment];
  const wholeObject = direct && start === offset && end === offset + length - 1;
  const headers = {};
  if (!wholeObject) headers.Range = 'bytes=' + (start - offset) + '-' + (end - offset);
  if (!direct && !info.version.startsWith('W/')) headers['If-Range'] = info.version;
  const response = await fetch(url,{headers,cache:direct ? 'default' : 'no-store',priority});
  const version = !direct && (response.headers.get('ETag') || response.headers.get('Last-Modified'));
  const complete = wholeObject ? response.status === 200 : response.status === 206 &&
    response.headers.get('Content-Range') === 'bytes ' + (start - offset) + '-' + (end - offset) + '/' + length;
  if (!complete || (version && version !== info.version)) {
    await response.body?.cancel();
    descriptions.delete(info.url);
    if (!direct && response.status === 200) throw new NativeTransfer('Server returned the complete video');
    throw Error('Video changed or byte range unavailable');
  }
  return response;
}

async function fetchParts(info, parts, cache, priority, canContinue, progress) {
  const {start} = parts[0];
  const {end} = parts[parts.length - 1];
  const response = await openRange(info,start,end,priority);

  // Share and cache each 4 MiB part as soon as it arrives, even inside a larger transfer.
  const reader = response.body.getReader();
  let chunk = new Uint8Array(), offset = 0;
  try {
    for (const part of parts) {
      if (!canContinue()) throw Error('Media preload ended');
      const bytes = new Uint8Array(part.end - part.start + 1);
      for (let written = 0; written < bytes.length;) {
        if (offset === chunk.length) {
          const {value, done} = await reader.read();
          if (done) throw Error('Incomplete video range');
          chunk = value;
          offset = 0;
        }
        const count = Math.min(chunk.length - offset, bytes.length - written);
        bytes.set(chunk.subarray(offset,offset + count),written);
        written += count;
        offset += count;
      }
      if (part.end === end && (offset !== chunk.length || !(await reader.read()).done)) {
        throw Error('Unexpected data after video range');
      }
      if (!storageFull) {
        try { await cache.put(part.key, new Response(bytes, {headers:{'X-Source-Version':info.version}})); }
        catch { storageFull = true; }
      }
      progress.nextIndex = part.index + 1;
      part.finish(null,bytes.buffer);
      part.finish = null;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

function startTransfer(info, parts, cache, priority, canContinue = () => true) {
  const progress = {nextIndex:parts[0].index};
  const pending = parts.map(part => {
    let resolve, reject;
    const promise = new Promise((accept,fail) => { resolve = accept; reject = fail; });
    // A failed preload may have no playback consumer for some parts.
    promise.catch(() => {});
    const job = {promise,progress};
    inFlight.set(part.jobKey,job);
    return {...part,finish(error,bytes) {
      if (inFlight.get(part.jobKey) === job) inFlight.delete(part.jobKey);
      if (error) reject(error);
      else resolve(bytes);
    }};
  });
  return fetchParts(info,pending,cache,priority,canContinue,progress).catch(error => {
    for (const part of pending) part.finish?.(error);
    throw error;
  });
}

async function getPart(info, index, warmOnly = false) {
  const cache = await caches.open(mediaCache);
  const part = mediaPart(info,index);
  const saved = await savedPart(cache,info,part);
  if (saved) return warmOnly ? null : saved.arrayBuffer();
  const active = inFlight.get(part.jobKey);
  // A seek well ahead of the preload can fetch its part immediately.
  if (active && (warmOnly || index <= active.progress.nextIndex + 1)) {
    try { return await active.promise; }
    catch (error) { if (error instanceof NativeTransfer) throw error; }
    const retry = inFlight.get(part.jobKey);
    if (retry) return retry.promise;
  }
  const complete = startTransfer(info,[part],cache,warmOnly ? 'low' : 'high');
  const ready = inFlight.get(part.jobKey).promise;
  await complete;
  return ready;
}

async function warmBatch(info, first, end, priority, canContinue) {
  const cache = await caches.open(mediaCache);
  const parts = Array.from({length:end-first},(_,offset) => mediaPart(info,first+offset));
  const saved = await Promise.all(parts.map(part => savedPart(cache,info,part).then(Boolean)));
  for (let offset = 0; offset < parts.length && canContinue();) {
    if (saved[offset]) { offset++; continue; }
    if (inFlight.has(parts[offset].jobKey)) {
      await getPart(info,parts[offset++].index,true);
      continue;
    }
    let next = offset + 1;
    while (next < parts.length && !saved[next] && !inFlight.has(parts[next].jobKey)) next++;
    const missing = parts.slice(offset,next);
    try { await startTransfer(info,missing,cache,priority,canContinue); }
    catch (error) {
      if (error instanceof NativeTransfer || missing.length === 1) throw error;
      // Keep the completed parts and resume with ordinary ranges after an interrupted batch.
      for (const part of missing) {
        if (!canContinue()) return;
        await getPart(info,part.index,true);
      }
    }
    offset = next;
  }
}

function requestedRange(header, length) {
  if (!header) return {start:0, end:length - 1};
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0,length - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), length - 1) : length - 1;
  return start <= end && start < length ? {start,end} : null;
}

async function videoResponse(request) {
  const info = await videoInfo(request.url);
  const header = request.headers.get('Range');
  const range = requestedRange(header,info.length);
  if (!range) return fetch(request);
  const headers = {'Content-Type':'video/mp4', 'Accept-Ranges':'bytes', 'Content-Length':String(range.end-range.start+1)};
  if (header) headers['Content-Range'] = 'bytes ' + range.start + '-' + range.end + '/' + info.length;

  let cursor = range.start;
  let canceled = false;
  // Start the first read before sending headers so ordinary streaming can recover from a failed cache lookup.
  let first = await getPart(info,Math.floor(cursor / partSize));
  const stream = new ReadableStream({
    async pull(controller) {
      const index = Math.floor(cursor / partSize);
      const bytes = first || await getPart(info,index);
      first = null;
      if (canceled) return;
      const offset = cursor - index * partSize;
      const count = Math.min(bytes.byteLength - offset, range.end - cursor + 1);
      controller.enqueue(new Uint8Array(bytes,offset,count));
      cursor += count;
      if (cursor > range.end) controller.close();
    },
    cancel() { canceled = true; first = null; }
  });
  return new Response(stream,{headers,status:header ? 206 : 200});
}

async function warmVideos(urls, priority, canContinue) {
  for (const url of urls) {
    if (!canContinue()) return;
    try {
      // A new loading screen can encounter a replaced movie under the same name.
      descriptions.delete(url);
      const info = await videoInfo(url);
      const partCount = Math.ceil(info.length / partSize);
      const batchSize = info.segments?.length ? cdn.segmentSize / partSize : partsPerBatch;
      for (let index = 0; index < partCount; index += batchSize) {
        if (!canContinue()) return;
        await warmBatch(info,index,Math.min(index + batchSize,partCount),priority,canContinue);
      }
    } catch (error) {
      // Hosts without range support can still warm their ordinary HTTP cache.
      if (!canContinue()) return;
      if (!(error instanceof NativeTransfer)) continue;
      try {
        const response = await fetch(url,{priority,cache:'force-cache'});
        if (response.ok) await response.body?.pipeTo(new WritableStream());
      } catch { /* Playback retries using the native URL. */ }
    }
  }
}

async function warm(client, urls) {
  const plan = {};
  plans.set(client,plan);
  const canContinue = () => plans.get(client) === plan && !storageFull;
  // The visible loading clip can share larger transfers with the player from the start.
  const loading = urls.filter(url => (directSources.get(url)?.legacy || url).includes('/assets/downloading'));
  const upcoming = urls.filter(url => !loading.includes(url));
  try {
    await Promise.all([warmVideos(loading,'high',canContinue),warmVideos(upcoming,'low',canContinue)]);
  } finally {
    if (plans.get(client) === plan) plans.delete(client);
  }
}

self.addEventListener('install',event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event => event.waitUntil(self.clients.claim()));
self.addEventListener('message',event => {
  if (event.data?.type !== 'warm-videos' || !Array.isArray(event.data.urls) || !event.source) return;
  event.waitUntil(warm(event.source.id,event.data.urls.filter(url => typeof url === 'string' && isClip(url))));
});
self.addEventListener('fetch',event => {
  if (event.request.method === 'GET' && isClip(event.request.url)) {
    event.respondWith(videoResponse(event.request).catch(() => fetch(event.request)));
  }
});
