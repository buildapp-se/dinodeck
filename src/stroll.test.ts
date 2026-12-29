import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DINOS } from './catalog.ts';
import { ROAM, onlookers, pickGuests, shownWidth, strollTo } from './stroll.ts';

const starters = DINOS.filter((d) => d.starter);
const randoms = [0, 0.2, 0.5, 0.8, 0.999];

test('pickGuests: two different open land animals, from the scene\'s period first, never the one already coming', () => {
  for (const bg of ['triassic', 'jurassic', 'cretaceous'] as const) for (const r of randoms) {
    const two = pickGuests(starters, bg, 'triceratops', () => r);
    assert.equal(new Set(two).size, 2);
    for (const d of two) assert.ok(d.starter && d.group === 'dinosaur' && d.id !== 'triceratops', d.id);
    if (bg !== 'triassic') assert.ok(two.every((d) => d.period === bg), bg);
  }
  const of = (...ids: string[]) => DINOS.filter((d) => ids.includes(d.id));
  assert.deepEqual(pickGuests(of('triceratops', 'stegosaurus', 'pteranodon'), 'jurassic', undefined, () => 0).map((d) => d.id), ['stegosaurus', 'triceratops'], 'another period rather than one guest');
  assert.deepEqual(pickGuests(of('triceratops'), 'jurassic', 'triceratops', () => 0), []);
});

const desktop = { worldWidth: 900, worldHeight: 600, left: 0, top: -100 };
const phone = { worldWidth: 900, worldHeight: 600, left: -265, top: 0 };

test('strollTo: never far from home, a visible step, and inside the screen', () => {
  for (const f of [desktop, phone]) for (const x of [0.05, 0.3, 0.5, 0.65, 0.97]) for (const size of [0.12, 0.3, 0.8]) {
    let from = x;
    for (const r of [...randoms, ...randoms]) {
      const to = strollTo(f, { x, size }, from, () => r);
      assert.ok(Math.abs(to - x) <= ROAM + 1e-9, `${x} ${to}`);
      const edge = 0.5 - shownWidth(f) / 2 + Math.min(size / 2, 0.35 * shownWidth(f));
      assert.ok(to >= Math.min(x, edge) - 1e-9 && to <= Math.max(x, 1 - edge) + 1e-9, `${x} ${size} ${to}`);
      assert.ok(Math.abs(to - from) >= 0.02, `${x} ${size}: ${from} to ${to}`);
      from = to;
    }
  }
});

test('onlookers: the nearest first, 100 ms apart, and a crowd is done within a second', () => {
  const at = { x: 0.5, y: 0.7 };
  const [a, b, c] = [{ x: 0.9, y: 0.7 }, { x: 0.45, y: 0.7 }, { x: 0.5, y: 0.5 }];
  assert.deepEqual(onlookers([a, b, c], at), [{ who: b, delay: 0 }, { who: c, delay: 100 }, { who: a, delay: 200 }]);
  assert.ok(onlookers(Array.from({ length: 19 }, (_, i) => ({ x: i / 19, y: 0.7 })), at).at(-1)!.delay <= 600);
  assert.deepEqual(onlookers([], at), []);
});
