// Service worker: the whole app (code, data, pictures, sound) is saved on install, so it runs offline. All but the read-aloud
// texts: they are as large as the rest together, in two languages, so each is saved the first time it is played.
// The build (vite.config.ts) puts two lines above this file: VERSION, unique per build, and FILES,
// every file in dist/ as [name, content hash]. A new deploy therefore changes this file, which is how the browser notices it.
/* global VERSION, FILES */

// The origin is shared with other apps on buildapp.se: only caches with this prefix are ours to delete.
const PREFIX = 'dinodeck-';
const CACHE = PREFIX + VERSION;
const READ = PREFIX + 'read'; // kept from version to version, by content hash
const isRead = (file) => file.startsWith('audio/read/');

self.addEventListener('install', (event) => {
  // Each file is saved under its content hash. A file whose content did not change is copied from the previous
  // version's cache, so a deploy downloads only what changed (all 11 MB once per deploy was the old way).
  // A changed file gets a new address, which skips both the CDN's copy (the previous deploy's for about ten minutes)
  // and, with 'reload', the browser's own HTTP cache (Cloudflare says four hours). Lookups below ignore the query.
  // All or nothing: if one file fails, this version is not installed and the old one keeps running. Files already
  // saved stay in this version's cache, so the next attempt fetches only the rest.
  // A request that never answers would hold the whole install until the browser gives up on it (five minutes in Chrome,
  // measured live 2026-12-23: one file in 779 did). After a minute it is asked for again, twice at most. Eight files
  // at a time, so that minute is spent downloading and not waiting in line.
  const save = async (cache, [file, hash], tries = 3) => {
    const url = `${file}?v=${hash}`;
    const kept = await caches.match(url);
    if (kept) return cache.put(url, kept);
    const stuck = new AbortController();
    const timer = setTimeout(() => stuck.abort(), 60_000);
    try {
      const response = await fetch(url, { cache: 'reload', signal: stuck.signal });
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      await cache.put(url, response);
    } catch (e) {
      if (!stuck.signal.aborted || tries <= 1) throw e;
      return save(cache, [file, hash], tries - 1);
    } finally {
      clearTimeout(timer);
    }
  };
  const queue = FILES.filter(([file]) => !isRead(file));
  const work = async (cache) => { while (queue.length) await save(cache, queue.shift()); };
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.all(Array.from({ length: 8 }, () => work(cache))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE && k !== READ).map((k) => caches.delete(k))))
      // Read-aloud texts that have changed or gone since they were saved.
      .then(() => caches.open(READ))
      .then(async (cache) => {
        const now = new Set(FILES.filter(([file]) => isRead(file)).map(([file, hash]) => new URL(`${file}?v=${hash}`, self.location.href).href));
        await Promise.all((await cache.keys()).filter((r) => !now.has(r.url)).map((r) => cache.delete(r)));
      })
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    // The page itself: network first, so a new deploy shows on the very next load. Saved copy when offline, slow
    // or the server errs. A plain AbortController, not AbortSignal.timeout: that one needs Safari 16.
    const slow = new AbortController();
    setTimeout(() => slow.abort(), 4000);
    event.respondWith(
      fetch(request.url, { cache: 'no-cache', signal: slow.signal })
        // Read to the end inside the four seconds: a page that stalls halfway falls back too, instead of being cut off.
        .then(async (r) => (r.ok ? new Response(await r.blob(), r) : Promise.reject(new Error(String(r.status)))))
        // The saved copy of that very page (the privacy page, the licences), else the app.
        .catch(async () => (await caches.match(request.url, { cacheName: CACHE, ignoreSearch: true })) ?? caches.match('index.html', { cacheName: CACHE, ignoreSearch: true })),
    );
    return;
  }
  const read = FILES.find(([file]) => isRead(file) && new URL(file, self.location.href).pathname === new URL(request.url).pathname);
  if (read) {
    // Asked for whole and not as the player's byte range: a part cannot be saved.
    const url = `${read[0]}?v=${read[1]}`;
    event.respondWith(
      caches.open(READ).then(async (cache) => {
        const hit = await cache.match(url);
        if (hit) return hit;
        const response = await fetch(url);
        if (response.ok) event.waitUntil(cache.put(url, response.clone()).catch(() => {})); // a full disk must not stop the voice
        return response;
      }),
    );
    return;
  }
  // Everything else: saved copy first. Script and style names change with their content, so they never go stale.
  // ignoreVary: a server that answers "Vary: Origin" made the saved script miss for <script crossorigin>,
  // which sends an Origin header the install request did not. These are our own static files: the URL is the whole key.
  event.respondWith(
    caches.match(request, { cacheName: CACHE, ignoreSearch: true, ignoreVary: true }).then((hit) => hit ?? fetch(request)),
  );
});
