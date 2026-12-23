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
