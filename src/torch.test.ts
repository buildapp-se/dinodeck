import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Period } from './dinos.ts';
import { LANDS } from './landscape.ts';
import { frameOf, overlap } from './spots.ts';
import { NIGHTS, UNDER, cast, hide, lit, nightIn, type Does, type Place } from './torch.ts';

let seed = 7;
const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
const animals = [
  ...['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => ({ id, group: 'dinosaur' as const })),
  ...['p', 'q', 'r'].map((id) => ({ id, group: 'pterosaur' as const })),
  ...['s', 't', 'u'].map((id) => ({ id, group: 'marine' as const })),
];

test('cast: every night has at least as much in it as the one before, and the sky and the water never get crowded', () => {
  for (let n = 0; n < 50; n++) {
    let before = 0;
    for (let night = 0; night < 6; night++) {
      const all = cast(night, animals, ['a', 'b'], rnd);
      const plan = NIGHTS[Math.min(night, NIGHTS.length - 1)]!;
      assert.equal(all.length, plan.animals + plan.eggs);
      assert.ok(all.length >= before);
      before = all.length;
      const does = (d: Does): number => all.filter((h) => h.does === d).length;
      assert.ok(does('fly') >= 1 && does('fly') <= 2 && does('swim') >= 1 && does('swim') <= 2, JSON.stringify(all));
      assert.equal(new Set(all.filter((h) => h.does !== 'egg').map((h) => h.id)).size, plan.animals, 'nobody twice');
    }
  }
  // A child with the eight first cards: a full night all the same, or as many as there are.
  assert.equal(cast(9, animals.slice(0, 8), ['a'], rnd).length, 9);
});

test('the landscape goes with the animals: a time the child has animals from, and those hide first', () => {
  const some = [...['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, group: 'dinosaur' as const, period: 'cretaceous' as const })), ...['x', 'y', 'z'].map((id) => ({ id, group: 'dinosaur' as const, period: 'jurassic' as const })), { id: 't', group: 'dinosaur' as const, period: 'triassic' as const }];
  assert.deepEqual([0, 1, 2].map((n) => nightIn(n, some, 'triassic')), ['jurassic', 'cretaceous', 'jurassic']);
  assert.equal(nightIn(1, [...some.slice(7)], 'cretaceous'), 'jurassic', 'too few of any: the most');
  for (let n = 0; n < 20; n++) {
    assert.ok(cast(0, some, [], rnd, 'cretaceous').every((h) => 'abcdef'.includes(h.id)));
    assert.ok(['x', 'y', 'z'].every((id) => cast(0, some, [], rnd, 'jurassic').some((h) => h.id === id)));
  }
});

test('hide: everybody is where it belongs, inside the stage and hardly ever behind another, on every screen', () => {
  const ratio: Record<Does, number> = { stand: 0.7, walk: 0.6, peep: 0.98, fly: 0.87, swim: 0.66, egg: 1.42 };
  for (const [w, h] of [[336, 430], [369, 640], [768, 1000], [1240, 640], [700, 290]] as const) for (const bg of Object.keys(LANDS) as Period[]) for (let n = 0; n < 12; n++) {
    const who = cast(n % 5, animals, ['a', 'b'], rnd).map(({ does }) => ({ does, ratio: ratio[does] }));
    const f = frameOf(w, h);
    const y = (v: number): number => f.top + v * f.worldHeight;
    const where = `${w}x${h} ${bg} ${n}`;
    const places = hide(w, h, bg, who, rnd);
    const box = (p: Place): { left: number; top: number; width: number; height: number } => ({ left: p.x - p.width / 2, top: p.y - p.height / 2, width: p.width, height: p.height });
    places.forEach((p, i) => {
      const { left, top, width, height } = box(p);
      const does = who[i]!.does;
      if (does === 'peep') assert.ok(left + p.step >= 0 && left + p.step + width <= w, `${where}: found, it stands inside`);
      else assert.ok(left >= 0 && left + width + (does === 'walk' ? p.step : 0) <= w, `${where}: ${does} ${left}`);
      if (does === 'fly') assert.ok(top + height <= Math.max(y(0.34), y(0.02) + height, 8 + height) + 1, where);
      else if (does === 'swim') assert.ok(Math.abs(top + height * (1 - UNDER) - y(LANDS[bg].swim[1])) < 1, where);
      else assert.ok(top + height <= h - 50 && top + height >= Math.min(y(LANDS[bg].water[3]), h - 120), `${where}: ${does} has its feet on the ground`);
      assert.ok(width >= 30, `${where}: ${does} is ${width} wide`);
    });
    places.forEach((a, i) => places.slice(i + 1).forEach((b) => {
      if (Math.min(a.step, b.step) >= 0) assert.ok(overlap(box(a), box(b)) < 0.35, where);
    }));
  }
});

test('lit: the light finds an animal at its edge, not one beside it', () => {
  const box = { left: 100, top: 100, width: 100, height: 60 };
  assert.equal(lit({ x: 150, y: 130 }, box), true);
  assert.equal(lit({ x: 92, y: 130 }, box), true);
  assert.equal(lit({ x: 80, y: 130 }, box), false);
  assert.equal(lit({ x: 150, y: 175 }, box), false);
});
