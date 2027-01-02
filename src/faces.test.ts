import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { FACES, homeOf } from './faces.ts';

test('FACES: every animal has a mouth and an eye in both pictures, the eye behind the mouth, and no row is left over', () => {
  assert.deepEqual(Object.keys(FACES).sort(), DINOS.map((d) => d.id).sort());
  for (const [id, f] of Object.entries(FACES)) for (const i of [0, 4]) {
    const [mx, my, ex, ey] = f.slice(i) as [number, number, number, number];
    assert.ok(mx >= 0 && mx < ex && ex < 50 && my > 0 && my < 70 && ey > 0 && ey < 60, id);
  }
});

test('homeOf: the flying reptiles that are drawn standing belong on the ground, the others in the air', () => {
  const at = (home: string): string[] => DINOS.filter((d) => homeOf(d) === home && d.group !== 'dinosaur').map((d) => d.id).sort();
  assert.deepEqual(at('ground'), ['pterodaustro', 'quetzalcoatlus']);
  assert.deepEqual(at('air'), ['anurognathus', 'kunpengopterus', 'nyctosaurus', 'pteranodon']);
  assert.equal(at('water').length, 8);
});
