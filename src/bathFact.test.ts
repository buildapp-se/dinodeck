import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CLEAN, cleanFact } from './bathFact.ts';
import { DINOS } from './catalog.ts';

test('cleanFact: every animal has one, short, word for word from its own card in both languages', () => {
  for (const d of DINOS) {
    const [which, sentence] = CLEAN[d.id] ?? assert.fail(`${d.id}: no fact chosen`);
    const text = [d.short, ...d.facts, d.colourText, d.long][which];
    assert.ok(text, `${d.id}: its card has no text ${which}`);
    for (const l of ['sv', 'en'] as const) {
      const fact = cleanFact(d, l);
      assert.ok(text[l].includes(fact) && /[.!?]$/.test(fact), `${d.id}: ${fact}`);
      assert.ok(fact.length <= 130, `${d.id}: ${fact.length} ${fact}`);
      if (sentence !== undefined) assert.ok(fact.length < text[l].length, `${d.id} ${l}: one sentence of several`);
    }
  }
  assert.equal(Object.keys(CLEAN).length, DINOS.length);
});
