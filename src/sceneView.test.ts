import assert from 'node:assert/strict';

import { test } from 'node:test';

import { itemStyle, keepInView, shownItems, startSize } from './sceneView.ts';
import { DINOS } from './catalog.ts';
import type { Dino } from './dinos.ts';
import { MAX_SIZE, MIN_SIZE } from './state.ts';

test('scene items are placed with translate, not left/top (left/top would run layout on every drag move)', () => {
  const f = { worldWidth: 300, worldHeight: 200, left: 10, top: 20 };
  const s = itemStyle(f, { id: 'diplodocus', x: 0.5, y: 0.25, size: 0.5, flip: true });
  assert.equal(s.translate, '160px 70px');
  assert.equal(s.width, '150px');
  assert.equal(s.transform, 'translate(-50%, -50%) scaleX(-1)');
  assert.deepEqual(Object.keys(s).sort(), ['transform', 'translate', 'width'], 'no left/top in the style');
});

test('itemStyle keeps the centre of the item at its x/y, flip only mirrors', () => {
  const f = { worldWidth: 1000, worldHeight: 400, left: 0, top: 0 };
  const s = itemStyle(f, { id: 'velociraptor', x: 0.8, y: 0.5, size: 0.12, flip: false });
  assert.equal(s.translate, '800px 200px');
  assert.equal(s.transform, 'translate(-50%, -50%) scaleX(1)');
});

test('startSize: a placed animal starts at a size that follows its length, inside the scene limits', () => {
  const sized = (lengthM: number): number => startSize({ ...DINOS[0]!, lengthM });
  const of = (id: string): Dino => DINOS.find((d) => d.id === id)!;
  assert.ok(startSize(of('diplodocus')) > startSize(of('velociraptor')), 'a Diplodocus dwarfs a Velociraptor');
  assert.equal(sized(0), MIN_SIZE);
  assert.equal(sized(7), 0.22);
  assert.equal(sized(35), 0.62);
  assert.equal(sized(100), MAX_SIZE, 'never bigger than the largest size the resize buttons allow');
  assert.equal(sized(-10), MIN_SIZE, 'never smaller than the smallest');
});

test('shownItems: an animal locked again (parent mode turned "every card open" off) leaves the scene but is kept in the save', () => {
  const at = (id: string) => ({ id, x: 0.5, y: 0.5, size: 0.3, flip: false });
  const items = [at('spinosaurus'), at('triceratops'), at('allosaurus')];
  const open = DINOS.filter((d) => d.id === 'triceratops' || d.id === 'allosaurus');
  assert.deepEqual(shownItems(items, open).map((i) => i.id), ['triceratops', 'allosaurus']);
  assert.equal(items.length, 3, 'the locked one is hidden, not deleted: turning the switch on again brings it back');
  assert.equal(shownItems(items, open)[0], items[1], 'the same objects, so a drag still moves the saved item');
});

test('keepInView: an upright phone shows only the middle of the scene, and an animal cannot be moved out of what it shows', () => {
  const phone = { worldWidth: 600, worldHeight: 400, left: -150, top: 0 }; // a 300 px wide stage
  assert.deepEqual(keepInView(phone, 0, 0.5), { x: 0.25, y: 0.5 });
  assert.deepEqual(keepInView(phone, 1, 2), { x: 0.75, y: 1 });
  assert.deepEqual(keepInView(phone, 0.4, -1), { x: 0.4, y: 0 });
  const wide = { worldWidth: 900, worldHeight: 600, left: 0, top: -100 }; // a 400 px high stage
  assert.deepEqual(keepInView(wide, -1, 0), { x: 0, y: 100 / 600 });
  assert.deepEqual(keepInView(wide, 1, 1), { x: 1, y: 1 - 100 / 600 });
});
