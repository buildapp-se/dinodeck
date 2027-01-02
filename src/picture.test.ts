import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawnIn, nearSolid } from './picture.ts';

test('drawnIn: a wide picture leaves bands above and below, and its place decides how they are shared', () => {
  assert.deepEqual(drawnIn(300, 400, 600, 400, 0.5, 0.5), { x: 0, y: 100, w: 300, h: 200 });
  assert.deepEqual(drawnIn(300, 400, 600, 400, 0.5, 1), { x: 0, y: 200, w: 300, h: 200 }); // stands on the ground
});

test('drawnIn: a tall picture leaves bands at the sides', () => {
  assert.deepEqual(drawnIn(400, 200, 500, 1000, 0.5, 1), { x: 150, y: 0, w: 100, h: 200 });
});

test('drawnIn: a picture that has not loaded is nowhere', () => {
  for (const [w, h] of [[0, 0], [0, 200], [300, 0], [-10, 200], [300, -10]] as const) assert.equal(drawnIn(300, 400, w, h, 0.5, 0.5), null);
});

test('nearSolid: on the shape, just beside it, and not further away', () => {
  // 10 x 6, one thin leg: column 4, rows 2 to 5.
  const alpha = Array.from({ length: 60 }, (_, i) => (i % 10 === 4 && i >= 20 ? 255 : 0));
  assert.equal(nearSolid(alpha, 10, 4.5, 3.5, 0), true);
  assert.equal(nearSolid(alpha, 10, 6, 3.5, 2), true);
  assert.equal(nearSolid(alpha, 10, 8.5, 3.5, 2), false);
  assert.equal(nearSolid(alpha, 10, 4.5, 0, 1), false, 'above the animal');
  assert.equal(nearSolid(alpha, 10, 4.5, 7, 2), true, 'just under the feet');
  assert.equal(nearSolid(alpha, 10, -30, 50, 2), false, 'far outside the picture');
});
