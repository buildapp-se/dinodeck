import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CLEAN, MOVES, factOf, gameFact } from './bathFact.ts';
import { DINOS } from './catalog.ts';
import { canRun } from './run.ts';

test('facts: every animal has them, short, word for word from its own card in both languages', () => {
  for (const [from, who] of [[CLEAN, DINOS], [MOVES, DINOS.filter(canRun)]] as const) {
    for (const d of who) {
      const refs = (from[d.id] ?? assert.fail(`${d.id}: no fact chosen`)).split(' ');
      assert.ok(from !== CLEAN || refs.length > 1, `${d.id}: a second bath says something new`);
      refs.forEach((ref, turn) => {
        const [which, sentence] = ref.split('.').map(Number) as [number, number?];
        const text = [d.short, ...d.facts, d.colourText, d.long][which];
        assert.ok(text, `${d.id}: its card has no text ${which}`);
        for (const l of ['sv', 'en'] as const) {
          const fact = factOf(from, d, l, turn);
          assert.ok(text[l].includes(fact) && /[.!?]$/.test(fact), `${d.id}: ${fact}`);
          assert.ok(fact.length <= 130, `${d.id}: ${fact.length} ${fact}`);
          if (sentence !== undefined) assert.ok(fact.length < text[l].length, `${d.id} ${l} ${ref}: one sentence of several`);
        }
      });
      for (const l of ['sv', 'en'] as const) assert.equal(new Set(refs.map((_, turn) => factOf(from, d, l, turn))).size, refs.length, d.id);
    }
    assert.equal(Object.keys(from).length, who.length);
  }
});

test('gameFact: never the same one twice in a row in the bath', () => {
  for (const d of DINOS) for (let i = 0, last = ''; i < 7; i++) {
    const fact = gameFact('clean', d, 'sv', i);
    assert.notEqual(fact, last, d.id);
    last = fact;
  }
});
