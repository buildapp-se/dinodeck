import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { lengthRow } from './compare.ts';
import { CHILD_ASPECT, CHILD_M, pxPerMetre, scaleH } from './scale.ts';
import { sideOf } from './side.ts';

test('every animal has a height that is plausible next to its length', () => {
  for (const d of DINOS) {
    assert.ok(d.heightM > 0, `${d.id}: no height`);
    assert.ok(d.heightM < d.lengthM, `${d.id}: taller than it is long`);
  }
});

/** What main.ts draws in a box this wide. */
const fit = (w: number, d: (typeof DINOS)[number]): { u: number; highM: number } => {
  const highM = d.lengthM * sideOf(d).h;
  return { u: pxPerMetre(w, scaleH(d.lengthM), d.lengthM, highM, 10), highM };
};

test('animal and child always fit the box, one of them touches an edge, and the tape is long enough to see', () => {
  for (const w of [250, 310, 600]) for (const d of DINOS) {
    const { u, highM } = fit(w, d);
    const across = u * (d.lengthM + CHILD_M * CHILD_ASPECT) + 10;
    const tallest = u * Math.max(CHILD_M, highM);
    const where = `${d.id} ${w}`;
    assert.ok(across <= w + 1e-6 && tallest <= scaleH(d.lengthM) + 1e-6, `${where}: does not fit`);
    assert.ok(Math.abs(across - w) < 1e-6 || Math.abs(tallest - scaleH(d.lengthM)) < 1e-6, `${where}: smaller than it needs to be`);
    assert.ok(u * d.lengthM >= 30, `${where}: too short to see`);
  }
});

test('the child towers over a small animal and is dwarfed by a giant', () => {
  const of = (id: string) => DINOS.find((d) => d.id === id)!;
  const small = fit(310, of('compsognathus'));
  const giant = fit(310, of('brachiosaurus'));
  assert.ok(small.highM < CHILD_M / 3, 'Compsognathus reaches the child\'s knee at most');
  assert.ok(giant.highM > 9 * CHILD_M, 'the child is about a tenth of Brachiosaurus');
});

test('the things under the animal are as long together as the animal: whole ones of nearly their usual size, or the last one cut', () => {
  for (const d of DINOS) {
    const { thing, count } = lengthRow(d.lengthM);
    const each = d.lengthM / count;
    assert.ok(count >= 1 && count <= 6, `${d.id}: ${count}`);
    assert.ok(Math.abs(each / thing.size - 1) <= (Number.isInteger(count) ? 0.064 : 1e-9), `${d.id}: ${thing.name.en[0]} drawn ${each} m long`);
  }
});
