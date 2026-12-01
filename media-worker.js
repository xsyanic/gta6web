'use strict';
const GTGTA_MEDIA_CDN = {"films":{"downloading.mp4":{"path":"media/downloading.mp4","size":52214894,"etag":"\"f3fc1c95fa3ee38106ccabc4f124e9f5d937ca421f857a8165bb7a00b1ee647b\""},"downloading-portrait-1280.mp4":{"path":"media/downloading-portrait-1280.mp4","size":30783357,"etag":"\"76450b516bd255735ee900a3716877b60b8e8006ba7d90f7f3b053bc4359b58c\""},"downloading-portrait-1920.mp4":{"path":"media/downloading-portrait-1920.mp4","size":64740737,"etag":"\"d00fa9cc5d70da73a1cba75ac5289b4ed0e8435c7db9714da9a9d1c271194a06\""},"opening.mp4":{"path":"media/opening.mp4","size":46604208,"etag":"\"e7adf9655559f173e635461f4074ebafecf3ff1cba9264dbd3e163a88a54fcd9\""},"studio.mp4":{"path":"media/studio.mp4","size":22426947,"etag":"\"4966028110444ecde1f1e9f4b90ea0be814d07b25d542d4bced28ea5f9b88154\""},"title.mp4":{"path":"media/title.mp4","size":9925139,"etag":"\"d5d0fc2ec4a5fd7e4f5d923b110565adf12b10e4b2ca0318857068a85db62fc7\""},"wasted.mp4":{"path":"media/wasted.mp4","size":2295984,"etag":"\"8ed2e60f163edbe816b44f3ed7fb230af1f2c5f50353d3d4617062159fcdd814\""}}};

// Each clip is downloaded complete (one request, no byte ranges), cached whole,
// and range requests from the video element are answered from the full file.
const mediaCache = 'gtgta-video-full-v1';
const oldCaches = ['gtgta-video-parts-v1'];
const mediaRoot = new URL('media/', self.registration.scope).href;
const supportedFile = /^(?:downloading|title|studio|opening|wasted)(?:-portrait-\d+)?\.mp4$/;
const cdn = typeof GTGTA_MEDIA_CDN === 'object' ? GTGTA_MEDIA_CDN : null;
const directSources = new Map(Object.values(cdn?.films ?? {}).map(film => [new URL(film.path, self.registration.scope).href, film]));
const inFlight = new Map();
const plans = new Map();

function isClip(url) {
  return directSources.has(url) || (url.startsWith(mediaRoot) && supportedFile.test(url.slice(mediaRoot.length).split('?')[0]));
}

// Returns the whole clip as a Blob, from cache when the saved copy is current.
function loadVideo(url, priority = 'high') {
  if (inFlight.has(url)) return inFlight.get(url);
  const job = (async () => {
    const expected = directSources.get(url)?.etag || null;
    let cache = null;
    try { cache = await caches.open(mediaCache); } catch { /* fall back to a plain download */ }
    if (cache) {
      const saved = await cache.match(url);
      if (saved && (!expected || saved.headers.get('X-Source-Version') === expected)) return saved.blob();
    }
    // No Range header: ask for the complete file.
    const response = await fetch(url, {priority, cache: 'no-cache'});
    if (response.status !== 200) {
      await response.body?.cancel();
      throw Error('Video download failed');
    }
    const blob = await response.blob();
    if (cache) {
      const version = expected || response.headers.get('ETag') || response.headers.get('Last-Modified') || '';
      try {
        await cache.put(url, new Response(blob, {headers: {'Content-Type': 'video/mp4', 'X-Source-Version': version}}));
      } catch { /* storage full: still play from memory */ }
    }
    return blob;
  })();
  inFlight.set(url, job);
  const clear = () => { if (inFlight.get(url) === job) inFlight.delete(url); };
  job.then(clear, clear);
  return job;
}

function requestedRange(header, length) {
  if (!header) return {start: 0, end: length - 1};
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, length - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), length - 1) : length - 1;
  return start <= end && start < length ? {start, end} : null;
}

async function videoResponse(request) {
  const blob = await loadVideo(request.url);
  const header = request.headers.get('Range');
  const range = requestedRange(header, blob.size);
  if (!range) {
    return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + blob.size}});
  }
  const headers = {
    'Content-Type': 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Content-Length': String(range.end - range.start + 1)
  };
  if (header) headers['Content-Range'] = 'bytes ' + range.start + '-' + range.end + '/' + blob.size;
  return new Response(blob.slice(range.start, range.end + 1, 'video/mp4'), {status: header ? 206 : 200, headers});
}

async function warmVideos(urls, priority, canContinue) {
  for (const url of urls) {
    if (!canContinue()) return;
    try { await loadVideo(url, priority); }
    catch { /* playback retries using the native URL */ }
  }
}

async function warm(client, urls) {
  const plan = {};
  plans.set(client, plan);
  const canContinue = () => plans.get(client) === plan;
  // The visible loading clip downloads first at high priority; the rest follow at low priority.
  const loading = urls.filter(url => url.includes('/media/downloading'));
  const upcoming = urls.filter(url => !loading.includes(url));
  try {
    await Promise.all([warmVideos(loading, 'high', canContinue), warmVideos(upcoming, 'low', canContinue)]);
  } finally {
    if (plans.get(client) === plan) plans.delete(client);
  }
}

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await Promise.all(oldCaches.map(name => caches.delete(name)));
  await self.clients.claim();
})()));
self.addEventListener('message', event => {
  if (event.data?.type !== 'warm-videos' || !Array.isArray(event.data.urls) || !event.source) return;
  event.waitUntil(warm(event.source.id, event.data.urls.filter(url => typeof url === 'string' && isClip(url))));
});
self.addEventListener('fetch', event => {
  if (event.request.method === 'GET' && isClip(event.request.url)) {
    event.respondWith(videoResponse(event.request).catch(() => fetch(event.request)));
  }
});
