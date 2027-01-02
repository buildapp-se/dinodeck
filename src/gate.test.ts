import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GATE_PAUSE_MS, newGate, tryGate } from './gate.ts';

test('the sum for grown-ups lies outside the tables up to ten, and two wrong answers in a row give a pause', () => {
  for (const r of [0, 0.5, 0.999]) {
    const { a, b } = newGate(() => r);
    assert.ok(a >= 14 && a <= 19 && b >= 6 && b <= 9, `${a} × ${b}`);
  }
  const g = newGate(() => 0); // 14 × 6
  assert.equal(tryGate(g, 1, 0), 'wrong');
  assert.equal(tryGate(g, NaN, 0), 'wait');
  assert.equal(tryGate(g, 84, GATE_PAUSE_MS - 1), 'wait', 'not even the right answer during the pause');
  assert.deepEqual([g.a, g.b], [14, 6], 'the same sum all along');
  assert.equal(tryGate(g, 84, GATE_PAUSE_MS), 'right');
});
