import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HIDDEN, hide, lit } from './torch.ts';

test('hide: animals lie inside the stage and never on top of each other, whichever way the screen is held', () => {
  let seed = 7;
  const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 200; n++) for (const wide of [true, false]) {
    const all = hide(HIDDEN, wide, rnd);
    assert.equal(all.length, HIDDEN);
    for (const p of all) assert.ok(p.x - p.size / 2 >= 0 && p.x + p.size / 2 <= 1 && p.y > 0.2 && p.y < 0.94, JSON.stringify(p));
    for (const a of all) for (const b of all) if (a !== b) assert.ok(Math.abs(a.x - b.x) > a.size * 0.9 || Math.abs(a.y - b.y) > 0.15);
  }
});

test('lit: the light finds an animal at its edge, not one beside it', () => {
  const box = { left: 100, top: 100, width: 100, height: 60 };
  assert.equal(lit({ x: 150, y: 130 }, box), true);
  assert.equal(lit({ x: 92, y: 130 }, box), true);
  assert.equal(lit({ x: 80, y: 130 }, box), false);
  assert.equal(lit({ x: 150, y: 175 }, box), false);
});
