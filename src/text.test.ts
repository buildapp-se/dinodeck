import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { PAGE_KEYS, buildTime, colourNote, dietName, groupName, groupNote, heavyRow, metres, num, pageText, periodName, softName, t, UI, weight, when } from './text.ts';
import type { Dino } from './dinos.ts';
import { BABIES } from './babies.ts';
import { CLOSER } from './closer.ts';
import { FACT_MAPS } from './factPics.ts';
import { PAINTED_FACTS } from './painted.ts';
import { mealOf } from './meals.ts';
import { SOUND_KIND, soundPic } from './soundPics.ts';
import { sourcesOf } from './sources.ts';
import { SWATCHES } from './swatches.ts';

const ids = (level: string): string[] => DINOS.filter((d) => d.colour === level).map((d) => d.id).sort();

test('colour evidence follows docs/research/dinosaur-colour.md section 6', () => {
  assert.deepEqual(ids('known'), ['archaeopteryx', 'borealopelta', 'caudipteryx', 'microraptor', 'psittacosaurus', 'yi-qi']);
  assert.deepEqual(ids('relatives'), [
    'ankylosaurus', 'anurognathus', 'apatosaurus', 'archelon', 'cartorhynchus', 'compsognathus', 'deinonychus', 'einiosaurus', 'epidexipteryx', 'ichthyosaurus', 'kosmoceratops', 'kunpengopterus', 'liopleurodon', 'mosasaurus', 'nyctosaurus', 'oviraptor', 'pachyrhinosaurus', 'plesiosaurus', 'protoceratops', 'pteranodon', 'quetzalcoatlus', 'scelidosaurus', 'shonisaurus', 'styracosaurus', 'therizinosaurus', 'triceratops', 'velociraptor',
  ]);
  assert.equal(ids('guess').length, 37);
  assert.deepEqual(DINOS.filter((d) => d.colourDisputed).map((d) => d.id).sort(), ['archaeopteryx', 'diplodocus', 'ichthyosaurus']);
});

test('the colour text is the animal\'s own and matches its evidence level; without one the general line is used', () => {
  for (const d of DINOS) {
    assert.ok(d.colourText, `${d.id}: no colour text`);
    for (const lang of ['sv', 'en'] as const) {
      const text = colourNote(lang, d);
      assert.equal(text, d.colourText[lang]);
      assert.doesNotMatch(text, /[—–]/, d.id);
      if (d.colour === 'guess') assert.doesNotMatch(text, lang === 'sv' ? /är en gissning/ : /is a guess/, `${d.id}: the label above the text says so already`);
      if (d.colour === 'relatives') assert.match(text, lang === 'sv' ? /släkting|en annan (flygödla|havssköldpadda)|fisködlor/i : /relative|another (pterosaur|sea turtle)|ichthyosaurs/i, d.id);
      if (d.colour === 'known') assert.match(text, lang === 'sv' ? /forskare|färgkorn/i : /scientists|colour grains/i, d.id);
    }
  }
  assert.match(colourNote('sv', { colour: 'guess', colourDisputed: true }), /gissning.* Här är forskarna inte överens än\.$/);
  assert.doesNotMatch(colourNote('en', { colour: 'known' }), /do not agree/);
});

test('every animal has sources that say what they back, never Wikipedia alone, and in English "et al."', () => {
  for (const d of DINOS) {
    const list = sourcesOf(d.id);
    const parts = list.flatMap((x) => x.parts);
    for (const part of ['facts', 'food'] as const) assert.ok(parts.includes(part), `${d.id}: nothing backs ${part}`);
    if (d.colour !== 'guess') assert.ok(parts.includes('colour'), `${d.id}: nothing backs the colour`);
    assert.equal(new Set(list.map((x) => x.url)).size, list.length, d.id);
    assert.ok(list.some((x) => !x.label.sv.startsWith('Wikipedia')), `${d.id}: rests on Wikipedia alone`);
    for (const x of list) {
      assert.match(x.url, /^https:\/\//, d.id);
      assert.doesNotMatch(x.label.en, /m\.fl|undefined/, d.id);
      assert.doesNotMatch(x.label.sv, /et al/, d.id);
    }
  }
});

test('every animal has a picture for each fact and for its sound, and four colours out of its painting', () => {
  const ids = DINOS.map((d) => d.id).sort();
  assert.deepEqual(Object.keys(SOUND_KIND).sort(), ids);
  assert.deepEqual([...PAINTED_FACTS, ...FACT_MAPS.map(([id, fact]) => `${id}-${fact}`)].sort(), ids.flatMap((id) => [0, 1, 2].map((n) => `${id}-${n}`)).sort());
  for (const [id, fact, word] of FACT_MAPS) assert.ok(DINOS.find((d) => d.id === id)?.facts[fact]?.sv.includes(word), `${id}: the picture shows "${word}", fact ${fact + 1} does not say it`);
  for (const d of DINOS) assert.doesNotThrow(() => [false, true].map((cute) => soundPic(d.id, '', cute, '')), d.id);
  assert.deepEqual(Object.keys(SWATCHES).sort(), ids);
});

test('no two animals have a sentence that begins with the same five words', () => {
  for (const lang of ['sv', 'en'] as const) {
    const first = new Map<string, string>();
    for (const d of DINOS) {
      for (const text of [d.short, CLOSER[d.id]!, mealOf(d), d.sound, d.colourText!, d.long, ...d.facts, ...(BABIES[d.id] ? [BABIES[d.id]!] : [])]) {
        for (const sentence of text[lang].split(/(?<=[.!?:])\s+/)) {
          const words = sentence.toLowerCase().replace(/[^\p{L}\d' ]/gu, '').split(' ');
          const start = words.slice(0, 5).join(' ');
          if (words.length < 5 || start === 'it was not a dinosaur') continue;
          assert.ok((first.get(start) ?? d.id) === d.id, `${lang}: ${d.id} and ${first.get(start)} both say "${start}"`);
          first.set(start, d.id);
        }
      }
    }
  }
});

test('UI translations for deck navigation and favorites in Swedish and English', () => {
  assert.equal(t('sv', 'deck'), 'Kort');
  assert.equal(t('en', 'deck'), 'Cards');
  assert.equal(t('sv', 'favorites'), 'Favoriter');
  assert.equal(t('en', 'favorites'), 'Favourites');
  assert.equal(t('sv', 'noFavorites'), 'Inga favoriter än. Svep ett kort åt höger eller tryck på hjärtat.');
  assert.equal(t('en', 'noFavorites'), 'No favourites yet. Swipe a card right or tap the heart.');
  assert.equal(t('sv', 'next'), 'Nästa');
  assert.equal(t('en', 'next'), 'Next');
  assert.equal(t('sv', 'flip'), 'Vänd kortet');
  assert.equal(t('en', 'flip'), 'Flip the card');
  assert.equal(t('sv', 'save'), 'Spara som favorit');
  assert.equal(t('en', 'save'), 'Save as favourite');
  assert.equal(t('sv', 'favourite'), 'Favorit');
  assert.equal(t('en', 'favourite'), 'Favourite');
  assert.equal(t('sv', 'clearFavs'), 'Ta bort alla favoriter');
  assert.equal(t('en', 'clearFavs'), 'Remove all favourites');
});

test('UI translations for detail view, measurements and confirmation in Swedish and English', () => {
  assert.equal(t('sv', 'clearFavsSure'), 'Tryck igen för att ta bort alla');
  assert.equal(t('en', 'clearFavsSure'), 'Tap again to remove them all');
  assert.equal(t('sv', 'back'), 'Tillbaka');
  assert.equal(t('en', 'back'), 'Back');
  assert.equal(t('sv', 'means'), 'Namnet betyder');
  assert.equal(t('en', 'means'), 'The name means');
  assert.equal(t('sv', 'mya'), 'miljoner år sedan');
  assert.equal(t('en', 'mya'), 'million years ago');
  assert.equal(t('sv', 'about'), 'ungefär');
  assert.equal(t('en', 'about'), 'about');
});

test('when formats dinosaur period and time span in Swedish and English', () => {
  const rex = DINOS.find((d) => d.id === 'tyrannosaurus-rex')!;
  assert.equal(when('sv', rex), 'Krita, för 68 till 66 miljoner år sedan');
  assert.equal(when('en', rex), 'Cretaceous, 68 to 66 million years ago');
  const at = (id: string): Dino => DINOS.find((d) => d.id === id)!;
  assert.equal(when('sv', at('shonisaurus')), 'Trias, för 227 miljoner år sedan');
  assert.equal(when('sv', at('anurognathus')), 'Jura, för 151 till 149 miljoner år sedan');
  assert.equal(when('sv', at('cartorhynchus')), 'Trias, för 248 miljoner år sedan');
  assert.equal(when('en', { period: 'cretaceous', fromMya: 85, toMya: 84.5 }), 'Cretaceous, 85 million years ago', 'half a million years is no span');
});

test('every UI text exists in both languages, has no dash, and is used somewhere in the app', () => {
  const app = readdirSync('src')
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
    .map((f) => readFileSync(`src/${f}`, 'utf8'))
    .join('\n');
  for (const key of Object.keys(UI) as (keyof typeof UI)[]) {
    for (const lang of ['sv', 'en'] as const) {
      assert.ok(t(lang, key).trim(), `${key} ${lang}: empty`);
      assert.ok(!/[—–]/.test(t(lang, key)), `${key} ${lang}: dash`);
    }
    assert.ok(app.includes(`'${key}'`), `${key}: never used`);
  }
});

test('period, diet and group names are filled in and tell the options apart', () => {
  for (const lang of ['sv', 'en'] as const) {
    const periods = (['triassic', 'jurassic', 'cretaceous'] as const).map((p) => periodName(lang, p));
    const diets = (['carnivore', 'herbivore', 'piscivore', 'omnivore'] as const).map((d) => dietName(lang, d));
    for (const list of [periods, diets]) {
      assert.ok(list.every((s) => s.trim()), lang);
      assert.equal(new Set(list).size, list.length, lang);
    }
  }
  assert.deepEqual([periodName('sv', 'jurassic'), periodName('en', 'triassic')], ['Jura', 'Triassic']);
  assert.deepEqual([dietName('sv', 'piscivore'), dietName('en', 'omnivore')], ['Fisk', 'Plants and small animals']);
  assert.deepEqual((['dinosaur', 'pterosaur', 'marine'] as const).map((g) => groupName('sv', g)), ['Dinosaurier', 'Flygödlor', 'Havsreptiler']);
  assert.deepEqual((['dinosaur', 'pterosaur', 'marine'] as const).map((g) => groupName('en', g)), ['Dinosaurs', 'Flying reptiles', 'Sea reptiles']);
  assert.equal(groupNote('sv', 'dinosaur'), '');
  assert.equal(groupNote('en', 'dinosaur'), '');
  assert.equal(groupNote('sv', 'pterosaur'), 'Flygödla, inte en dinosaurie');
  assert.equal(groupNote('en', 'marine'), 'Sea reptile, not a dinosaur');
  for (const lang of ['sv', 'en'] as const) {
    for (const g of ['pterosaur', 'marine'] as const) assert.ok(groupNote(lang, g).trim(), `${g} ${lang}`);
    for (const c of ['known', 'relatives', 'guess'] as const) assert.ok(colourNote(lang, { colour: c }).trim(), `${c} ${lang}`);
  }
});

test('numbers, weights and the build time follow each language', () => {
  assert.equal(num('sv', 12500.5), '12 500,5');
  assert.equal(num('en', 12500.5), '12,500.5');
  assert.equal(weight('sv', 994), '990\u00a0kg');
  assert.equal(weight('sv', 1000), '1\u00a0ton');
  assert.equal(weight('sv', 1500), '1,5\u00a0ton');
  assert.equal(weight('en', 70000), '70\u00a0tonnes');
  assert.equal(weight('en', 25), '25\u00a0kg');
  assert.equal(weight('en', 1000), '1\u00a0tonne');
  assert.deepEqual([0.04, 0.237, 1.86, 3.4, 9.2, 32.9, 475, 999, 2700, 29700].map((kg) => weight('sv', kg)), ['40\u00a0g', '240\u00a0g', '2\u00a0kg', '3,5\u00a0kg', '9\u00a0kg', '33\u00a0kg', '480\u00a0kg', '1\u00a0ton', '2,7\u00a0ton', '30\u00a0ton']);
  assert.deepEqual([0.1, 0.35, 0.445, 0.89, 0.98, 1.18, 4.5, 9.96, 12.5, 35].map((m) => metres('sv', m)), ['10\u00a0cm', '35\u00a0cm', '45\u00a0cm', '90\u00a0cm', '1\u00a0m', '1,2\u00a0m', '4,5\u00a0m', '10\u00a0m', '13\u00a0m', '35\u00a0m']);
  assert.equal(buildTime('sv', '2026-11-24T12:00:00Z'), '2026-11-24 13:00');
  assert.equal(buildTime('en', '2026-07-01T12:00:00Z'), '01/07/2026, 14:00');
});

test('a colour note without a dispute is the evidence sentence alone', () => {
  assert.equal(
    colourNote('en', { colour: 'known' }),
    'Scientists have found traces of colour in the fossils, so we really do know quite a lot about these colours.',
  );
  assert.equal(
    colourNote('sv', { colour: 'guess', colourDisputed: true }),
    'Ingen vet vilken färg det här djuret hade. Färgerna är en gissning som bygger på djur som lever i dag. Här är forskarna inte överens än.',
  );
});

test('long names get one soft hyphen before the last part, other texts stay as they are', () => {
  assert.equal(softName('Compsognathus'), 'Compso\u00adgnathus');
  assert.equal(softName('Parasaurolophus'), 'Parasauro\u00adlophus');
  assert.equal(softName('Tanystropheus'), 'Tany\u00adstropheus');
  assert.equal(softName('Tyrannosaurus rex'), 'Tyranno\u00adsaurus rex');
  for (const s of ['Yi qi', 'Växter och smådjur', '12']) assert.equal(softName(s), s);
});

test('no lookbehind in a regular expression: Safari before 16.4 cannot read the file at all, and the whole app stays blank', () => {
  for (const f of readdirSync('src').filter((f) => /(?:\.ts|\.js)$/.test(f) && !f.endsWith('.test.ts')))
    assert.doesNotMatch(readFileSync(`src/${f}`, 'utf8'), /\(\?<[=!]/, f);
});

test('no number on a page is finer than a child can use, and rounding never moves it by more than a tenth', () => {
  for (const d of DINOS) {
    for (const s of [metres('sv', d.lengthM), metres('sv', d.heightM), weight('sv', d.weightKg), when('sv', d)]) {
      assert.match(s, /\d/, d.id);
      assert.doesNotMatch(s, /\d{4}|,\d\d|\d\d,\d|^0/, `${d.id}: ${s}`);
    }
    const value = (s: string): number => parseFloat(s.replace(',', '.')) * (/cm$/.test(s) ? 0.01 : /\dg$|\u00a0g$/.test(s) ? 0.001 : /ton$/.test(s) ? 1000 : 1);
    for (const [s, real] of [[metres('sv', d.lengthM), d.lengthM], [weight('sv', d.weightKg), d.weightKg]] as const)
      assert.ok(Math.abs(value(s) - real) <= real * 0.1, `${d.id}: ${s} for ${real}`);
  }
});

test('the page composes its own texts in both languages, ready to be read aloud', () => {
  const of = (id: string): Dino => DINOS.find((d) => d.id === id)!;
  for (const d of DINOS) for (const l of ['sv', 'en'] as const) for (const key of PAGE_KEYS) {
    const text = pageText(l, d, key);
    assert.match(text, /^\p{Lu}.*[.!?”"]$/su, `${d.id} ${key} ${l}: ${text}`);
    assert.doesNotMatch(text, /undefined|—|\.\./, `${d.id} ${key}`);
  }
  assert.equal(pageText('sv', of('tyrannosaurus-rex'), 'size'), 'Ungefär 4,5\u00a0m hög och 12\u00a0m lång, som en buss.');
  assert.equal(pageText('en', of('pteranodon'), 'size').includes('from wing tip to wing tip'), true);
  assert.equal(pageText('sv', of('anurognathus'), 'food'), 'Flygande insekter.');
});

test('animals said to weigh the same are drawn with the same number of things', () => {
  const rows = new Map<string, number>();
  for (const d of DINOS) {
    const said = weight('sv', d.weightKg);
    const { count } = heavyRow(d);
    assert.equal(rows.get(said) ?? count, count, `${d.id}: ${said}`);
    rows.set(said, count);
  }
  assert.equal(heavyRow({ weightKg: 3.4 }).count, heavyRow({ weightKg: 3.5 }).count);
});

test('the line on how parent mode opens names the button, where main.ts draws it', () => {
  for (const line of Object.values(UI.holdHow)) assert.match(line, /knappen|the button/);
});
