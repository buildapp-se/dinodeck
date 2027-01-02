import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ENOUGH, enough, finishCells, newBath, nextPhase, planBath, rub, shareDone } from './bath.ts';

const full = () => newBath(Array<number>(14 * 8).fill(1), 14);
const row = (b: ReturnType<typeof full>, y: number) => b.left.slice(y * 14, y * 14 + 14);

test('a fast swipe leaves no gaps and rubs as much as a slow one', () => {
  const [fast, slow] = [full(), full()];
  rub(fast, { x: -1, y: 4.5 }, { x: 15, y: 4.5 }, 1);
  for (let i = 0; i < 64; i++) rub(slow, { x: -1 + i / 4, y: 4.5 }, { x: -1 + (i + 1) / 4, y: 4.5 }, 1);
  assert.ok(row(fast, 4).every((left) => left < 1));
  row(fast, 4).forEach((left, i) => assert.ok(Math.abs(left - row(slow, 4)[i]!) < 1e-6));
  assert.ok(row(fast, 0).every((left) => left === 1), 'nothing far from the finger');
});

test('empty cells do not count', () => {
  const b = newBath([1, 0, 0.05, 1], 2);
  assert.equal(shareDone(b), 0);
  rub(b, { x: 1.5, y: 0.5 }, { x: 1.5, y: 0.5 }, 0.4);
  assert.equal(shareDone(b), 0);
  for (let i = 0; i < 9; i++) rub(b, { x: 0.5, y: 0.5 }, { x: 0.5, y: 0.5 }, 0.4);
  assert.equal(shareDone(b), 0.5);
});

test('rubbing beside the animal changes nothing', () => {
  const b = full();
  const before = structuredClone(b);
  assert.deepEqual(rub(b, { x: -9, y: -9 }, { x: 20, y: -5 }, 1.2), { touched: false, done: [] });
  assert.deepEqual(b, before);
});

test('mud, foam, drops for the towel, clean, in that order, and each cell is done once per phase', () => {
  const b = { ...full(), towel: true };
  for (const phase of ['mud', 'foam', 'wet'] as const) {
    assert.equal(b.phase, phase);
    assert.equal(shareDone(b), 0);
    const done: number[] = [];
    for (let i = 0; shareDone(b) < 1; i++) {
      assert.ok(i < 100);
      done.push(...rub(b, { x: 0, y: (i % 8) + 0.5 }, { x: 14, y: (i % 8) + 0.5 }, 1.2).done);
    }
    assert.equal(done.length, 14 * 8);
    assert.equal(new Set(done).size, done.length);
    nextPhase(b);
  }
  assert.equal(b.phase, 'clean');
  assert.equal(rub(b, { x: 0, y: 0 }, { x: 14, y: 8 }, 2).touched, false);
});

test('the button alone finishes a phase, a quarter at a time', () => {
  const b = full();
  let presses = 0;
  while (shareDone(b) < ENOUGH) { finishCells(b, 0.25); presses++; }
  assert.equal(presses, 3);
  finishCells(b, 1);
  assert.equal(shareDone(b), 1);
});

test('one who rubs only the middle is helped on within ten seconds, never at once', () => {
  assert.equal(enough(0), ENOUGH);
  assert.equal(enough(4000), ENOUGH);
  assert.ok(enough(8000) < 0.3 && enough(10_000) < 0.15 && enough(99_000) > 0.1);
});

test('planBath: each of the first baths has something new, no two in a row look the same, and something always hides in the mud', () => {
  const rnd = (() => { let seed = 7; return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; })();
  const all = Array.from({ length: 40 }, (_, n) => planBath(n, rnd));
  all.forEach((p, n) => {
    assert.ok(p.friends.length >= 1 && new Set(p.friends).size === p.friends.length, `${n}`);
    if (n) assert.notEqual(p.coat, all[n - 1]!.coat, `${n}`);
  });
  assert.deepEqual([all[0]!.towel, all[0]!.leaves], [false, 0], 'the first one is only sponge and shower');
  assert.ok(all[1]!.leaves && all[1]!.towel && all[2]!.rinse === 'bucket' && all[3]!.friends.length === 2);
});
