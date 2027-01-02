import assert from 'node:assert/strict';
import { test } from 'node:test';
import { legMap } from './gait.ts';

test('legMap: each leg is one piece from the toes to the belly, the next one swings the other way, and they never meet', () => {
  // A body on four legs. The first foot has two toes, and the second leg slants.
  const rows = [
    ...Array<string>(11).fill('####################'),
    '.###..###....###.##.',
    '.###...###...###.##.',
    '.###...###...###.##.',
    '.#.#....##...###.##.',
  ];
  const { way, reach } = legMap((x, y) => rows[y]![x] === '#', 20, 15);
  const leg = (...at: [number, number][]) => new Set(at.map(([x, y]) => way[(y + 8) * 20 + x]));
  assert.deepEqual([...leg([1, 6], [3, 6], [2, 4], [1, 3])], [1], 'two toes, one foot');
  assert.deepEqual([...leg([8, 6], [9, 6], [7, 4], [6, 3])], [-1]);
  assert.deepEqual([...leg([13, 6], [15, 3])], [1]);
  assert.deepEqual([...leg([17, 6], [18, 3])], [-1]);
  assert.ok(reach > 0.02 && reach < 0.1, String(reach));
  assert.equal(legMap(() => false, 4, 4).way[0], 0, 'an empty picture is no error');
});
