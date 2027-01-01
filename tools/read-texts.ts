// Every card text that can be read aloud, for tools/make-read-sv.py. Keys match readable() in src/main.ts.
//   node tools/read-texts.ts     -> audio-src/read/texts.json     (Swedish, clips <id>-<key>.mp3, times in src/read-sv.json)
//   node tools/read-texts.ts en  -> audio-src/read/texts-en.json  (English, clips <id>-<key>-en.mp3, times in src/read-en.json)
import { mkdirSync, writeFileSync } from 'node:fs';
import { DINOS } from '../src/catalog.ts';
import { BABIES } from '../src/babies.ts';
import { CLOSER } from '../src/closer.ts';
import { PAGE_KEYS, colourNote, pageText } from '../src/text.ts';

const l = process.argv[2] === 'en' ? 'en' : 'sv';
const texts = DINOS.flatMap((d) => [
  { id: d.id, key: 'short', text: d.short[l] },
  ...d.facts.map((f, i) => ({ id: d.id, key: `fact-${i + 1}`, text: f[l] })),
  ...(BABIES[d.id] ? [{ id: d.id, key: 'baby', text: BABIES[d.id]![l] }] : []),
  { id: d.id, key: 'colour', text: colourNote(l, d) },
  { id: d.id, key: 'long', text: d.long[l] },
  { id: d.id, key: 'closer', text: CLOSER[d.id]![l] },
  ...PAGE_KEYS.map((key) => ({ id: d.id, key, text: pageText(l, d, key) })),
]);
mkdirSync('audio-src/read', { recursive: true });
writeFileSync(`audio-src/read/texts${l === 'en' ? '-en' : ''}.json`, JSON.stringify(texts, null, 1));
console.log(`ok   ${texts.length} texts, ${texts.reduce((n, x) => n + x.text.length, 0)} characters`);
