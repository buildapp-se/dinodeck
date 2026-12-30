import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Period } from './dinos.ts';
import { LANDS, MAX_BITS, add, erupt, lavaBits, leap, move, puff, ripples, rockfall, splashAt, spotAt, swell, type Bit } from './landscape.ts';

const PERIODS = Object.keys(LANDS) as Period[];
let seed = 1;
const random = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('a tap finds the mountain, the water, the sky and the ground in every painting', () => {
  for (const bg of PERIODS) {
    const { peak, water, sky, top, pool } = LANDS[bg];
    const mid = ([x0, y0, x1, y1]: typeof peak) => [(x0 + x1) / 2, (y0 + y1) / 2] as const;
    assert.equal(spotAt(bg, ...mid(peak)), 'peak', bg);
    assert.equal(spotAt(bg, top.x, top.y), 'peak', bg);
    assert.equal(spotAt(bg, ...mid(water)), 'water', bg);
    assert.equal(spotAt(bg, pool.x, pool.y), 'water', bg);
    assert.equal(spotAt(bg, ...mid(sky)), 'sky', bg);
    assert.equal(spotAt(bg, 0.5, 0.8), 'ground', bg);
    assert.equal(spotAt(bg, peak[0] - 0.01, mid(peak)[1]), 'sky', 'just beside the mountain');
    assert.equal(spotAt(bg, mid(peak)[0], peak[1] - 0.01), 'sky', 'just above it');
    // A small finger beside the thin water still hits it, a bit further out it does not.
    const x = mid(water)[0];
    assert.deepEqual([water[1] - 0.015, water[1] - 0.025, water[3] + 0.015, water[3] + 0.025].map((y) => spotAt(bg, x, y)), ['water', 'sky', 'water', 'ground'], bg);
    assert.deepEqual([spotAt(bg, 0, 0), spotAt(bg, 1, 0), spotAt(bg, 0, 1), spotAt(bg, 1, 1)], ['sky', 'sky', 'ground', 'ground'], bg);
    // An upright phone shows x 0.22 to 0.78 only.
    for (const [x0, , x1] of [peak, water, sky]) assert.ok(Math.min(x1, 0.78) - Math.max(x0, 0.22) > 0.15, bg);
  }
});

test('a splash lands on water, never on the sand in the middle of it', () => {
  for (const bg of PERIODS) for (let i = 0; i < 200; i++) {
    const { water: [x0, y0, x1, y1], bank } = LANDS[bg];
    const at = splashAt(bg, { x: x0 + random() * (x1 - x0), y: y0 - 0.02 + random() * (y1 - y0 + 0.04) });
    assert.ok(at.y > y0 && at.y < y1);
    assert.ok(!bank || at.x < bank[0] || at.x > bank[2] || at.y < bank[1] || at.y > bank[3], JSON.stringify(at));
  }
});

test('whatever a child hammers on, there are never too many bits and all of them are gone within four seconds', () => {
  let bits: Bit[] = [];
  let most = 0;
  for (let ms = 0; ms < 3000; ms += 16) {
    add(bits, erupt(LANDS.jurassic.top, 16, random));
    add(bits, rockfall(LANDS.triassic.top, 16, random));
    if (ms % 96 === 0) add(bits, [...lavaBits(LANDS.jurassic.top, 10, random), leap({ x: 0.5, y: 0.45 }), ...ripples({ x: 0.5, y: 0.45 }, random), ...puff({ x: 0.5, y: 0.8 }, random)]);
    bits = move(bits, 16);
    most = Math.max(most, bits.length);
  }
  assert.ok(most > MAX_BITS / 2 && most <= MAX_BITS, String(most));
  for (let ms = 0; ms < 4000; ms += 50) bits = move(bits, 50);
  assert.equal(bits.length, 0);
});

test('a fish comes down where the water is', () => {
  const fish = leap({ x: 0.6, y: 0.45 });
  let high = 1;
  for (let bits = [fish]; bits.length; bits = move(bits, 10)) high = Math.min(high, fish.y);
  assert.ok(high < 0.32 && Math.abs(fish.y - 0.45) < 0.01, `${high} ${fish.y}`);
});

test('rain comes softly, stays as long as asked and goes softly', () => {
  const s = { left: 1000, level: 0 };
  const seen: number[] = [];
  for (let ms = 0; ms < 2000; ms += 100) { swell(s, 100, 500, 500); seen.push(s.level); }
  assert.ok(seen[0]! <= 0.21 && seen[5]! === 1 && seen[9]! === 1 && seen[10]! < 1 && seen.at(-1) === 0, String(seen));
});
