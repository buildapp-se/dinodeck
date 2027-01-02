import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { CLOSER } from './closer.ts';
import { drawMeal, mealOf } from './meals.ts';
import { PAINTED_FACTS } from './painted.ts';
import { SIDES, sideSrc } from './side.ts';

const PLANTS: readonly string[] = ['conifer', 'cone', 'leaves', 'fern', 'palm', 'horsetail', 'nuts', 'fruit'];

test('every animal is painted from the side, and no picture is left over or missing', () => {
  assert.deepEqual(Object.keys(SIDES).sort(), DINOS.map((d) => d.id).sort());
  assert.deepEqual(readdirSync('public/img/side').sort(), DINOS.map((d) => sideSrc(d.id).slice('img/side/'.length)).sort());
  assert.deepEqual(readdirSync('public/img/fact').sort(), [...PAINTED_FACTS].map((f) => `${f}.webp`).sort());
  for (const f of PAINTED_FACTS) assert.ok(DINOS.find((d) => d.id === f.slice(0, -2))?.facts[Number(f.slice(-1))], f);
});

test('every animal has a picture to look closer at, with words, and a drawn meal', () => {
  for (const d of DINOS) {
    assert.ok(existsSync(`public/img/close/${d.id}.webp`), d.id);
    for (const l of ['sv', 'en'] as const) assert.ok(CLOSER[d.id]![l].split(' ').length <= 18, `${d.id}: a few words`);
    const meal = mealOf(d);
    for (const [, name] of drawMeal(meal).matchAll(/src="([^"]+)"/g)) assert.ok(existsSync(`public/${name}`), name);
    assert.ok(meal.sv.split(' ').length <= 11, meal.sv);
    assert.equal(meal.pics.some((p) => PLANTS.includes(p)), d.diet === 'herbivore' || d.diet === 'omnivore', d.id);
    assert.ok(!(meal.pics.includes('meat') && d.group === 'marine'), `${d.id}: no steak in the sea`);
    if (d.diet === 'piscivore') assert.ok(meal.pics.includes('fish'), d.id);
  }
});
