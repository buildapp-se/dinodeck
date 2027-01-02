import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import type { Period } from './dinos.ts';
import { LANDS } from './landscape.ts';
import { homeOf, type Home } from './faces.ts';
import { afloat, berth, clearest, crowded, depthAt, dry, frameOf, inTheWay, makeRoom, moor, overlap, ownSize, pinchOf, scaled, tiny, toolSpot, type Area } from './spots.ts';
import { MAX_SIZE, MIN_SIZE } from './state.ts';

const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

test('overlap: the share of the smaller box', () => {
  const a = { left: 0, top: 0, width: 100, height: 100 };
  assert.equal(overlap(a, { left: 50, top: 0, width: 50, height: 50 }), 1);
  assert.equal(overlap(a, { left: 75, top: 0, width: 50, height: 50 }), 0.5);
  assert.equal(overlap(a, { left: 100, top: 0, width: 50, height: 50 }), 0);
  const small = { left: 0, top: 60, width: 50, height: 50 };
  assert.ok(inTheWay(a, small) < 0.7 && inTheWay(a, { ...small, top: 40 }) > 5, 'a small one may stand before a large one, never behind it');
  assert.ok(inTheWay(a, { ...small, top: 0, air: true }) < 1, 'one in the air is in front');
});

test('pinchOf: two fingers take the chosen animal in a crowd, the nearest one when none is chosen, and another only well off the chosen one', () => {
  const box = (left: number, top: number): Area => ({ left, top, width: 100, height: 60 });
  const all = [box(0, 0), box(60, 20), box(300, 0)];
  assert.equal(pinchOf(all, 80, 40, 0, 1), 0, 'the middle lies on the one in front of it');
  assert.equal(pinchOf(all, 200, 200, 0, -1), 0, 'and on the grass');
  assert.equal(pinchOf(all, 350, 30, 0, 2), 2, 'far off, on somebody else');
  assert.equal(pinchOf(all, 100, 50, -1, -1), 1);
  assert.equal(pinchOf(all, 250, 100, -1, -1), 2);
  assert.equal(pinchOf([], 0, 0, -1, -1), -1);
});

const SCREENS = [[346, 324, 66], [377, 560, 66], [768, 808, 92], [960, 640, 92]] as const;

test('ownSize: of all 70 the longer animal is the wider one, on every screen and in a full scene, and the largest fits', () => {
  const all = [...DINOS].sort((a, b) => a.lengthM - b.lengthM);
  for (const [w, h, strip] of SCREENS) {
    const f = frameOf(w, h);
    const px = (d: (typeof DINOS)[number]): number => ownSize(f, d.lengthM) * f.worldWidth;
    all.slice(1).forEach((d, i) => assert.ok(d.lengthM === all[i]!.lengthM || px(d) > px(all[i]!) + 0.05, `${d.id} over ${all[i]!.id}: ${px(d)}`));
    const [least, most] = [px(all[0]!), px(all.at(-1)!)];
    assert.ok(most > 4 * least && most <= w - strip && ownSize(f, 35) * 1.2 <= MAX_SIZE, `${w}: ${least} to ${most}`);
    // In the fullest scene, at the far end: in the same order, and nobody a speck.
    const small = (d: (typeof DINOS)[number]): number => scaled(f, ownSize(f, d.lengthM), crowded(20) * 0.8) * f.worldWidth;
    all.slice(1).forEach((d, i) => assert.ok(d.lengthM === all[i]!.lengthM || small(d) > small(all[i]!), d.id));
    assert.ok(small(all[0]!) > tiny(f) * f.worldWidth && tiny(f) > MIN_SIZE);
    assert.ok(Math.abs(scaled(f, scaled(f, 0.2, 0.6), 1 / 0.6) - 0.2) < 1e-9, 'and back to the same size');
    for (const bg of Object.keys(LANDS) as Period[]) assert.ok(depthAt(f, bg, 0.97 * h) > 0.99 && depthAt(f, bg, 0) < 0.81);
  }
});

test('a sea animal comes to the water of every landscape, the prize stands large in front, and another landscape moves swimmers to its water', () => {
  for (const [w, h] of SCREENS) for (const bg of Object.keys(LANDS) as Period[]) for (const first of [true, false]) {
    const f = frameOf(w, h);
    const rnd = seeded(5);
    const [x0, y, x1] = LANDS[bg].swim;
    const fish = berth(f, bg, { home: 'water', size: ownSize(f, 13), ratio: 0.45 }, [], rnd, first);
    const high = (fish.size * f.worldWidth * 0.45) / f.worldHeight;
    assert.ok(fish.x > x0 && fish.x < x1 && Math.abs(fish.y - afloat(bg, high)) < 1e-9 && fish.y < y, `${w}x${h} ${bg} ${JSON.stringify(fish)}`);
    for (const to of Object.keys(LANDS) as Period[]) { const x = moor(f, bg, to, fish.x); assert.ok(x > LANDS[to].swim[0] - 0.01 && x < LANDS[to].swim[2] + 0.01); }
    const size = ownSize(f, 9);
    const star = berth(f, bg, { home: 'ground', size, ratio: 0.6 }, [], rnd, true);
    assert.ok(star.size > 1.15 * size && f.top + star.y * f.worldHeight > h * 0.5, JSON.stringify(star));
  }
});

test('berth: twelve animals one after another stand apart, whole on the screen and where they belong, on every screen', () => {
  for (const [w, h, strip] of SCREENS) for (const bg of Object.keys(LANDS) as Period[]) for (let seed = 0; seed < 8; seed++) {
    const f = frameOf(w, h);
    const rnd = seeded(seed);
    const all: { x: number; y: number; size: number; ratio: number; home: Home }[] = [];
    const box = (o: (typeof all)[number]): Area => ({ left: f.left + (o.x - o.size / 2) * f.worldWidth, top: f.top + o.y * f.worldHeight - (o.size * f.worldWidth * o.ratio) / 2, width: o.size * f.worldWidth, height: o.size * f.worldWidth * o.ratio });
    for (let i = 0; i < 12; i++) {
      const home = i % 6 === 4 ? 'air' : i % 6 === 5 ? 'water' : 'ground';
      const ratio = 0.5 + 0.5 * rnd();
      const spot = { ...berth(f, bg, { home, size: ownSize(f, 1 + 20 * rnd()) * crowded(12), ratio }, all, rnd), ratio, home } as const;
      const b = box(spot);
      const where = `${w}x${h} ${bg} ${seed}: ${home} ${i} ${JSON.stringify(b)}`;
      assert.ok(b.left >= strip - 1 && b.left + b.width <= w, `${where}: beside the food buttons`);
      assert.ok(b.top >= 0 && b.top + b.height <= h, where);
      assert.ok(spot.size >= MIN_SIZE, where);
      if (home === 'ground') assert.ok(b.top + b.height > f.top + LANDS[bg].water[3] * f.worldHeight, `${where}: feet on the ground`);
      const last = all.at(-1);
      if (last && home === 'ground') assert.ok(overlap(b, box(last)) < (w < 350 ? 0.9 : 0.75), `${where}: not on top of the one before`);
      all.push(spot);
    }
  }
  assert.ok(crowded(1) === 1 && crowded(4) === 1 && crowded(11) < 0.75 && crowded(20) > 0.59);
});

test('berth: the first animals stand in front, beside each other, and clearest finds the open ground', () => {
  for (const [w, h] of [[377, 560], [960, 640]] as const) for (let seed = 0; seed < 20; seed++) {
    const f = frameOf(w, h);
    const rnd = seeded(seed);
    const all: { x: number; y: number; size: number; ratio: number; home: Home }[] = [];
    const feet = (o: (typeof all)[number]): number => f.top + o.y * f.worldHeight + (o.size * f.worldWidth * o.ratio) / 2;
    const ground = f.top + LANDS.cretaceous.water[3] * f.worldHeight;
    all.push({ ...berth(f, 'cretaceous', { home: 'ground', size: ownSize(f, 9), ratio: 0.6 }, all, rnd), ratio: 0.6, home: 'ground' });
    all.push({ ...berth(f, 'cretaceous', { home: 'ground', size: ownSize(f, 4), ratio: 0.6 }, all, rnd), ratio: 0.6, home: 'ground' });
    assert.ok(feet(all[0]!) > (ground + h) / 2, `${w} ${seed}: in the near half, ${feet(all[0]!)}`);
    assert.ok(overlap(...(all.map((o) => ({ left: o.x - o.size / 2, top: (o.y * f.worldHeight) / f.worldWidth - (o.size * o.ratio) / 2, width: o.size, height: o.size * o.ratio })) as [Area, Area])) < 0.1, `${w} ${seed}`);
  }
  const box = (x: number): Area => ({ left: x, top: 0, width: 10, height: 10 });
  assert.equal(clearest([0, 5, 30], box, [box(0)]), 30);
  assert.equal(clearest([0, 5], box, [box(0)]), 5, 'the least covered');
});

/** Height as a share of the width, from the file's own header. */
const ratioOf = (id: string): number => { const b = readFileSync(`public/img/${id}.webp`); return (b.readUIntLE(27, 3) + 1) / (b.readUIntLE(24, 3) + 1); };
const RATIOS = new Map(DINOS.map((d) => [d.id, ratioOf(d.id)]));

test('twelve animals tapped in any order, three swimmers in every other scene: the new ones and the swimmers are seen', () => {
  const news: number[] = [], seas: number[] = [], ends: number[] = [];
  for (const [w, h] of SCREENS) for (const bg of Object.keys(LANDS) as Period[]) for (let seed = 0; seed < 25; seed++) {
    const f = frameOf(w, h);
    const rnd = seeded(seed * 77 + 3);
    const all: { home: Home; x: number; y: number; size: number; ratio: number }[] = [];
    const tall = (o: { size: number; ratio: number }): number => (o.size * o.ratio * f.worldWidth) / f.worldHeight;
    const box = (o: (typeof all)[number]): Area => ({ left: o.x - o.size / 2, top: o.y - tall(o) / 2, width: o.size, height: o.home === 'water' ? dry(tall(o), o.size) : tall(o), air: o.home === 'air' });
    const near = (a: Area): number => (a.air ? 9 : a.top + a.height);
    const seen = (o: (typeof all)[number]): number => {
      const [b, before] = [box(o), all.filter((i) => i !== o).map(box).filter((a) => near(a) > near(box(o)))];
      const spots = Array.from({ length: 400 }, (_, i) => [b.left + (((i % 20) + 0.5) / 20) * b.width, b.top + ((Math.floor(i / 20) + 0.5) / 20) * b.height] as const);
      return spots.filter(([x, y]) => !before.some((a) => x > a.left && x < a.left + a.width && y > a.top && y < a.top + a.height)).length / 400;
    };
    const order = [...DINOS].map((d) => ({ d, r: rnd() })).sort((a, b) => a.r - b.r).map((o) => o.d).slice(0, 12);
    if (seed % 2) order.splice(6, 3, ...DINOS.filter((d) => ['mosasaurus', 'plesiosaurus', 'archelon'].includes(d.id)));
    order.forEach((d, n) => {
      const was = all.map(tall);
      const k = crowded(n + 1) / crowded(n);
      all.forEach((o, i) => { o.size = scaled(f, o.size, k); if (o.home === 'ground') o.y += (was[i]! - tall(o)) / 2; if (o.home === 'water') o.y = afloat(bg, tall(o)); });
      const [home, ratio] = [homeOf(d), RATIOS.get(d.id)!];
      const o = { home, ratio, ...berth(f, bg, { home, size: scaled(f, ownSize(f, d.lengthM), crowded(n + 1)), ratio }, all, rnd) };
      all.push(o);
      if (home === 'water') { const sea = all.filter((i) => i.home === 'water'); makeRoom(f, bg, sea.map(box), all.filter((i) => i.home !== 'water').map(box)).forEach((x, i) => { sea[i]!.x = x; }); }
      news.push(seen(o));
      for (const s of all) if (s.home === 'water') seas.push(seen(s));
    });
    ends.push(...all.map(seen));
  }
  /** So much is seen of all but the worst `share` of them. Boxes: of the animals themselves more shows, and a new one stands in front of all at first (sceneView.ts). */
  const but = (share: number, a: number[]): number => a.sort((x, y) => x - y)[Math.floor(share * a.length)]!;
  assert.ok(but(0.03, news) > 0.5, `new ones: ${but(0.03, news)}`);
  assert.ok(but(0.1, seas) > 0.6, `swimmers: ${but(0.1, seas)}`);
  assert.ok(but(0.05, ends) > 0.55, `at the end: ${but(0.05, ends)}`);
});

test('toolSpot: never on the food, off the chosen animal and the others when it can, and it stays where it is for a trifle', () => {
  const [size, home, foods] = [{ left: 0, top: 0, width: 212, height: 56 }, { left: 82, top: 8 }, { left: 8, top: 140, width: 52, height: 170 }];
  const box = (left: number, top: number, width: number, height: number): Area => ({ left, top, width, height });
  const at = (chosen: Area, others: Area[], now?: { left: number; top: number }) => toolSpot(377, 448, size, home, chosen, others, [foods], now);
  assert.deepEqual(at(box(100, 300, 120, 80), []), home);
  const [high, low] = [box(100, 5, 200, 130), box(90, 330, 200, 90)];
  const spot = at(high, [low]);
  for (const a of [high, low, foods]) assert.equal(overlap({ ...size, ...spot }, a), 0, JSON.stringify(spot));
  assert.deepEqual(at(box(100, 300, 120, 80), [], { left: 82, top: 200 }), { left: 82, top: 200 });
});

test('toolSpot: a stage without a size, as while the page is printed, leaves the tools at home', () => {
  const none = { left: 0, top: 0, width: 0, height: 0 };
  assert.deepEqual(toolSpot(0, 0, none, none, none, [none], [none]), none);
});
