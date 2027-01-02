import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { LINE, overlap, related } from './kin.ts';

test('every animal has its place in the family tree', () => {
  assert.deepEqual(Object.keys(LINE).sort(), DINOS.map((d) => d.id).sort());
});

test('every page leads on to 2 to 4 other animals, each once, and never to itself', () => {
  for (const d of DINOS) {
    const r = related(d, DINOS);
    const all = [...r.kin, ...r.sameTime];
    assert.ok(all.length >= 2 && all.length <= 4, `${d.id}: ${all.length}`);
    assert.equal(new Set([d, ...all]).size, all.length + 1, d.id);
  }
});

test('"lived at the same time" holds: same period and overlapping years. "Relatives" share a branch', () => {
  for (const d of DINOS) {
    const r = related(d, DINOS);
    for (const o of r.sameTime) assert.ok(o.period === d.period && o.fromMya >= d.toMya && o.toMya <= d.fromMya, `${d.id}: ${o.id}`);
    for (const o of r.kin) assert.ok(r.seaOnly ? o.group === 'marine' && d.group === 'marine' : LINE[o.id]![0] === LINE[d.id]![0], `${d.id}: ${o.id}`);
  }
  const of = (id: string) => DINOS.find((d) => d.id === id)!;
  assert.ok(overlap(of('tyrannosaurus-rex'), of('stegosaurus')) < 0);
  assert.deepEqual(related(of('stegosaurus'), DINOS).kin.map((d) => d.id).sort(), ['kentrosaurus', 'miragaia']);
  assert.equal(related(of('spinosaurus'), DINOS).kin.length, 4); // nobody else lived then: relatives fill the row
  assert.equal(related(of('mosasaurus'), DINOS).seaOnly, true);
});
