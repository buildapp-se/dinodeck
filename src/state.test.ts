import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { addPlay, advance, bedtime, deckOrder, enter, givesMore, howItGoes, KEY, loadState, markSeen, MAX_SCENE_ITEMS, parseState, isBackup, minutesLeft, onlyPlayed, practise, resetCollection, restoreInto, sameDay, saveState, timeUp, type SceneItem, type State, toggleFavorite, updateState, wonThisWeek } from './state.ts';

const ids = DINOS.map((d) => d.id);
const noLater = { favorites: [], won: [], seen: [], hatched: [], gold: [], silver: [], wonOn: {} };

test('parseState survives junk and sets unknown ids aside', () => {
  assert.deepEqual(parseState(null, ids, 'sv'), { v: 1, lang: 'sv', favorites: [], won: [], seen: [], scene: { bg: 'jurassic', items: [] }, unlockAll: false, muted: false, cute: false, onboarded: false, hatched: [], eggDay: '', wonOn: {}, timer: 0, sleptOn: '', played: { day: '', ms: 0 }, round: null, rung: 0, practice: {}, asked: [], gold: [], silver: [], games: {}, later: noLater, tips: [] });
  assert.deepEqual(parseState('{nope', ids, 'en'), { v: 1, lang: 'en', favorites: [], won: [], seen: [], scene: { bg: 'jurassic', items: [] }, unlockAll: false, muted: false, cute: false, onboarded: false, hatched: [], eggDay: '', wonOn: {}, timer: 0, sleptOn: '', played: { day: '', ms: 0 }, round: null, rung: 0, practice: {}, asked: [], gold: [], silver: [], games: {}, later: noLater, tips: [] });
  assert.deepEqual(parseState('null', ids, 'sv'), { v: 1, lang: 'sv', favorites: [], won: [], seen: [], scene: { bg: 'jurassic', items: [] }, unlockAll: false, muted: false, cute: false, onboarded: false, hatched: [], eggDay: '', wonOn: {}, timer: 0, sleptOn: '', played: { day: '', ms: 0 }, round: null, rung: 0, practice: {}, asked: [], gold: [], silver: [], games: {}, later: noLater, tips: [] });
  assert.deepEqual(parseState('123', ids, 'sv'), { v: 1, lang: 'sv', favorites: [], won: [], seen: [], scene: { bg: 'jurassic', items: [] }, unlockAll: false, muted: false, cute: false, onboarded: false, hatched: [], eggDay: '', wonOn: {}, timer: 0, sleptOn: '', played: { day: '', ms: 0 }, round: null, rung: 0, practice: {}, asked: [], gold: [], silver: [], games: {}, later: noLater, tips: [] });
  assert.deepEqual(parseState('"junk"', ids, 'sv'), { v: 1, lang: 'sv', favorites: [], won: [], seen: [], scene: { bg: 'jurassic', items: [] }, unlockAll: false, muted: false, cute: false, onboarded: false, hatched: [], eggDay: '', wonOn: {}, timer: 0, sleptOn: '', played: { day: '', ms: 0 }, round: null, rung: 0, practice: {}, asked: [], gold: [], silver: [], games: {}, later: noLater, tips: [] });
  assert.deepEqual(parseState('true', ids, 'sv'), { v: 1, lang: 'sv', favorites: [], won: [], seen: [], scene: { bg: 'jurassic', items: [] }, unlockAll: false, muted: false, cute: false, onboarded: false, hatched: [], eggDay: '', wonOn: {}, timer: 0, sleptOn: '', played: { day: '', ms: 0 }, round: null, rung: 0, practice: {}, asked: [], gold: [], silver: [], games: {}, later: noLater, tips: [] });
  assert.deepEqual(parseState('[]', ids, 'sv').favorites, []);
  const s = parseState(JSON.stringify({ lang: 'en', favorites: ['triceratops', 'dragon', 7, 'triceratops'], won: ['spinosaurus', 'x'], seen: ['spinosaurus', 'dragon', 7, 'spinosaurus'], scene: { bg: 'mars', items: [{ id: 'triceratops', x: 7, y: 'a', size: 0, flip: 1 }, { id: 'dragon' }, 5] }, unlockAll: 'yes', muted: true, hatched: ['triceratops', 'dragon'], eggDay: 'igår' }), ids, 'sv');
  assert.deepEqual(s, {
    v: 1,
    lang: 'en',
    favorites: ['triceratops'],
    won: ['spinosaurus'],
    seen: ['spinosaurus'],
    scene: { bg: 'jurassic', items: [{ id: 'triceratops', x: 1, y: 0.7, size: 0.01, flip: false }] },
    unlockAll: false,
    muted: true,
    cute: false,
    onboarded: false,
    hatched: ['triceratops'],
    eggDay: '',
    wonOn: {},
    timer: 0,
    sleptOn: '',
    played: { day: '', ms: 0 },
    round: null,
    rung: 0,
    practice: {},
    asked: [],
    gold: [],
    silver: [],
    games: {},
    tips: [],
    later: { ...noLater, favorites: ['dragon'], won: ['x'], seen: ['dragon'], hatched: ['dragon'] },
  });
});

test('parseState validates background period and falls back to jurassic', () => {
  assert.equal(parseState(JSON.stringify({ scene: { bg: 'triassic' } }), ids, 'sv').scene.bg, 'triassic');
  assert.equal(parseState(JSON.stringify({ scene: { bg: 'cretaceous' } }), ids, 'sv').scene.bg, 'cretaceous');
  assert.equal(parseState(JSON.stringify({ scene: { bg: 'jurassic' } }), ids, 'sv').scene.bg, 'jurassic');
  assert.equal(parseState(JSON.stringify({ scene: { bg: '' } }), ids, 'sv').scene.bg, 'jurassic');
  assert.equal(parseState(JSON.stringify({ scene: { bg: 'unknown' } }), ids, 'sv').scene.bg, 'jurassic');
});

test('parseState validates scene items: clamping, non-finite values, flipping, and capping', () => {
  const flipped = parseState(JSON.stringify({ scene: { items: [{ id: 'triceratops', flip: true }] } }), ids, 'sv');
  assert.equal(flipped.scene.items[0]?.flip, true);

  const nonFinite = parseState('{"scene":{"items":[{"id":"triceratops","x":1e999,"y":-1e999,"size":1e999}]}}', ids, 'sv');
  assert.equal(nonFinite.scene.items[0]?.x, 0.5);
  assert.equal(nonFinite.scene.items[0]?.y, 0.7);
  assert.equal(nonFinite.scene.items[0]?.size, 0.3);

  const junkItems = parseState(JSON.stringify({ scene: { items: [null, undefined, 42, 'str', true, false, {}, { id: 'triceratops' }] } }), ids, 'sv');
  assert.equal(junkItems.scene.items.length, 1);
  assert.equal(junkItems.scene.items[0]?.id, 'triceratops');

  const many = Array.from({ length: 25 }, () => ({ id: 'triceratops' }));
  const capped = parseState(JSON.stringify({ scene: { items: many } }), ids, 'sv');
  assert.equal(capped.scene.items.length, MAX_SCENE_ITEMS);
});

test('parseState parses valid state fields including onboarded, lang, and eggDay', () => {
  const s = parseState(JSON.stringify({ lang: 'sv', onboarded: true, eggDay: '2026-10-27' }), ids, 'en');
  assert.equal(s.lang, 'sv');
  assert.equal(s.onboarded, true);
  assert.equal(s.eggDay, '2026-10-27');
});

test('parseState validates language choices and falls back when missing or invalid', () => {
  assert.equal(parseState('{}', ids, 'sv').lang, 'sv');
  assert.equal(parseState('{}', ids, 'en').lang, 'en');
  assert.equal(parseState(JSON.stringify({ lang: 'sv' }), ids, 'en').lang, 'sv');
  assert.equal(parseState(JSON.stringify({ lang: 'en' }), ids, 'sv').lang, 'en');
  assert.equal(parseState(JSON.stringify({ lang: 'de' }), ids, 'sv').lang, 'sv');
  assert.equal(parseState(JSON.stringify({ lang: 'de' }), ids, 'en').lang, 'en');
  assert.equal(parseState(JSON.stringify({ lang: 123 }), ids, 'sv').lang, 'sv');
  assert.equal(parseState(JSON.stringify({ lang: null }), ids, 'sv').lang, 'sv');
});

test('parseState strictly validates eggDay format matching full YYYY-MM-DD date string', () => {
  assert.equal(parseState('{}', ids, 'sv').eggDay, '');
  assert.equal(parseState(JSON.stringify({ eggDay: '2026-10-27' }), ids, 'sv').eggDay, '2026-10-27');
  assert.equal(parseState(JSON.stringify({ eggDay: 'prefix2026-10-27' }), ids, 'sv').eggDay, '');
  assert.equal(parseState(JSON.stringify({ eggDay: '2026-10-27suffix' }), ids, 'sv').eggDay, '');
  assert.equal(parseState(JSON.stringify({ eggDay: '2026-10-27T00:00:00' }), ids, 'sv').eggDay, '');
  assert.equal(parseState(JSON.stringify({ eggDay: ['2026-10-27'] }), ids, 'sv').eggDay, '');
  assert.equal(parseState(JSON.stringify({ eggDay: 20261027 }), ids, 'sv').eggDay, '');
  assert.equal(parseState(JSON.stringify({ eggDay: null }), ids, 'sv').eggDay, '');
  assert.equal(parseState(JSON.stringify({ eggDay: '2026/10/27' }), ids, 'sv').eggDay, '');
});

test('KEY is dinodeck and loadState/saveState persist to localStorage', () => {
  assert.equal(KEY, 'dinodeck');

  const store = new Map<string, string>();
  const originalLocalStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, String(v)),
    removeItem: (k: string) => store.delete(k),
    clear: () => store.clear(),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    length: store.size,
  };

  try {
    const s = parseState(null, ids, 'sv');
    saveState(s);
    assert.equal(store.has(KEY), true);
    assert.deepEqual(loadState(ids, 'sv'), s);

    const custom: State = {
      ...s,
      lang: 'en',
      muted: true,
      unlockAll: true,
      won: ['triceratops'],
      favorites: ['triceratops'],
      eggDay: '2026-10-27',
    };
    saveState(custom);
    assert.deepEqual(loadState(ids, 'sv'), custom);
  } finally {
    globalThis.localStorage = originalLocalStorage;
  }
});

test('loadState and saveState handle unavailable localStorage gracefully', () => {
  const originalLocalStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: () => {
      throw new Error('Blocked');
    },
    setItem: () => {
      throw new Error('Blocked');
    },
    removeItem: () => {},
    clear: () => {},
    key: () => null,
    length: 0,
  };

  try {
    const s = loadState(ids, 'sv');
    assert.equal(s.lang, 'sv');
    assert.doesNotThrow(() => saveState(s));
  } finally {
    globalThis.localStorage = originalLocalStorage;
  }
});

test('resetCollection empties the collection and keeps language and sound', () => {
  const s = parseState(JSON.stringify({ lang: 'en', favorites: ['triceratops'], won: ['spinosaurus'], wonOn: { spinosaurus: '2026-11-25' }, seen: ['spinosaurus'], unlockAll: true, muted: true, cute: true, scene: { bg: 'triassic', items: [{ id: 'triceratops', x: 0.5, y: 0.5, size: 0.3, flip: false }] } }), ids, 'sv');
  assert.equal(s.unlockAll, true);
  assert.equal(s.cute, true); // else the comparison below holds even if the style were dropped
  assert.deepEqual(resetCollection(s), parseState(JSON.stringify({ lang: 'en', muted: true, cute: true }), ids, 'sv'));
});

test('markSeen records a won card once, and parseState keeps only known ids in seen', () => {
  assert.deepEqual(markSeen([], 'a'), ['a']);
  assert.deepEqual(markSeen(['a'], 'a'), ['a']);
  assert.deepEqual(markSeen(['a'], 'b'), ['a', 'b']);
  assert.deepEqual(parseState(null, ids, 'sv').seen, []);
  const s = parseState(JSON.stringify({ won: ['spinosaurus'], seen: ['spinosaurus', 'dragon', 7] }), ids, 'sv');
  assert.deepEqual(s.won, ['spinosaurus']);
  assert.deepEqual(s.seen, ['spinosaurus']);
});

test('isBackup takes the app\'s own save file and refuses anything parseState would read as empty', () => {
  const saved = JSON.stringify({ ...parseState(null, ['a', 'b'], 'sv'), won: ['a'], favorites: ['b'] });
  assert.equal(isBackup(saved), true);
  assert.deepEqual(parseState(saved, ['a', 'b'], 'en').won, ['a']); // and it reads back through parseState
  for (const bad of ['', 'not json', saved.slice(0, 40), 'null', '[]', '{}', '{"v":2,"won":[]}', '{"v":1}', '{"v":1,"won":"a"}']) {
    assert.equal(isBackup(bad), false, bad);
  }
});

test('play timer: only 0, 10, 20 or 30 minutes are kept, time is up at the minute, never with the timer off', () => {
  const read = (o: object): State => parseState(JSON.stringify({ v: 1, ...o }), [], 'sv');
  assert.equal(read({}).timer, 0);
  assert.equal(read({ timer: 20, sleptOn: '2026-12-03' }).timer, 20);
  assert.equal(read({ timer: 20, sleptOn: '2026-12-03' }).sleptOn, '2026-12-03');
  for (const bad of [15, -10, '10', null, 1e9]) assert.equal(read({ timer: bad }).timer, 0, String(bad));
  assert.equal(read({ sleptOn: 'tomorrow' }).sleptOn, '');
  assert.equal(timeUp(10 * 60_000 - 1, 10), false);
  assert.equal(timeUp(10 * 60_000, 10), true);
  assert.equal(timeUp(10 * 60_000, 20), false);
  assert.equal(timeUp(1e12, 0), false);
  const kept = resetCollection(read({ timer: 30, sleptOn: '2026-12-03', won: [] }));
  assert.equal(kept.timer, 30); // a reset from the collection must not hand the child unlimited time
  assert.equal(kept.sleptOn, '2026-12-03');
});

test('play time counts within a day and starts over on the next: yesterday must not put today to sleep', () => {
  let p = addPlay({ day: '', ms: 0 }, '2026-12-31', 5000);
  p = addPlay(p, '2026-12-31', 5000);
  assert.deepEqual(p, { day: '2026-12-31', ms: 10_000 });
  assert.deepEqual(addPlay({ day: '2026-12-31', ms: 30 * 60_000 }, '2027-01-01', 5000), { day: '2027-01-01', ms: 5000 });
});

test('toggleFavorite adds then removes', () => {
  assert.deepEqual(toggleFavorite([], 'a'), ['a']);
  assert.deepEqual(toggleFavorite(['a', 'b'], 'a'), ['b']);
});

test('advance rotates and never loses a card', () => {
  assert.deepEqual(advance(['a', 'b', 'c']), ['b', 'c', 'a']);
  assert.deepEqual(advance([]), []);
});

test('deckOrder deals the next three to win between open cards', () => {
  const open = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  assert.deepEqual(deckOrder(open, ['X', 'Y', 'Z', 'W']), ['a', 'b', 'X', 'c', 'd', 'Y', 'e', 'f', 'Z', 'g', 'h']);
  assert.deepEqual(deckOrder(['a'], ['X', 'Y']), ['a', 'X', 'Y']);
  assert.deepEqual(deckOrder(open, []), open);
  assert.equal(deckOrder([...open, ...open.map((x) => x + '2')], ['X']).indexOf('X'), 4);
});

test('catalog is complete in both languages', () => {
  assert.equal(new Set(ids).size, ids.length, 'duplicate id');
  for (const d of DINOS) {
    assert.match(d.id, /^[a-z]+(-[a-z]+)*$/, d.id);
    assert.ok(d.fromMya >= d.toMya, `${d.id}: fromMya must not be younger than toMya`); // equal: one known date
    assert.ok(d.lengthM > 0 && d.weightKg > 0, `${d.id}: size`);
    assert.ok(d.facts.length >= 2, `${d.id}: facts`);
    const texts = [d.pronounce, d.meaning, d.sizeLike, d.found, d.short, d.long, d.sound, ...d.facts];
    for (const t of texts) {
      assert.ok(t.sv.trim() && t.en.trim(), `${d.id}: empty text`);
      assert.ok(!/[—–]/.test(t.sv + t.en), `${d.id}: dash in text`);
    }
  }
});

test('parseState keeps a win date only for a known card and a real day', () => {
  const s = parseState(JSON.stringify({ wonOn: { spinosaurus: '2026-11-25', dragon: '2026-11-25', triceratops: 'igår', x: 7 } }), ids, 'sv');
  assert.deepEqual(s.wonOn, { spinosaurus: '2026-11-25' });
  assert.deepEqual(parseState(JSON.stringify({ wonOn: 'junk' }), ids, 'sv').wonOn, {});
});

test('wonThisWeek lists the past seven days newest first, across a month and a year', () => {
  const wonOn = { a: '2026-11-18', b: '2026-11-19', c: '2026-11-25', d: '2026-11-22', e: '2026-11-26' };
  assert.deepEqual(wonThisWeek(wonOn, '2026-11-25'), ['c', 'd', 'b']);
  assert.deepEqual(wonThisWeek({ a: '2026-12-26', b: '2026-12-25', c: '2027-01-01' }, '2027-01-01'), ['c', 'a']);
  assert.deepEqual(wonThisWeek({}, '2026-11-25'), []);
});

test('an older copy of the app that saves over a newer one keeps the animals it does not know', () => {
  const old = ids.filter((id) => id !== 'jakapil' && id !== 'yi-qi');
  const newer = { won: ['spinosaurus', 'jakapil'], favorites: ['yi-qi'], seen: ['jakapil'], hatched: ['yi-qi'], wonOn: { jakapil: '2026-12-23', spinosaurus: '2026-12-22' } };
  const inOld = parseState(JSON.stringify(newer), old, 'sv');
  assert.deepEqual(inOld.won, ['spinosaurus'], 'the old copy never shows what it cannot draw');
  inOld.won.push('allosaurus');
  // Saved and read by the old copy twice, then by the new one.
  const again = parseState(JSON.stringify(parseState(JSON.stringify(inOld), old, 'sv')), ids, 'sv');
  assert.deepEqual(again.won, ['spinosaurus', 'allosaurus', 'jakapil']);
  assert.deepEqual([again.favorites, again.seen, again.hatched], [['yi-qi'], ['jakapil'], ['yi-qi']]);
  assert.deepEqual(again.wonOn, { jakapil: '2026-12-23', spinosaurus: '2026-12-22' });
  assert.deepEqual(again.later, noLater);
  assert.deepEqual(resetCollection(inOld).later, noLater, 'a reset forgets them too');
});

test('only what looks like an animal id is set aside', () => {
  const junk = ['<img src=x>', '__proto__', 'A b', '', 'x'.repeat(61), 7, null];
  const s = parseState(JSON.stringify({ won: [...junk, 'new-dino'], later: { won: junk, wonOn: 'x' }, wonOn: { 'new-dino': 'igår', '<b>': '2026-12-23' } }), ids, 'sv');
  assert.deepEqual(s.later, { ...noLater, won: ['new-dino'] });
  assert.equal(parseState(JSON.stringify({ won: Array.from({ length: 900 }, (_, i) => `d${i}`) }), ids, 'sv').later.won.length, 500);
});

test('updateState keeps what another tab saved, and the session when nothing can be saved', (ctx) => {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  ctx.after(() => { if (before) Object.defineProperty(globalThis, 'localStorage', before); else delete (globalThis as { localStorage?: unknown }).localStorage; });
  let stored: string | null = null;
  let full = false;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => stored, setItem: (_: string, v: string) => { if (full) throw new Error('quota'); stored = v; } } });
  const ids = ['spinosaurus', 'triceratops', 'stegosaurus'];
  const a = loadState(ids, 'sv');
  const b = parseState(null, ids, 'sv'); // the other tab's copy, from before the win below
  updateState(a, ids, () => { a.won = ['spinosaurus']; a.wonOn = { spinosaurus: '2026-12-26' }; });
  const won = stored;
  stored = JSON.stringify(b); loadState(ids, 'sv'); stored = won; // b last read storage before the win
  updateState(b, ids, () => { b.favorites = toggleFavorite(b.favorites, 'triceratops'); });
  const saved = parseState(stored, ids, 'sv');
  assert.deepEqual([saved.won, saved.wonOn, saved.favorites], [['spinosaurus'], { spinosaurus: '2026-12-26' }, ['triceratops']]);
  full = true;
  updateState(b, ids, () => { b.favorites = toggleFavorite(b.favorites, 'stegosaurus'); });
  updateState(b, ids, () => { b.muted = true; });
  assert.deepEqual(b.favorites, ['triceratops', 'stegosaurus'], 'a failed save does not bring the old state back');
});

test('enter: a full scene sends out the animal placed first, whatever the drawing order, but never one under a finger', () => {
  const at = (id: string): SceneItem => ({ id, x: 0.5, y: 0.5, size: 0.3, flip: false });
  const items: SceneItem[] = [at('old')]; // saved before animals were numbered
  for (let i = 1; i < MAX_SCENE_ITEMS; i++) assert.equal(enter(items, at(`d${i}`)), undefined);
  items.reverse(); // Bigger and Smaller move an animal in the list
  assert.equal(enter(items, at('a'))?.id, 'old');
  const first = items.find((i) => i.id === 'd1')!;
  assert.equal(enter(items, at('b'), new Set([first]))?.id, 'd2');
  assert.equal(enter(items, at('c'))?.id, 'd1');
  assert.equal(items.length, MAX_SCENE_ITEMS);
  const read = parseState(JSON.stringify({ scene: { items: [{ ...at('triceratops'), nr: 7 }, { ...at('triceratops'), nr: 'x' }] } }), ids, 'sv').scene.items;
  assert.deepEqual(read.map((i) => i.nr), [7, undefined], 'the order survives a reload');
});

test('a round is read back with its stars, junk is not, and a reset empties it', () => {
  const read = (round: unknown): State => parseState(JSON.stringify({ round }), ids, 'sv');
  const round = { id: 'spinosaurus', level: 'mid', right: 3, slips: 1 };
  assert.deepEqual(read(round).round, round);
  assert.equal(read({ ...round, slips: undefined }).round?.slips, 2, 'a round begun before the misses were kept is not taken for a good one');
  for (const bad of [null, 3, { ...round, id: 'dragon' }, { ...round, level: 'huge' }, { ...round, right: 0 }, { ...round, right: 5 }, { ...round, right: 2.5 }]) assert.equal(read(bad).round, null, JSON.stringify(bad));
  assert.equal(resetCollection(read(round)).round, null);
});

test('play time used today is saved: a reload goes on counting, a save from before has none, junk is none', () => {
  const read = (d: object): State => parseState(JSON.stringify({ v: 1, ...d }), ids, 'sv');
  const day = '2027-01-02';
  assert.deepEqual(read({ timer: 20 }).played, { day: '', ms: 0 });
  assert.deepEqual(read({ played: { day, ms: 300_000 } }).played, { day, ms: 300_000 });
  for (const junk of [{ day, ms: -5 }, { day, ms: 'x' }]) assert.deepEqual(read({ played: junk }).played, { day, ms: 0 });
  for (const junk of [7, null, { day: 'today', ms: 5 }]) assert.deepEqual(read({ played: junk }).played, { day: '', ms: 0 });
  assert.equal(resetCollection(read({ played: { day, ms: 300_000 } })).played.ms, 300_000);
  assert.equal(minutesLeft({ day, ms: 90_000 }, day, 10), 8.5);
  assert.equal(minutesLeft({ day, ms: 90_000 }, '2027-01-03', 10), 10, 'midnight gives a new day');
  assert.equal(minutesLeft({ day, ms: 3_600_000 }, day, 10), 0);
  const a = read({ timer: 20 });
  assert.equal(onlyPlayed(a, { ...a, played: { day, ms: 5000 } }), true);
  assert.equal(onlyPlayed(a, { ...a, muted: true }), false);
});

test('bedtime: a moon the last minute, a begun round may be finished, but not for ever', () => {
  const m = 60_000;
  assert.equal(bedtime(8.9 * m, 10, true), 'play');
  assert.equal(bedtime(9 * m, 10, false), 'soon');
  assert.equal(bedtime(10 * m, 10, false), 'sleep');
  assert.equal(bedtime(10 * m, 10, true), 'soon');
  assert.equal(bedtime(14.9 * m, 10, true), 'soon');
  assert.equal(bedtime(15 * m, 10, true), 'sleep');
  assert.equal(bedtime(99 * m, 0, false), 'play');
});

test('more play time takes a grown-up, a first time or less of it does not', () => {
  assert.equal(givesMore(0, 0, 20), false);
  assert.equal(givesMore(20, 20, 10), false);
  assert.equal(givesMore(20, 20, 20), false);
  assert.equal(givesMore(20, 20, 30), true);
  assert.equal(givesMore(20, 20, 0), true);
  assert.equal(givesMore(20, 9.5, 10), true, 'the same minutes again, with one begun');
  assert.equal(givesMore(20, 3, 10), true, 'a shorter time than the one chosen, but longer than what is left');
});

test('how the challenges go is kept as the last ten answers, in the save file, out after a reset, and an older save has none', () => {
  let p: State['practice'] = {};
  for (let i = 0; i < 12; i++) p = practise(p, 'sums', i > 1);
  assert.deepEqual(p, { sums: '1111111111' });
  assert.deepEqual(['', '111', '1110', '1010', '0010', undefined].map((a) => howItGoes(a)), [null, null, 'goesWell', 'goesSoSo', 'goesHard', null]);
  const read = (d: object): State => parseState(JSON.stringify({ v: 1, won: [], ...d }), ids, 'sv');
  assert.deepEqual([read({}).practice, read({}).rung], [{}, 0]);
  const s = read({ practice: { ...p, tables: '<b>', magic: '11', when: 7 }, rung: 2 });
  assert.deepEqual([s.practice, s.rung], [p, 2]);
  assert.equal(read({ rung: 9 }).rung, 0);
  assert.deepEqual([resetCollection(s).practice, resetCollection(s).rung], [{}, 0]);
});

test('how far each animal has come in the games survives a reload and a save file, junk does not, an old save has none, and a reset empties it', () => {
  const games = { triceratops: { runs: 3, baths: 1, charms: 2, petals: 1 }, 'of-a-newer-version': { runs: 1, baths: 0, charms: 0, petals: 0 } };
  assert.deepEqual(parseState(JSON.stringify({ tips: ['feed', 'x'] }), ids, 'sv').tips, ['feed']);
  const s = parseState(JSON.stringify({ games }), ids, 'sv');
  assert.deepEqual(s.games, games);
  assert.deepEqual(parseState(JSON.stringify({ games: { triceratops: { runs: -1, baths: 1.5, charms: 'x', petals: 7 }, '<b>': { runs: 1 }, spinosaurus: 4 } }), ids, 'sv').games, { triceratops: { runs: 0, baths: 0, charms: 0, petals: 2 } });
  assert.deepEqual(parseState('{"v":1,"won":["spinosaurus"]}', ids, 'sv').games, {});
  assert.deepEqual(resetCollection(s).games, {});
});

test('a save file never changes what a grown-up has set here: play time and all cards open', () => {
  const read = (d: object): State => parseState(JSON.stringify({ v: 1, won: [], ...d }), ids, 'sv');
  const here = read({ timer: 20, sleptOn: '2027-01-02', played: { day: '2027-01-02', ms: 1_200_000 } });
  const after = restoreInto(here, read({ won: ['spinosaurus'], unlockAll: true, timer: 0, sleptOn: '', played: { day: '', ms: 0 } }));
  assert.deepEqual([after.won, after.timer, after.sleptOn, after.played, after.unlockAll], [['spinosaurus'], 20, '2027-01-02', here.played, false]);
});

test('a clock set back a day gives no new play time, a new day does', () => {
  const p = { day: '2027-01-02', ms: 600_000 };
  assert.deepEqual(addPlay(p, '2027-01-01', 5000), { day: '2027-01-02', ms: 605_000 });
  assert.equal(minutesLeft(p, '2027-01-01', 10), 0);
  assert.deepEqual([sameDay('2027-01-02', '2027-01-02'), sameDay('2027-01-02', '2027-01-03'), sameDay('', '2027-01-02'), sameDay('2027-03-02', '2027-01-02')], [true, false, false, false]);
});

test('the last questions and the golden frames are kept, junk is not, and a reset empties both', () => {
  const s = parseState(JSON.stringify({ won: [], asked: ['measure a b', 7, '<b>', ...Array(60).fill('times 3 4')], gold: ['spinosaurus', 'dragon'], silver: ['spinosaurus', 'dragon'], rung: 5 }), ids, 'sv');
  assert.deepEqual([s.asked.length, s.gold, s.silver, s.later.silver, s.rung], [40, ['spinosaurus'], ['spinosaurus'], ['dragon'], 5]);
  assert.deepEqual([resetCollection(s).asked, resetCollection(s).gold, resetCollection(s).silver], [[], [], []]);
});
