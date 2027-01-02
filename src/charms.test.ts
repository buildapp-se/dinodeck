import assert from 'node:assert/strict';
import { test } from 'node:test';

import { MOST, nextToRun } from './charms.ts';

test('nextToRun: the one nearest to having everything, then one from the same time, never itself or one that has it all', () => {
  const all = [{ id: 'a', period: 'jurassic' }, { id: 'b', period: 'triassic' }, { id: 'c', period: 'cretaceous' }, { id: 'd', period: 'cretaceous' }] as const;
  const who = (has: Record<string, number>): string | undefined => nextToRun(all[3], all, (id) => has[id] ?? 0)?.id;
  assert.equal(who({ d: MOST }), 'c');
  assert.equal(who({ d: MOST, a: 2, c: MOST }), 'a');
  assert.equal(who({ a: MOST, b: MOST, c: MOST }), undefined);
});
