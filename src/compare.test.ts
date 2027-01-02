import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { GROWN_UP, HEAVY, LONG, PERSON, drawRow, lengthRow, rowName, rowOf } from './compare.ts';

test('every animal gets a short row of things that is true to within a sixth', () => {
  for (const d of DINOS) {
    for (const [things, value, max] of [[HEAVY, d.weightKg, 12]] as const) {
      const row = rowOf(things, value, max);
      assert.ok(row.count >= 1 && row.count <= max, d.id);
      assert.ok(Math.abs(row.count * row.thing.size - value) <= value / 6, `${d.id}: ${value} drawn as ${rowName('en', row)}`);
      assert.equal(drawRow(row).split('<svg').length - 1, row.count, d.id);
    }
  }
});

test('the biggest thing that fits is used, and is named in one or in many', () => {
  const names = (m: number): string[] => [rowName('sv', lengthRow(m)), rowName('en', lengthRow(m))];
  assert.deepEqual(names(12), ['en buss', 'a bus']);
  assert.deepEqual(names(35), ['3\u00a0bussar', '3\u00a0buses']);
  assert.deepEqual(names(6.5), ['en husbil', 'a motorhome']);
  assert.deepEqual(names(0.35), ['2\u00a0blyertspennor', '2\u00a0pencils']);
  for (const d of DINOS) {
    const { thing, count } = lengthRow(d.lengthM); // throws when nothing comes out whole
    assert.ok(count <= 6 && Math.abs((count * thing.size) / d.lengthM - 1) <= 0.06, d.id);
  }
  assert.equal(rowName('en', rowOf(HEAVY, 7000, 12)), 'an elephant');
  assert.equal(rowName('en', rowOf(HEAVY, 25, 12)), 'a child');
});

test('things are sorted, and a length is drawn with its real proportions', () => {
  for (const things of [LONG, HEAVY]) assert.deepEqual(things.map((t) => t.size), things.map((t) => t.size).sort((a, b) => b - a));
  for (const t of LONG) assert.ok(t.box[0] > t.box[1], t.name.en[0]);
});

test('every painted thing has its picture', () => {
  for (const art of [PERSON, GROWN_UP, ...[...LONG, ...HEAVY].map((t) => t.art)])
    for (const [, src] of art.matchAll(/href="([^"]+)"/g)) assert.ok(existsSync(`public/${src}`), src);
});
