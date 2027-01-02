import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JOIN_MS, STOP_MS, chime, hush, peep, play, playLines } from './sound.ts';

// Node has no Web Audio, like WebKit (Playwright) on Windows: the sounds stay silent instead of throwing.
test('sounds without Web Audio do nothing and do not throw', () => {
  assert.equal(typeof (globalThis as { AudioContext?: unknown }).AudioContext, 'undefined');
  assert.doesNotThrow(() => play('audio/x.mp3'));
  assert.doesNotThrow(() => chime('right', 2));
  assert.doesNotThrow(() => { chime('rain'); hush(); });
  assert.doesNotThrow(() => peep('tyrannosaurus-rex', 8000));
});

test('a sentence from clips: in order, a short pause inside it and a longer one after it, and a new sound ends it', async (t) => {
  const heard: string[] = [];
  let current: { onended?: () => void } | undefined;
  const g = globalThis as unknown as Record<string, unknown>;
  const before = { AudioContext: g.AudioContext, fetch: g.fetch };
  t.after(() => Object.assign(g, before));
  const node = { connect: (x: unknown) => x, gain: { setTargetAtTime() {} } };
  g.AudioContext = class {
    state = 'running'; currentTime = 0; destination = node;
    resume() { return Promise.resolve(); }
    createGain() { return node; }
    createBufferSource() {
      const source = { buffer: '', onended: undefined as (() => void) | undefined, connect: (x: unknown) => x, stop() {}, start() { heard.push(source.buffer); current = source; } };
      return source;
    }
    decodeAudioData(url: unknown) { return Promise.resolve(url); }
  };
  g.fetch = (url: string) => Promise.resolve({ ok: true, arrayBuffer: () => url });
  const settle = (): Promise<void> => new Promise((r) => setImmediate(() => setImmediate(r)));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const parts: number[] = [];
  let done = 0;
  playLines([['name', 'ate'], ['others']], () => true, (i) => parts.push(i), () => done++);
  await settle();
  assert.deepEqual(heard, ['name']);
  current!.onended!();
  t.mock.timers.tick(JOIN_MS - 1); await settle();
  assert.deepEqual(heard, ['name'], 'not before the pause is over');
  t.mock.timers.tick(1); await settle();
  assert.deepEqual(heard, ['name', 'ate']);
  current!.onended!();
  t.mock.timers.tick(JOIN_MS); await settle();
  assert.equal(heard.length, 2, 'longer after a full stop');
  t.mock.timers.tick(STOP_MS - JOIN_MS); await settle();
  current!.onended!();
  t.mock.timers.tick(STOP_MS);
  assert.deepEqual([heard, parts, done], [['name', 'ate', 'others'], [0, 1, 2], 1]);

  playLines([['one', 'two']], () => true, undefined, () => done++);
  await settle();
  const one = current!;
  play('tap'); await settle();
  one.onended!();
  t.mock.timers.tick(5000); await settle();
  assert.deepEqual([heard.slice(3), done], [['one', 'tap'], 1]);
});
