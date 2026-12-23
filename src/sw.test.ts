import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

type Handler = (event: { request: { method: string; mode: string; url: string }; respondWith(r: Promise<Response>): void }) => void;

/** Runs the real src/sw.js with a stand-in network and cache, and asks it for one page. */
function visit(network: (signal: AbortSignal) => Promise<Response>, timer: (run: () => void) => void): Promise<Response> {
  const on: Record<string, Handler> = {};
  const self = { addEventListener: (type: string, fn: Handler) => { on[type] = fn; }, location: { origin: 'https://x.se' } };
  const caches = { match: async () => new Response('saved copy') };
  const fetch = (_url: string, init: { signal: AbortSignal }) => network(init.signal);
  new Function('self', 'caches', 'fetch', 'setTimeout', 'VERSION', 'FILES', readFileSync('src/sw.js', 'utf8'))(self, caches, fetch, timer, 'v', []);
  let answer: Promise<Response> | undefined;
  on.fetch!({ request: { method: 'GET', mode: 'navigate', url: 'https://x.se/dinodeck/' }, respondWith: (r) => { answer = r; } });
  return answer!;
}

test('a page comes from the network when it answers in time, type and all', async () => {
  const r = await visit(async () => new Response('fresh', { headers: { 'content-type': 'text/html' } }), () => {});
  assert.equal(await r.text(), 'fresh');
  assert.equal(r.headers.get('content-type'), 'text/html');
});

test('a page that stalls halfway, fails or errs gives the saved copy', async () => {
  let late = (): void => {};
  const stalled = visit(
    async (signal) => new Response(new ReadableStream({
      start(c) { c.enqueue(new TextEncoder().encode('<!doc')); signal.addEventListener('abort', () => c.error(new Error('aborted'))); },
    })),
    (run) => { late = run; },
  );
  setTimeout(() => late(), 5); // the four seconds are up while the body is still on its way
  assert.equal(await (await stalled).text(), 'saved copy');
  assert.equal(await (await visit(async () => { throw new Error('offline'); }, () => {})).text(), 'saved copy');
  assert.equal(await (await visit(async () => new Response('', { status: 503 }), () => {})).text(), 'saved copy');
});

/** Runs the install step for twenty files and tells which were saved. A minute lasts 5 ms. */
async function install(network: (url: string, signal: AbortSignal) => Promise<Response>): Promise<string[]> {
  const on: Record<string, (event: { waitUntil(p: Promise<unknown>): void }) => void> = {};
  const saved: string[] = [];
  const self = { addEventListener: (type: string, fn: (typeof on)[string]) => { on[type] = fn; }, skipWaiting() {} };
  const caches = { match: async () => undefined, open: async () => ({ put: async (url: string) => { saved.push(url); } }) };
  const files = Array.from({ length: 20 }, (_, i) => [`f${i}`, 'h']);
  const soon = (run: () => void): unknown => setTimeout(run, 5);
  new Function('self', 'caches', 'fetch', 'setTimeout', 'VERSION', 'FILES', readFileSync('src/sw.js', 'utf8'))(
    self, caches, (url: string, init: { signal: AbortSignal }) => network(url, init.signal), soon, 'v', files);
  let done: Promise<unknown> | undefined;
  on.install!({ waitUntil: (p) => { done = p; } });
  await done;
  return saved;
}
const hang = (signal: AbortSignal): Promise<Response> => new Promise((_, no) => signal.addEventListener('abort', () => no(new Error('aborted'))));

test('install: a file that never answers is asked for again, and every file is saved once', async () => {
  let asked = 0;
  const saved = await install(async (url, signal) => (url === 'f7?v=h' && asked++ < 2 ? hang(signal) : new Response('x')));
  assert.equal(asked, 3);
  assert.deepEqual(saved.sort(), Array.from({ length: 20 }, (_, i) => `f${i}?v=h`).sort());
});

test('install: a file that errs, or hangs three times, fails the install so the old version keeps running', async () => {
  await assert.rejects(install(async (url) => new Response('', { status: url === 'f3?v=h' ? 404 : 200 })), /f3\?v=h: 404/);
  let asked = 0;
  await assert.rejects(install(async (url, signal) => (url === 'f3?v=h' ? (asked++, hang(signal)) : new Response('x'))), /aborted/);
  assert.equal(asked, 3);
});
