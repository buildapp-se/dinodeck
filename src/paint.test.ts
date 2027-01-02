import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { AREA, COLOURS, ERASER, FILL, LAST, MAX_CHARS, MAX_POINTS, PAINT_KEY, PATTERNS, SEEN, WIDTHS, addPoint, limit, paintStore, parseArt, partAt, partsOf, pixelsOf, rgb, shade, simplify, type Stroke } from './paint.ts';
import { isBackup, parseState } from './state.ts';

const ids = ['triceratops', 'spinosaurus', 'stegosaurus'];
const red: Stroke = { c: 0, w: 1, p: [10, 20, 30, 40] };
const blue: Stroke = { c: 6, w: 0, p: [500, 500] };
const ground: Stroke = { c: 2, w: FILL, p: [] };

/** A stand-in for localStorage; `mode` makes it full (writes fail) or blocked (everything fails). */
function storage(ctx: TestContext) {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  ctx.after(() => { if (before) Object.defineProperty(globalThis, 'localStorage', before); else delete (globalThis as { localStorage?: unknown }).localStorage; });
  const s = { mode: 'ok' as 'ok' | 'full' | 'blocked', raw: new Map<string, string>() };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (k: string) => { if (s.mode === 'blocked') throw new Error('blocked'); return s.raw.get(k) ?? null; },
    setItem: (k: string, v: string) => { if (s.mode !== 'ok') throw new Error(s.mode); s.raw.set(k, v); },
  } });
  return s;
}

test('strokes come back as they were saved, under a key of their own', (ctx) => {
  const s = storage(ctx);
  paintStore(ids).set('triceratops', [ground, red, { ...blue, c: ERASER }]);
  assert.deepEqual([...s.raw.keys()], ['dinodeck-paint']);
  assert.deepEqual(paintStore(ids).of('triceratops'), [ground, red, { ...blue, c: ERASER }]);
  assert.deepEqual(paintStore(ids).of('spinosaurus'), []);
});

test('a pattern over the whole animal is saved and read back', (ctx) => {
  storage(ctx);
  const all = PATTERNS.map((_, i): Stroke => ({ c: 1, w: FILL + 1 + i, p: [] }));
  paintStore(ids).set('triceratops', all);
  assert.deepEqual(paintStore(ids).of('triceratops'), all);
});

test('junk is dropped, numbers are clamped, an animal of a newer version is kept untouched', (ctx) => {
  for (const junk of [null, 7, 'x', [], {}, { art: null }, { art: 'x' }]) assert.deepEqual(parseArt(junk, ids), {});
  const newer = [{ c: 99, w: 'glitter', p: 'curves' }];
  assert.deepEqual(parseArt({ v: 1, art: {
    triceratops: [red, null, 5, { ...red, c: ERASER + 1 }, { ...red, c: 0.5 }, { ...red, w: LAST + 1 }, { c: 1, w: AREA, p: [] }, { ...red, w: -1 }, { c: 1, w: 1 }, { c: 1, w: 1, p: [5] },
      { c: 1, w: 1, p: [-5, 2000, 'a', 3, 1.4, 7, 9] }, { c: 1, w: FILL, p: [1, 2] }],
    spinosaurus: 'x', stegosaurus: [{}], 'new-dino': newer, '<b>': [red], __proto__x: [red],
  } }, ids), { triceratops: [red, { c: 1, w: 1, p: [0, 1000, 1, 7] }, { c: 1, w: FILL, p: [] }], 'new-dino': newer });
  const s = storage(ctx);
  s.raw.set(PAINT_KEY, '{nope');
  assert.deepEqual(paintStore(ids).of('triceratops'), []);
});

test('points closer than a finger can tell apart are skipped', () => {
  const p = [100, 100];
  assert.equal(addPoint(p, 105, 105), false);
  assert.equal(addPoint(p, 108, 100), true);
  assert.equal(addPoint(p, 101, 100), false, 'measured from the last point kept');
  assert.deepEqual(p, [100, 100, 108, 100]);
});

test('past the limit the oldest strokes go, but not the colour the whole animal has', () => {
  const long = (points: number, c: number): Stroke => ({ c, w: 0, p: Array.from({ length: points * 2 }, (_, i) => i % 1000) });
  const fits = [long(MAX_POINTS - 1, 1), ground];
  assert.equal(limit(fits), fits);
  assert.deepEqual(limit([long(0.75 * MAX_POINTS, 1), long(0.375 * MAX_POINTS, 2), long(0.5 * MAX_POINTS, 3)]).map((s) => s.c), [2, 3]);
  assert.deepEqual(limit([ground, long(0.75 * MAX_POINTS, 1), long(0.75 * MAX_POINTS, 3)]), [ground, long(0.75 * MAX_POINTS, 3)]);
  const one = limit([red, long(MAX_POINTS + 10, 4)]);
  assert.deepEqual([one.length, one[0]!.p.length, one[0]!.c], [1, 2 * MAX_POINTS, 4]);
});

/** A finger that scribbles for `secs`, one point per frame at 60 Hz. */
const scribble = (secs: number): number[] => {
  const p: number[] = [];
  for (let f = 0; f < secs * 60; f++) addPoint(p, Math.round(500 + 400 * Math.sin(f / 9)), Math.round(500 + 300 * Math.sin(f / 50)));
  return p;
};

test('five minutes of colouring: the first stroke is still there', () => {
  const strokes = [blue, ...Array.from({ length: 100 }, (): Stroke => ({ c: 0, w: 1, p: scribble(3) }))];
  assert.equal(limit(strokes)[0], blue);
});

test('a saved stroke has fewer points and the same shape', () => {
  assert.deepEqual(simplify([5, 5]), [5, 5]);
  assert.deepEqual(simplify([0, 0, 50, 1, 100, 0]), [0, 0, 100, 0]);
  assert.deepEqual(simplify([0, 0, 100, 0, 0, 0]), [0, 0, 100, 0, 0, 0], 'there and back');
  const [p, q] = [scribble(10), simplify(scribble(10))];
  assert.ok(q.length < p.length * 0.8, `${q.length} of ${p.length}`);
  for (let i = 0; i < p.length; i += 2) {
    let off = Infinity;
    for (let j = 0; j + 3 < q.length; j += 2) {
      const [ax, ay, dx, dy] = [q[j]!, q[j + 1]!, q[j + 2]! - q[j]!, q[j + 3]! - q[j + 1]!];
      const k = Math.min(1, Math.max(0, ((p[i]! - ax) * dx + (p[i + 1]! - ay) * dy) / (dx * dx + dy * dy)));
      off = Math.min(off, Math.hypot(p[i]! - ax - k * dx, p[i + 1]! - ay - k * dy));
    }
    assert.ok(off <= 2.001, `point ${i / 2} is ${off} away`);
  }
});

test('paintings never take the room the collection needs', (ctx) => {
  const s = storage(ctx);
  const many = Array.from({ length: 40 }, (_, i) => `dino-${i}`);
  const store = paintStore(many);
  const big: Stroke = { c: 0, w: 1, p: Array.from({ length: 2 * MAX_POINTS }, (_, i) => 100 + (i % 900)) };
  for (const id of many) store.set(id, [big]);
  assert.ok(s.raw.get(PAINT_KEY)!.length <= MAX_CHARS);
  assert.deepEqual(store.of('dino-39'), [big], 'still there in this session');
});

test('two tabs that paint different animals keep both', (ctx) => {
  const s = storage(ctx);
  const [a, b] = [paintStore(ids), paintStore(ids)];
  a.of('triceratops'); b.of('triceratops');
  a.set('triceratops', [red]);
  b.set('spinosaurus', [blue]);
  a.set('stegosaurus', [ground]);
  assert.deepEqual(JSON.parse(s.raw.get(PAINT_KEY)!), { v: 1, art: { triceratops: [red], spinosaurus: [blue], stegosaurus: [ground] } });
  assert.equal(a.of('spinosaurus'), a.of('spinosaurus'), 'the same array until something changes');
});

test('full or blocked storage: the painting lives on in the session, and is saved once there is room', (ctx) => {
  const s = storage(ctx);
  const tab = paintStore(ids);
  tab.set('triceratops', [red]);
  s.mode = 'full';
  tab.set('triceratops', [red, blue]);
  assert.deepEqual(tab.of('triceratops'), [red, blue]);
  s.mode = 'ok';
  paintStore(ids).set('spinosaurus', [blue]); // another tab
  assert.deepEqual([tab.of('triceratops'), tab.of('spinosaurus')], [[red, blue], [blue]]);
  tab.set('stegosaurus', [red]);
  assert.deepEqual(paintStore(ids).of('triceratops'), [red, blue]);
  s.mode = 'blocked';
  const alone = paintStore(ids);
  alone.set('triceratops', [blue]);
  assert.deepEqual(alone.of('triceratops'), [blue]);
});

test('a save file carries the paintings; one from before them loads and leaves none; a reset removes them', (ctx) => {
  storage(ctx);
  const store = paintStore(ids);
  store.set('triceratops', [red]);
  const state = parseState(JSON.stringify({ won: ['spinosaurus'] }), ids, 'sv');
  const file = JSON.stringify({ ...state, paint: store.file() });
  assert.equal(isBackup(file), true);
  assert.deepEqual(parseState(file, ids, 'sv'), state);
  store.reset();
  assert.deepEqual([store.of('triceratops'), paintStore(ids).of('triceratops')], [[], []]);
  store.restore(file);
  assert.deepEqual(paintStore(ids).of('triceratops'), [red]);
  store.restore(JSON.stringify(state));
  assert.deepEqual(paintStore(ids).of('triceratops'), []);
});

test('the palette: ten colours with a name in both languages, thin and thick brushes', () => {
  assert.equal(new Set(COLOURS.map((c) => c.hex)).size, 10);
  for (const lang of ['sv', 'en'] as const) assert.equal(new Set(COLOURS.map((c) => c.name[lang])).size, 10);
  assert.ok(WIDTHS[0] < WIDTHS[1]);
});

test('a painted animal in the scene: only a true `mine` counts, and older saves read as before', () => {
  const items = (mine: object[]) => parseState(JSON.stringify({ scene: { items: mine.map((m) => ({ id: 'triceratops', x: 0.5, y: 0.5, size: 0.3, flip: false, ...m })) } }), ids, 'sv').scene.items;
  const [plain, mine, junk] = items([{}, { mine: true }, { mine: 'yes' }]);
  const old = { id: 'triceratops', x: 0.5, y: 0.5, size: 0.3, flip: false };
  assert.deepEqual([plain, mine, junk], [old, { ...old, mine: true }, old]);
});

test('a painting saved before 2027-01-02 comes back stroke for stroke, and its patterns keep their old indexes', (ctx) => {
  const s = storage(ctx);
  // As that version wrote it: brushes 0 and 1, fill 2, spots, stripes and scales 3 to 5, eraser colour 10.
  const old = '{"v":1,"art":{"triceratops":[{"c":5,"w":2,"p":[]},{"c":5,"w":3,"p":[]},{"c":0,"w":4,"p":[]},{"c":8,"w":5,"p":[]},{"c":10,"w":1,"p":[100,200,300,400]}]}}';
  s.raw.set(PAINT_KEY, old);
  const store = paintStore(ids);
  const before = structuredClone(store.of('triceratops')) as Stroke[];
  assert.deepEqual(before, JSON.parse(old).art.triceratops);
  store.set('triceratops', [...before, { c: 1, w: AREA, p: [500, 500] }, { c: 1, w: SEEN + 2, p: [] }]);
  assert.deepEqual(paintStore(ids).of('triceratops'), [...before, { c: 1, w: AREA, p: [500, 500] }, { c: 1, w: SEEN + 2, p: [] }]);
});

/** A drawing of two round bodies side by side that meet in an opening, a closed spike, and air round them. `s`: how large. */
function drawing(s: number) {
  const [w, h] = [120 * s, 60 * s];
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const at = [(x + 0.5) / s, (y + 0.5) / s] as const;
    const r = Math.min(Math.hypot(at[0] - 30, at[1] - 30), Math.hypot(at[0] - 74, at[1] - 30));
    const spike = at[0] > 104 && at[0] < 116 && at[1] > 20 && at[1] < 40;
    const white = r < 24 || (at[0] > 106 && at[0] < 114 && at[1] > 22 && at[1] < 38);
    const i = (y * w + x) * 4;
    data.fill(white ? 255 : 0, i, i + 3);
    data[i + 3] = r < 26 || spike ? 255 : 0;
  }
  return partsOf(data, w, h, 11 * s, 20 * s * s);
}

test('a fill: one tap is one part, also where the lines leave an opening, and the same part at two sizes', () => {
  const [small, large] = [drawing(2), drawing(5)];
  for (const [x, y] of [[250, 500], [620, 300], [915, 500]] as const) {
    const shares = [small, large].map((d) => pixelsOf(d, partAt(d, x, y)).length / (d.w * d.h));
    assert.ok(shares[0]! > 0.01 && Math.abs(shares[0]! - shares[1]!) < 0.02, `${x},${y}: ${shares}`);
  }
  const at = (d: typeof small, x: number): number => partAt(d, x, 500);
  for (const d of [small, large]) assert.equal(new Set([at(d, 250), at(d, 620), at(d, 915)]).size, 3, 'two bodies and a spike');
  // Twice the same: nothing random, and no white pixel is left without a part.
  assert.deepEqual(drawing(2).of, small.of);
  const all = new Set([at(small, 250), at(small, 620), at(small, 915)]);
  for (const p of small.of) assert.ok(p <= 0 || all.has(p));
});

test('a fill beside the animal: near enough is the nearest part, far away is none', () => {
  const d = drawing(5);
  assert.equal(partAt(d, 1000 * 2 / 120, 500), partAt(d, 250, 500));
  assert.equal(partAt(d, 870, 20), 0);
});

test('a pattern on ground of its own colour gets a shade that shows, for every colour and for white', () => {
  const light = (c: readonly number[]): number => { const [r, g, b] = c.map((v) => ((v / 255 + 0.055) / 1.055) ** 2.4); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05; };
  for (const hex of [...COLOURS.map((c) => c.hex), '#ffffff']) {
    const [a, b] = [light(rgb(hex)), light(shade(rgb(hex)))];
    assert.ok(Math.max(a, b) / Math.min(a, b) > 1.7, `${hex}: ${Math.max(a, b) / Math.min(a, b)}`);
  }
});
