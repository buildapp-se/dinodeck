import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Period } from './dinos.ts';
import { LANDS } from './landscape.ts';
import { berth, clearest, crowded, frameOf, overlap, type Area } from './spots.ts';
import { MIN_SIZE } from './state.ts';

const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

test('overlap: the share of the smaller box', () => {
  const a = { left: 0, top: 0, width: 100, height: 100 };
  assert.equal(overlap(a, { left: 50, top: 0, width: 50, height: 50 }), 1);
  assert.equal(overlap(a, { left: 75, top: 0, width: 50, height: 50 }), 0.5);
  assert.equal(overlap(a, { left: 100, top: 0, width: 50, height: 50 }), 0);
});

test('berth: twelve animals one after another stand apart, whole on the screen and where they belong, on every screen', () => {
  for (const [w, h, strip] of [[346, 400, 66], [377, 560, 66], [768, 800, 92], [960, 640, 92]] as const) for (const bg of Object.keys(LANDS) as Period[]) for (let seed = 0; seed < 8; seed++) {
    const f = frameOf(w, h);
    const rnd = seeded(seed);
    const all: { x: number; y: number; size: number; ratio: number }[] = [];
    const box = (o: (typeof all)[number]): Area => ({ left: f.left + (o.x - o.size / 2) * f.worldWidth, top: f.top + o.y * f.worldHeight - (o.size * f.worldWidth * o.ratio) / 2, width: o.size * f.worldWidth, height: o.size * f.worldWidth * o.ratio });
    for (let i = 0; i < 12; i++) {
      const group = i % 6 === 4 ? 'pterosaur' : i % 6 === 5 ? 'marine' : 'dinosaur';
      const ratio = 0.5 + 0.5 * rnd();
      const spot = { ...berth(f, bg, { group, size: 0.15 + 0.35 * rnd(), ratio }, all, strip, rnd), ratio };
      const b = box(spot);
      const where = `${w}x${h} ${bg} ${seed}: ${group} ${i} ${JSON.stringify(b)}`;
      assert.ok(b.left >= strip - 1 && b.left + b.width <= w, where);
      assert.ok(b.top >= 0 && b.top + b.height <= h, where);
      assert.ok(spot.size >= MIN_SIZE, where);
      if (group === 'dinosaur') assert.ok(b.top + b.height > f.top + LANDS[bg].water[3] * f.worldHeight, `${where}: feet on the ground`);
      const last = all.at(-1);
      if (last && group === 'dinosaur') assert.ok(overlap(b, box(last)) < 0.75, `${where}: not on top of the one before`);
      all.push(spot);
    }
  }
  assert.ok(crowded(1) === 1 && crowded(11) < 0.6 && crowded(11) >= 0.45);
});

test('berth: the first animals stand in front, beside each other, and clearest finds the open ground', () => {
  for (const [w, h, strip] of [[377, 560, 66], [960, 640, 92]] as const) for (let seed = 0; seed < 20; seed++) {
    const f = frameOf(w, h);
    const rnd = seeded(seed);
    const all: { x: number; y: number; size: number; ratio: number }[] = [];
    const feet = (o: (typeof all)[number]): number => f.top + o.y * f.worldHeight + (o.size * f.worldWidth * o.ratio) / 2;
    const ground = f.top + LANDS.cretaceous.water[3] * f.worldHeight;
    all.push({ ...berth(f, 'cretaceous', { group: 'dinosaur', size: 0.3, ratio: 0.6 }, all, strip, rnd), ratio: 0.6 });
    all.push({ ...berth(f, 'cretaceous', { group: 'dinosaur', size: 0.2, ratio: 0.6 }, all, strip, rnd), ratio: 0.6 });
    assert.ok(feet(all[0]!) > (ground + h) / 2, `${w} ${seed}: in the near half, ${feet(all[0]!)}`);
    assert.ok(overlap(...(all.map((o) => ({ left: o.x - o.size / 2, top: (o.y * f.worldHeight) / f.worldWidth - (o.size * o.ratio) / 2, width: o.size, height: o.size * o.ratio })) as [Area, Area])) < 0.1, `${w} ${seed}`);
  }
  const box = (x: number): Area => ({ left: x, top: 0, width: 10, height: 10 });
  assert.equal(clearest([0, 5, 30], box, [box(0)]), 30);
  assert.equal(clearest([0, 5], box, [box(0)]), 5, 'the least covered');
});
