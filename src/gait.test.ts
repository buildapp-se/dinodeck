import assert from 'node:assert/strict';
import { test } from 'node:test';
import { legMap, risen } from './gait.ts';

test('legMap: one foot swings against the next, two toes are one foot, and nothing that hangs together is torn', () => {
  // A body on four legs, each square of it 5 x 5 points. The first foot has two toes, and the second leg slants.
  const rows = [
    ...Array<string>(11).fill('####################'),
    '.###..###....###.##.',
    '.###...###...###.##.',
    '.###...###...###.##.',
    '.#.#....##...###.##.',
  ];
  const on = (x: number, y: number): boolean => rows[Math.floor(y / 5)]![Math.floor(x / 5)] === '#';
  const [w, h] = [100, 75];
  const { way, near, reach } = legMap(on, w, h);
  const foot = (x: number): number => way[74 * w + 5 * x + 2]!;
  assert.deepEqual([1, 3, 8, 9, 14, 17, 18].map(foot), [1, 1, -1, -1, 1, -1, -1]);
  assert.ok(reach > 0.02 && reach < 0.1, String(reach));
  assert.ok(near.every((n) => n >= 0 && n <= 1.01));
  // From one point of the skin to the next the swing changes by less than a point.
  let worst = 0;
  for (let y = 38; y < h - 1; y++) for (let x = 0; x < w - 1; x++) for (const [a, b] of [[x + 1, y], [x, y + 1]] as const) if (on(x, y) && on(a, b)) worst = Math.max(worst, Math.abs(way[y * w + x]! - way[b * w + a]!) * reach * w);
  assert.ok(worst < 0.8, String(worst));
  assert.equal(legMap(() => false, 4, 4).way[0], 0, 'an empty picture is no error');
});

test('risen: a beak far out goes up and down with the wings, the middle of the animal does not', () => {
  const beak = risen({ x: 0, y: 0.4 }, Math.PI / 2, 1, true);
  assert.ok(beak > 0.1 && beak < 0.12, String(beak));
  assert.equal(risen({ x: 0.5, y: 0.4 }, Math.PI / 2, 1, true), 0);
  assert.equal(risen({ x: 0, y: 0.4 }, Math.PI / 2, 0, true), 0);
});
