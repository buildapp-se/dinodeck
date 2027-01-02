import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { PLACES, onMap, type Country } from './places.ts';

const NAMES: Record<Country, string> = {
  US: 'USA', CA: 'Kanada', AR: 'Argentina', GB: 'England', FR: 'Frankrike', BE: 'Belgien', NL: 'Nederländerna', DE: 'Tyskland', CH: 'Schweiz', IT: 'Italien', ES: 'Spanien',
  PT: 'Portugal', EG: 'Egypten', MA: 'Marocko', NE: 'Niger', TZ: 'Tanzania', ZA: 'Sydafrika', RU: 'Ryssland', MN: 'Mongoliet', CN: 'Kina', AQ: 'Antarktis',
};

test('every animal has a point on the map in each country its card names, and nowhere else', () => {
  assert.deepEqual(Object.keys(PLACES).sort(), DINOS.map((d) => d.id).sort());
  for (const d of DINOS) {
    const named = Object.values(NAMES).filter((n) => d.found.sv.includes(n)).sort();
    assert.deepEqual(PLACES[d.id]!.map(([c]) => NAMES[c]).sort(), named, `${d.id}: "${d.found.sv}"`);
  }
});

test('the map runs from 180° W and 84° N to 180° E and the South Pole, and every point is on it', () => {
  assert.deepEqual([onMap(84, -180), onMap(-90, 180)], [{ x: 0, y: 0 }, { x: 100, y: 100 }]);
  for (const [id, places] of Object.entries(PLACES))
    for (const [, lat, lon] of places) {
      const { x, y } = onMap(lat, lon);
      assert.ok(x > 2 && x < 98 && y > 2 && y < 98, id);
    }
});
