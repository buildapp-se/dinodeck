import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { CLOSER } from './closer.ts';
import { drawMeal, mealOf } from './meals.ts';
import { PAINTED_FACTS, PAINTED_SIDES } from './painted.ts';
import { SIDES, sideSrc } from './side.ts';

const PLANTS: readonly string[] = ['conifer', 'cone', 'leaves', 'fern', 'palm', 'horsetail', 'nuts', 'fruit'];
const file = (path: string): string => readFileSync(`public/${path}`, 'utf8');

test('every shape from the side is one plain path, as wide as its box and as high as the data says', () => {
  assert.deepEqual(Object.keys(SIDES).sort(), DINOS.map((d) => d.id).sort());
  assert.deepEqual(readdirSync('public/img/side').sort(), DINOS.map((d) => sideSrc(d.id).slice('img/side/'.length)).sort());
  assert.deepEqual(readdirSync('public/img/fact').sort(), [...PAINTED_FACTS].map((f) => `${f}.webp`).sort());
  for (const f of PAINTED_FACTS) assert.ok(DINOS.find((d) => d.id === f.slice(0, -2))?.facts[Number(f.slice(-1))], f);
  for (const [id, side] of Object.entries(SIDES)) {
    if (id in PAINTED_SIDES) continue;
    const svg = file(sideSrc(id));
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 1000 \d+"><path fill="#4a4438" fill-rule="evenodd" d="[Mlz\d -]+"\/><\/svg>\s*$/, id);
    assert.equal(Number(/1000 (\d+)"/.exec(svg)![1]) / 1000, side.h, id);
    let [x, y] = [0, 0];
    const xs: number[] = [];
    for (const ring of /d="([^"]+)"/.exec(svg)![1]!.split('z').filter(Boolean)) {
      const n = ring.match(/-?\d+/g)!.map(Number);
      for (let i = 0; i < n.length; i += 2) { [x, y] = i ? [x + n[i]!, y + n[i + 1]!] : [n[0]!, n[1]!]; xs.push(x); }
    }
    assert.deepEqual([Math.min(...xs), Math.max(...xs)], [0, 1000], `${id}: shorter or longer than its ruler`);
  }
});

test('a borrowed shape names the relative, and everyone whose drawing is used is thanked', () => {
  const credits = file('licenser.txt');
  for (const [id, { image, from }] of Object.entries(SIDES)) {
    if (image) assert.match(image, /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, id);
    else assert.equal(from, undefined, `${id}: our own painting`);
    if (typeof from === 'string') assert.ok(credits.includes(from), from);
  }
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
