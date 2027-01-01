import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { HEAVY, LONG, drawRow, rowName, rowOf } from './compare.ts';

test('every animal gets a short row of things that is true to within a sixth, for length and for weight', () => {
  for (const d of DINOS) {
    for (const [things, value, max] of [[LONG, d.lengthM, 6], [HEAVY, d.weightKg, 12]] as const) {
      const row = rowOf(things, value, max);
      assert.ok(row.count >= 1 && row.count <= max, d.id);
      assert.ok(Math.abs(row.count * row.thing.size - value) <= value / 6, `${d.id}: ${value} drawn as ${rowName('en', row)}`);
      assert.equal(drawRow(row).split('<svg').length - 1, row.count, d.id);
    }
  }
});

test('the biggest thing that fits is used, and is named in one or in many', () => {
  assert.equal(rowName('sv', rowOf(LONG, 12, 6)), 'en buss');
  assert.equal(rowName('sv', rowOf(LONG, 35, 6)), '3\u00a0bussar');
  assert.equal(rowName('en', rowOf(HEAVY, 7000, 12)), 'an elephant');
  assert.equal(rowName('en', rowOf(HEAVY, 25, 12)), 'a child');
});

test('things are sorted, and a length is drawn with its real proportions', () => {
  for (const things of [LONG, HEAVY]) assert.deepEqual(things.map((t) => t.size), things.map((t) => t.size).sort((a, b) => b - a));
  for (const t of LONG) assert.ok(t.box[0] > t.box[1], t.name.en[0]);
});
