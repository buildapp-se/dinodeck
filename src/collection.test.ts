import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { TRAITS, traitWords } from './traits.ts';
import type { Lang } from './dinos.ts';
import { DIETS, GROUPS, PERIODS, filterDinos, mineFirst, nearest, type Filter } from './collection.ts';

const none: Filter = { q: '', fav: false, period: '', diet: '', group: '' };
const ids = (f: Partial<Filter>, favs: string[] = [], lang: Lang = 'sv'): string[] => filterDinos(DINOS, { ...none, ...f }, favs, lang).map((d) => d.id);

test('no filter shows the whole catalogue in its own order', () => {
  assert.deepEqual(ids({}), DINOS.map((d) => d.id));
});

test('the child\'s own cards come first, the newest won at the front, and none is lost', () => {
  const won = ['oviraptor', 'spinosaurus'];
  const shown = mineFirst(DINOS, won, (d) => !!d.starter || won.includes(d.id)).map((d) => d.id);
  const starters = DINOS.filter((d) => d.starter).map((d) => d.id);
  assert.deepEqual(shown.slice(0, 10), ['spinosaurus', 'oviraptor', ...starters]);
  assert.deepEqual(shown.slice(10), DINOS.map((d) => d.id).filter((id) => !shown.slice(0, 10).includes(id)));
});

test('search matches any part of the name, whatever the case and with spaces around', () => {
  assert.deepEqual(ids({ q: '  REX ' }), ['tyrannosaurus-rex']);
  assert.ok(ids({ q: 'raptor' }).includes('velociraptor') && ids({ q: 'raptor' }).includes('microraptor'));
  assert.deepEqual(ids({ q: 'zzz' }), []);
});

test('favourites, period, diet and group each narrow the list, and together they all must hold', () => {
  assert.deepEqual(ids({ fav: true }, ['stegosaurus', 'gone', 'triceratops']), ['triceratops', 'stegosaurus']);
  assert.deepEqual(ids({ fav: true }), []);
  for (const p of PERIODS) assert.ok(ids({ period: p }).every((id) => DINOS.find((d) => d.id === id)!.period === p));
  assert.deepEqual(ids({ group: 'pterosaur' }).sort(), DINOS.filter((d) => d.group === 'pterosaur').map((d) => d.id).sort());
  const both = ids({ period: 'jurassic', diet: 'herbivore', group: 'dinosaur' });
  assert.ok(both.includes('stegosaurus') && !both.includes('triceratops') && !both.includes('allosaurus'));
  assert.deepEqual(ids({ period: 'jurassic', q: 'stego', fav: true }, ['stegosaurus']), ['stegosaurus']);
  assert.deepEqual(ids({ period: 'cretaceous', q: 'stego' }), []);
});

test('every filter button finds at least one animal, and each kind of button covers the catalogue once', () => {
  for (const [key, values] of [['period', PERIODS], ['diet', DIETS], ['group', GROUPS]] as const) {
    const counts = values.map((v) => ids({ [key]: v }).length);
    assert.ok(counts.every((n) => n > 0), `${key}: ${counts.join(', ')}`);
    assert.equal(counts.reduce((a, b) => a + b, 0), DINOS.length, key);
  }
});

test('search finds an animal by its short name, with or without the dot, space or dash', () => {
  for (const q of ['T. rex', 't rex', 'trex', 'T-rex', 'tyranno saurus']) assert.deepEqual(ids({ q }), ['tyrannosaurus-rex'], q);
  assert.deepEqual(ids({ q: '.' }), DINOS.map((d) => d.id));
});

test('search also takes the words for a kind of animal, its food and its time, in the chosen language only', () => {
  const where = (f: (d: (typeof DINOS)[number]) => boolean): string[] => DINOS.filter(f).map((d) => d.id);
  const flyers = where((d) => d.group === 'pterosaur');
  for (const q of ['flygödla', 'Flygödlor', 'flyg']) assert.deepEqual(ids({ q }), flyers, q);
  assert.deepEqual(ids({ q: 'flying reptile' }, [], 'en'), flyers);
  assert.deepEqual(ids({ q: 'flygödla' }, [], 'en'), []);
  assert.deepEqual(ids({ q: 'köttätare' }), where((d) => d.diet === 'carnivore'));
  assert.deepEqual(ids({ q: 'meat-eater' }, [], 'en'), where((d) => d.diet === 'carnivore'));
  assert.deepEqual(ids({ q: 'trias' }), where((d) => d.period === 'triassic'));
  assert.deepEqual(ids({ q: 'dinosaurie' }), where((d) => d.group === 'dinosaur'), 'a flying reptile is not one');
  assert.deepEqual(ids({ q: 'flygödla krita' }), where((d) => d.group === 'pterosaur' && d.period === 'cretaceous'));
  // Two letters are still a name being typed.
  assert.ok(ids({ q: 'kr' }).length < 5);
});

test('the words a child uses for what animals do and how big they are find the group first', () => {
  const where = (f: (d: (typeof DINOS)[number]) => boolean): string[] => DINOS.filter(f).map((d) => d.id);
  for (const q of ['flyga', 'flyger', 'flyg']) assert.deepEqual(ids({ q }), where((d) => d.group === 'pterosaur'), q);
  for (const q of ['simma', 'simmar']) assert.deepEqual(ids({ q }), where((d) => d.group === 'marine' || d.id === 'hesperornis'), q);
  assert.deepEqual(ids({ q: 'fly' }, [], 'en'), where((d) => d.group === 'pterosaur'));
  assert.deepEqual(ids({ q: 'swimming' }, [], 'en'), where((d) => d.group === 'marine' || d.id === 'hesperornis'));
  for (const q of ['störst', 'stor', 'Storst']) assert.equal(ids({ q })[0], 'argentinosaurus', q);
  assert.equal(ids({ q: 'biggest' }, [], 'en')[0], 'argentinosaurus');
  assert.equal(ids({ q: 'minst' })[0], 'anurognathus');
  assert.equal(ids({ q: 'stor' }).length, 12);
  assert.equal(ids({ q: 'störst', group: 'marine' })[0], 'shonisaurus');
  assert.equal(ids({ q: 'stor köttätare' })[0], ids({ q: 'störst', diet: 'carnivore' })[0]);
});

test('search forgives a wrong, missing or extra letter in a name, the nearest name first', () => {
  for (const [q, id] of [['stegosarus', 'stegosaurus'], ['trisseratops', 'triceratops'], ['veloceraptor', 'velociraptor'], ['tyranosaurus', 'tyrannosaurus-rex'], ['pteradon', 'pteranodon'], ['ankylo saurus', 'ankylosaurus']] as const) assert.equal(ids({ q })[0], id, q);
  assert.deepEqual(ids({ q: 'stegosaurus' })[0], 'stegosaurus');
  assert.deepEqual(ids({ q: 'xyzxyz' }), []);
});

test('search knows what an animal had or did, set by hand, and not what its card only mentions', () => {
  const has = (q: string, want: string[], lang: Lang = 'sv'): void => want.forEach((id) => assert.ok(ids({ q }, [], lang).includes(id), `${q}: ${id}`));
  has('fisk', ['mosasaurus', 'microraptor', 'deinocheirus', 'baryonyx']);
  has('långhals', ['diplodocus', 'brachiosaurus', 'argentinosaurus']);
  has('langhals', ['diplodocus']);
  has('horn', ['triceratops', 'carnotaurus', 'styracosaurus']);
  has('fjäder', ['velociraptor', 'microraptor']);
  has('pansar', ['ankylosaurus', 'borealopelta']);
  has('fjädrar', ['oviraptor']);
  for (const [q, lang] of [['långhals', 'sv'], ['lång hals', 'sv'], ['longneck', 'en']] as const) assert.ok(!ids({ q }, [], lang).some((id) => ['giganotosaurus', 'carnotaurus'].includes(id)), q);
  for (const [q, lang] of [['fjädrar', 'sv'], ['feathers', 'en']] as const) assert.ok(!ids({ q }, [], lang).includes('quetzalcoatlus'), q);
  for (const [wrong, q] of [['fjädar', 'fjädrar'], ['pannsar', 'pansar'], ['långhalls', 'långhals']] as const) assert.deepEqual(ids({ q: wrong }), ids({ q }), wrong);
  assert.deepEqual(ids({ q: 'tre horn' }), ['triceratops']);
  for (const row of TRAITS) for (const id of row) assert.ok(DINOS.some((d) => d.id === id) && traitWords('sv', id).length && traitWords('en', id).length, id);
  has('segel', ['spinosaurus', 'ouranosaurus']);
  has('feather', ['velociraptor'], 'en');
  has('long neck', ['diplodocus'], 'en');
  assert.ok(!ids({ q: 'rex' }).includes('triceratops'), 'a card that mentions T. rex is not T. rex');
  assert.ok(!ids({ q: 'horn' }).includes('diplodocus'));
  assert.ok(ids({ q: 'ägg' }).includes('maiasaura') && !ids({ q: 'ägg' }).includes('allosaurus'));
  assert.deepEqual(ids({ q: 'horn', period: 'jurassic' }).filter((id) => DINOS.find((d) => d.id === id)!.period !== 'jurassic'), []);
});

/** What a child or a parent types, and an animal that must come first or how many are found. */
const ASKED: [Lang, string, string | number][] = [
  ['sv', 'pterodaktyl', 'pteranodon'], ['sv', 'pterodactyl', 'pteranodon'], ['sv', 'brontosaurus', 'apatosaurus'], ['sv', 'kina', 'velociraptor'],
  ['sv', 'äter kött', 'tyrannosaurus-rex'], ['sv', 'som åt växter', 'triceratops'], ['sv', 'teresinosaurus', 'therizinosaurus'], ['sv', 'tyranosorus', 'tyrannosaurus-rex'],
  ['sv', 'tirex', 'tyrannosaurus-rex'], ['sv', 'velosiraptor', 'velociraptor'], ['sv', 'diplodokus', 'diplodocus'], ['sv', 'steggosaurus', 'stegosaurus'],
  ['sv', 'triseratops', 'triceratops'], ['sv', 'arkeopterix', 'archaeopteryx'], ['sv', 'parasarolofus', 'parasaurolophus'], ['sv', 'dinosaurier i Kina', 'velociraptor'],
  ['sv', 'rövare', 3], ['sv', 'rovare', 3], ['sv', 'kung', 'tyrannosaurus-rex'], ['sv', 'rövare kina', 'velociraptor'], ['en', 'thief', 4], ['en', 'king', 'tyrannosaurus-rex'],
  ['sv', 'flygödla från USA', 'pteranodon'], ['sv', 'argentina', 'giganotosaurus'], ['sv', 'sydamerika', 'giganotosaurus'], ['sv', 'afrika', 'spinosaurus'],
  ['sv', 'långhals', 10], ['sv', 'lång hals', 10], ['sv', 'långhalls', 10], ['sv', 'störst i kina', 'shunosaurus'], ['sv', 'hund', 0], ['sv', 'xyzxyz', 0],
  ['en', 'pterodactyl', 'pteranodon'], ['en', 'brontosaurus', 'apatosaurus'], ['en', 'china', 'velociraptor'], ['en', 'eats meat', 'tyrannosaurus-rex'],
  ['en', 'dinosaurs from China', 'velociraptor'], ['en', 'teresinosaurus', 'therizinosaurus'], ['en', 'tyranosorus', 'tyrannosaurus-rex'], ['en', 'trex', 'tyrannosaurus-rex'],
  ['en', 'long neck', 10], ['en', 'horns from canada', 'triceratops'], ['en', 'lived in germany', 'compsognathus'], ['en', 'africa', 'spinosaurus'],
  ['en', 'ankylosorus', 'ankylosaurus'], ['en', 'plant eater', 'triceratops'], ['en', 'dog', 0],
];
test('ordinary words find the animals meant: other names, as it sounds, countries, several words', () => {
  for (const [lang, q, want] of ASKED) {
    const found = ids({ q }, [], lang);
    if (typeof want === 'number') assert.equal(found.length, want, `${lang} ${q}: ${found}`);
    else assert.equal(found[0], want, `${lang} ${q}: ${found.slice(0, 4)}`);
  }
  const china = DINOS.filter((d) => d.found.sv.includes('Kina')).map((d) => d.id);
  assert.deepEqual(ids({ q: 'kina' }).sort(), china.sort());
});

test('a search that finds nothing has the nearest animals to offer, and none for what is like nothing', () => {
  const near = (q: string, lang: Lang = 'sv'): string[] => nearest(DINOS, q, lang).map((d) => d.id);
  assert.equal(near('stegosaurus krita')[0], 'stegosaurus');
  assert.equal(near('brontosor')[0], 'apatosaurus');
  assert.equal(near('velosirapen')[0], 'velociraptor');
  for (const q of ['xyzxyz', 'hund', '.', '', 'zzzz', 'Sverige', 'Norge', 'giraff', 'kattunge', 'elefant', 'mamut', 'megalodon']) assert.deepEqual(near(q), [], q);
});
