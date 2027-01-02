import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { BABIES } from './babies.ts';
import { CUTE_ROAR_LATER, artSrc, babySrc, clueHtml, roarSrc } from './cute.ts';

test('every animal has a cute image and a cute roar, so the switch never shows a hole', () => {
  const missing = DINOS.flatMap((d) => [artSrc(d.id, true), roarSrc(d.id, true)]).filter((f) => !existsSync(`public/${f}`));
  assert.deepEqual(missing, []);
});

test('every baby that can hatch has a cute version too', () => {
  assert.deepEqual(Object.keys(BABIES).map((id) => babySrc(id, true)).filter((f) => !existsSync(`public/${f}`)), []);
});

test('the cute roars still to make are really missing, so the list empties as they arrive', () => {
  assert.deepEqual([...CUTE_ROAR_LATER].filter((id) => existsSync(`public/audio/cute/${id}-roar.mp3`)), []);
  assert.equal(roarSrc([...CUTE_ROAR_LATER][0]!, true), `audio/${[...CUTE_ROAR_LATER][0]}-roar.mp3`);
});

test('the clue on a locked card is cut from the picture of the chosen style', () => {
  for (const d of DINOS) assert.match(clueHtml(d.id, true), new RegExp(`src="img/cute/${d.id}\\.webp".*width:\\d+%;transform:translate\\(-[\\d.]+%,-[\\d.]+%\\)`), d.id);
  assert.match(clueHtml('oviraptor', false), /img\/close\/oviraptor/);
});

test('each style points at its own file: an empty path would pass the checks above, since public/ exists', () => {
  assert.deepEqual([artSrc('x', true), babySrc('x', true), roarSrc('x', true)], ['img/cute/x.webp', 'img/cute/baby/x.webp', 'audio/cute/x-roar.mp3']);
  assert.deepEqual([artSrc('x', false), babySrc('x', false), roarSrc('x', false)], ['img/x.webp', 'img/baby/x.webp', 'audio/x-roar.mp3']);
});
