import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { DIETS, GROUPS, PERIODS, filterDinos, type Filter } from './collection.ts';

const none: Filter = { q: '', fav: false, period: '', diet: '', group: '' };
const ids = (f: Partial<Filter>, favs: string[] = []): string[] => filterDinos(DINOS, { ...none, ...f }, favs).map((d) => d.id);

test('no filter shows the whole catalogue in its own order', () => {
  assert.deepEqual(ids({}), DINOS.map((d) => d.id));
});

test('search matches any part of the name, whatever the case and with spaces around', () => {
  assert.deepEqual(ids({ q: '  REX ' }), ['tyrannosaurus-rex']);
  assert.ok(ids({ q: 'raptor' }).includes('velociraptor') && ids({ q: 'raptor' }).includes('microraptor'));
  assert.deepEqual(ids({ q: 'zzz' }), []);
});

test('favourites, period, diet and group each narrow the list, and together they all must hold', () => {
  assert.deepEqual(ids({ fav: true }, ['stegosaurus', 'gone', 'triceratops']), ['triceratops', 'stegosaurus']);
  assert.deepEqual(ids({ fav: true }), []);
  for (const p of PERIODS) assert.ok(ids({ period: p }).every((id) => DINOS.find((d) => d.id === id)!.period === p));
  assert.deepEqual(ids({ group: 'pterosaur' }).sort(), DINOS.filter((d) => d.group === 'pterosaur').map((d) => d.id).sort());
  const both = ids({ period: 'jurassic', diet: 'herbivore', group: 'dinosaur' });
  assert.ok(both.includes('stegosaurus') && !both.includes('triceratops') && !both.includes('allosaurus'));
  assert.deepEqual(ids({ period: 'jurassic', q: 'stego', fav: true }, ['stegosaurus']), ['stegosaurus']);
  assert.deepEqual(ids({ period: 'cretaceous', q: 'stego' }), []);
});

test('every filter button finds at least one animal, and each kind of button covers the catalogue once', () => {
  for (const [key, values] of [['period', PERIODS], ['diet', DIETS], ['group', GROUPS]] as const) {
    const counts = values.map((v) => ids({ [key]: v }).length);
    assert.ok(counts.every((n) => n > 0), `${key}: ${counts.join(', ')}`);
    assert.equal(counts.reduce((a, b) => a + b, 0), DINOS.length, key);
  }
});

test('search finds an animal by its short name, with or without the dot, space or dash', () => {
  for (const q of ['T. rex', 't rex', 'trex', 'T-rex', 'tyranno saurus']) assert.deepEqual(ids({ q }), ['tyrannosaurus-rex'], q);
  assert.deepEqual(ids({ q: '.' }), DINOS.map((d) => d.id));
});
