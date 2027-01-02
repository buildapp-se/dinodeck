import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';

import { DINOS } from './catalog.ts';
import { FOODS, MOUTHS, eats, fitNew, floor, mouthAt, pickEater, pickNewcomer, standAt, stepTo, tall, menu } from './feed.ts';
import { startSize } from './sceneView.ts';

const dino = (id: string) => DINOS.find((d) => d.id === id)!;
const at = (id: string, x: number, y = 0.7) => ({ id, x, y, size: 0.3, flip: false });

test('eats: every animal eats something, and the cards open from the start cover every food', () => {
  for (const d of DINOS) assert.ok(FOODS.some((f) => eats(d, f)), d.id);
  for (const f of FOODS) assert.ok(DINOS.some((d) => d.starter && eats(d, f)), f);
  const menu = (id: string) => FOODS.filter((f) => eats(dino(id), f));
  assert.deepEqual(menu('tyrannosaurus-rex'), ['meat']);
  assert.deepEqual(menu('stegosaurus'), ['plants']);
  assert.deepEqual(menu('gallimimus'), ['plants'], 'an omnivore gets the fern, not the steak');
  assert.deepEqual(menu('pteranodon'), ['fish']);
  assert.deepEqual(menu('mosasaurus'), ['fish'], 'a meat-eater of the sea');
  for (const f of FOODS) assert.ok(existsSync(`public/img/food/${f}.webp`), f);
});

test('pickEater: the nearest that eats it, never a busy one', () => {
  const [near, far, plants] = [at('velociraptor', 0.4), at('tyrannosaurus-rex', 0.9), at('triceratops', 0.5)];
  const items = [far, plants, near];
  const food = { x: 0.5, y: 0.8 };
  assert.equal(pickEater(items, new Set(), 'meat', food, DINOS), near);
  assert.equal(pickEater(items, new Set([near]), 'meat', food, DINOS), far);
  assert.equal(pickEater(items, new Set([near, far]), 'meat', food, DINOS), undefined);
  assert.equal(pickEater(items, new Set(), 'fish', food, DINOS), undefined);
  // The scene is wider than high: 0.2 across is further than 0.25 down.
  assert.equal(pickEater([at('velociraptor', 0.7, 0.8), at('allosaurus', 0.5, 0.55)], new Set(), 'meat', food, DINOS)!.id, 'allosaurus');
});

test('pickNewcomer: only open animals, on land before the sea, from the scene\'s period when there is one', () => {
  const open = DINOS.filter((d) => d.starter);
  for (const f of FOODS) for (const r of [0, 0.5, 0.999]) {
    const d = pickNewcomer(open, f, 'triassic', () => r)!;
    assert.ok(open.includes(d) && eats(d, f));
  }
  for (const r of [0, 0.3, 0.6, 0.999]) {
    assert.equal(pickNewcomer(DINOS, 'plants', 'jurassic', () => r)!.period, 'jurassic');
    assert.notEqual(pickNewcomer(DINOS, 'fish', 'jurassic', () => r)!.group, 'marine');
  }
  assert.equal(pickNewcomer([dino('mosasaurus')], 'fish', 'triassic', () => 0)!.id, 'mosasaurus');
  assert.equal(pickNewcomer([dino('triceratops')], 'meat', 'cretaceous', () => 0), undefined);
});

test('MOUTHS names animals that exist', () => {
  for (const id of Object.keys(MOUTHS)) assert.ok(dino(id), id);
});

test('stepTo arrives and never overshoots', () => {
  const to = { x: 0.8, y: 0.6 };
  assert.deepEqual(stepTo({ x: 0.79, y: 0.6 }, to, 0.001, 50), to);
  assert.deepEqual(stepTo(to, to, 0.001, 0), to);
  let p = { x: 0.2, y: 0.9 };
  for (let i = 0; i < 100; i++) {
    const next = stepTo(p, to, 0.001, 16);
    assert.ok(next.x >= p.x && next.x <= to.x && next.y <= p.y && next.y >= to.y);
    p = next;
  }
  assert.deepEqual(p, to);
});

const wide = { worldWidth: 900, worldHeight: 600, left: 0, top: -110 }; // a 900 x 380 stage

test('standAt puts the snout at the food, whichever way the animal faces, and a walker\'s feet level with it', () => {
  const food = { x: 0.5, y: 0.8, h: 0.08 };
  const look = { ratio: 0.6, mouth: { x: 0.02, y: 0.3 } };
  for (const flip of [false, true]) {
    const p = standAt(wide, food, 0.3, look, flip, false);
    assert.ok(Math.abs(mouthAt(wide, { ...p, flip }, 0.3, look).x - food.x) < 1e-9);
    assert.equal(p.x < food.x, flip, 'one that faces right stands to the left');
    assert.ok(Math.abs(p.y + tall(wide, 0.3, 0.6) / 2 - food.y) < 1e-9);
    const high = { ...food, y: 0.6 };
    const g = mouthAt(wide, { ...standAt(wide, high, 0.3, look, flip, true), flip }, 0.3, look);
    assert.ok(Math.abs(g.x - 0.5) < 1e-9 && Math.abs(g.y - 0.56) < 1e-9, 'a flyer brings its mouth to the food');
  }
  // As tall as the stage lets it be: it comes nearer, so its head shows.
  const { size } = fitNew(wide, { y: 0.7, size: 0.6 }, 1);
  const h = tall(wide, size, 1);
  const { y } = standAt(wide, { x: 0.5, y: 0.72, h: 0.08 }, size, { ...look, ratio: 1 }, false, false);
  assert.ok(y - h / 2 >= 110 / 600 && y + h / 2 <= 1 - 110 / 600);
});

test('fitNew: a new animal shows from head to feet on a wide, low stage', () => {
  const bottom = 1 - 110 / 600;
  for (const [id, ratio] of [['diplodocus', 0.6], ['brachiosaurus', 1.3], ['velociraptor', 0.7]] as const) {
    const size = startSize(dino(id));
    const now = fitNew(wide, { y: 0.7, size }, ratio);
    const h = tall(wide, now.size, ratio);
    assert.ok(now.y + h / 2 <= bottom && now.y - h / 2 >= 110 / 600, id);
    assert.ok(now.size <= size);
  }
  assert.deepEqual(fitNew({ worldWidth: 600, worldHeight: 400, left: -100, top: 0 }, { y: 0.7, size: 0.2 }, 0.6), { y: 0.7, size: 0.2 }, 'one that fits is left alone');
  assert.ok(floor(wide) < bottom);
});

test('the page shows food the card stands for: never a steak in the sea, insects where the text says so', () => {
  for (const d of DINOS) {
    const { pics, words } = menu(d);
    assert.ok(pics.length, d.id);
    assert.equal(pics.includes('meat'), d.diet === 'carnivore' && d.group !== 'marine' && words !== 'insects', d.id);
    assert.equal(pics.includes('plants'), d.diet === 'herbivore' || d.diet === 'omnivore', d.id);
    if (words === 'insects') assert.match(JSON.stringify(d), /insekt/i, d.id);
  }
});
