import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { DIG_COLS, DIG_ROWS, LEVELS, RUNGS, LOOKALIKES, PLAN, WINS_NEEDED, again, digAt, drawQuestion, dugOut, freshQuestion, nextRung, shuffle, swapQuestion, type Kind, type Level, type Option, type Question, type Rand, type Rung } from './challenge.ts';
import type { Dino } from './dinos.ts';
import { dietName, periodName } from './text.ts';
import { claim } from './know.ts';
import { existsSync } from 'node:fs';

// Small seeded generator so a failure can be replayed.
function seeded(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const key = (o: Option): string => ('dino' in o ? o.dino : o.text.sv);
const byId = new Map(DINOS.map((d) => [d.id, d]));
const get = (id: string): Dino => byId.get(id)!;
const ids = (dinos: readonly Dino[]): string[] => dinos.map((d) => d.id);
/** The child's collections: the cards open from the start, a good many won, every card. */
const COLLECTIONS = [8, 30, 70].map((n) => DINOS.slice(0, n));

/** Every question of many rounds, as the game draws them: step by step, never the same kind twice in a row, none of those remembered again. */
function play(level: Level, open: readonly Dino[], rounds: number, later = true, withImage = ids(open), rung: Rung = 0): { q: Question; step: number; where: string }[] {
  const out: { q: Question; step: number; where: string }[] = [];
  const asked: string[] = [];
  let used: Kind[] = [];
  for (let seed = 1; seed <= rounds; seed++) for (let step = 0; step < WINS_NEEDED; step++) {
    if (!step) used = used.slice(-1); // the next round starts with another kind than the one before ended with
    const rand = seeded(seed * 10 + step);
    const q = freshQuestion(asked, () => drawQuestion(level, rand, open, withImage, step, later, used, undefined, rung));
    used.push(q.kind);
    out.push({ q, step, where: `${level}, ${open.length} cards, seed ${seed}, step ${step}, ${q.kind}: ${q.prompt.sv}` });
  }
  return out;
}

/** Which options are true answers, worked out from the catalogue and the words on the screen, not from `answer`. */
function trueOptions(q: Question): number[] {
  const named = DINOS.filter((d) => q.prompt.sv.includes(d.name)).sort((a, b) => q.prompt.sv.indexOf(a.name) - q.prompt.sv.indexOf(b.name));
  const [a, b] = named as [Dino, Dino];
  const show = q.show ?? { sum: '' };
  const pick = (is: (o: Option) => boolean): number[] => q.options.flatMap((o, i) => (is(o) ? [i] : []));
  const number = (n: number): number[] => pick((o) => 'text' in o && Number(o.text.sv.replace('\u00a0m', '')) === n);
  const animal = (is: (d: Dino) => boolean): number[] => pick((o) => 'dino' in o && is(get(o.dino)));
  const most = (of: (d: Dino) => number): number[] => { const top = Math.max(...q.options.map((o) => of(get(key(o))))); return animal((d) => of(d) === top); };
  switch (q.kind) {
    case 'count': return number('n' in show ? show.n : NaN);
    case 'add': return number('add' in show ? show.add[0] + show.add[1] : NaN);
    case 'math': case 'times': {
      const [, x, op, y] = /^(\d+) ([+−×]) (\d+) = \?$/.exec(q.prompt.sv)!;
      return number(op === '+' ? Number(x) + Number(y) : op === '−' ? Number(x) - Number(y) : Number(x) * Number(y));
    }
    case 'silhouette': return animal((d) => 'silhouette' in show && show.silhouette === d.id);
    case 'dig': return animal((d) => 'dig' in show && show.dig === d.id);
    case 'baby': return animal((d) => 'baby' in show && show.baby === d.id);
    case 'eats': return animal((d) => 'food' in show && (show.food === 'meat' ? d.diet !== 'herbivore' : d.diet === 'herbivore' || d.diet === 'omnivore'));
    case 'size': return most((d) => d.lengthM);
    case 'first': return most((d) => d.fromMya);
    case 'odd': return animal((d) => d.group !== 'dinosaur');
    case 'diet': return pick((o) => key(o) === dietName('sv', a.diet) || (a.diet === 'piscivore' && key(o) === dietName('sv', 'carnivore')));
    case 'period': return pick((o) => key(o) === periodName('sv', a.period));
    case 'meaning': return pick((o) => key(o) === a.meaning.sv);
    case 'meet': {
      const together = Math.min(a.fromMya, b.fromMya) > Math.max(a.toMya, b.toMya);
      if (together) assert.equal(a.group === 'marine', b.group === 'marine', `${a.name} and ${b.name}: one in the sea, one on land`);
      const older = a.fromMya > b.fromMya ? a : b;
      return pick((o) => key(o) === (together ? 'Ja, de levde samtidigt' : `Nej, ${older.name} levde tidigare`));
    }
    case 'measure': {
      const row = /rad med (\d+)\?$/.exec(q.prompt.sv);
      return number(row ? Number(row[1]) * a.lengthM : q.prompt.sv.includes('Hur mycket längre') ? a.lengthM - b.lengthM : a.lengthM / b.lengthM);
    }
    case 'line': case 'sort': {
      // The order asked for, from the catalogue: the first one is the answer.
      const of = (id: string): number => (q.kind === 'line' ? -get(id).fromMya : get(id).lengthM);
      assert.deepEqual(q.inOrder, q.options.map(key).sort((x, y) => of(x) - of(y)));
      return pick((o) => key(o) === q.inOrder![0]);
    }
    case 'missing': {
      const [, c, each] = /^(\d+) ägg ligger i bon, (\d+) i varje/.exec(q.prompt.sv)!.map(Number) as [number, number, number];
      return number(c / each);
    }
    case 'steps': {
      const rows = /^En rad med (\d+) .* en rad med (\d+) /.exec(q.prompt.sv)?.map(Number);
      if (rows) return number(Math.abs(rows[1]! * a.lengthM - rows[2]! * b.lengthM));
      const eggs = /^(\d+) bon med (\d+) ägg i varje\. (\d+) ägg/.exec(q.prompt.sv)?.map(Number);
      return number(eggs ? eggs[1]! * eggs[2]! - eggs[3]! : Number(/^\d+/.exec(q.prompt.sv)![0]) * a.lengthM + b.lengthM);
    }
    case 'find': return pick((o) => 'fact' in show && key(o) === get(show.fact[0]).facts[show.fact[1]]!.sv);
    case 'know': {
      if (q.key.startsWith('trace')) return animal((d) => d.colour === 'known');
      const known = ['Var den har hittats', 'Ungefär när den levde', claim(a, 0).text.sv, ...(a.colour === 'known' ? ['Vilken färg den hade'] : [])];
      return pick((o) => known.includes(key(o)) === q.prompt.sv.includes('En sak vet forskare'));
    }
  }
}

test('every question, on every level and with every size of collection, has exactly one right answer and is about the child\'s own cards', () => {
  for (const level of LEVELS) for (const open of COLLECTIONS) for (const later of [false, true]) {
    const mine = new Set(ids(open));
    for (const rung of level === 'big' ? RUNGS : [0] as const) for (const { q, where } of play(level, open, 250, later, ids(open), rung)) {
      const n = q.options.length;
      assert.ok(n === 3 || (rung && n === 4), where);
      assert.equal(!!q.typed, rung > 1 && ['times', 'measure', 'missing', 'steps'].includes(q.kind), where);
      assert.equal(new Set(q.options.map(key)).size, n, `${where}: the same answer twice`);
      assert.equal(new Set(q.options.map((o) => ('dino' in o ? o.dino : o.text.en))).size, n, `${where}: the same answer twice in English`);
      assert.deepEqual(trueOptions(q), [q.answer], `${where} ${q.options.map(key).join(' | ')}`);
      // No locked animal anywhere: not asked about, not shown, not named in a clue or an explanation.
      const said = JSON.stringify(q);
      for (const d of DINOS) if (!mine.has(d.id)) assert.ok(!said.includes(`"${d.id}"`) && !said.includes(d.name), `${where}: ${d.name} is locked`);
      q.options.forEach((o, i) => assert.ok(o.clue || i === q.answer, `${where}: no clue for a wrong answer`));
      for (const s of [q.prompt, ...(q.kind === 'find' ? [] : [q.why]), ...q.options.flatMap((o) => [o.clue ?? q.prompt, o.badge ?? q.prompt]), q.second ?? q.prompt]) for (const lang of ['sv', 'en'] as const) {
        assert.ok(s[lang].trim() && !/[—–]|undefined|NaN|null/.test(s[lang]), `${where}: "${s[lang]}"`);
        if (lang === 'sv') assert.ok(!/\d\.\d/.test(s.sv), `${where}: decimal point in "${s.sv}"`);
      }
    }
  }
});

test('from rung 3 every round has new kinds of task in it, later more of them, with four in order where there are four', () => {
  const NEW: readonly Kind[] = ['line', 'sort', 'missing', 'steps', 'find'];
  for (const open of COLLECTIONS) {
    const share = (rung: Rung): number => { const all = play('big', open, 200, true, ids(open), rung); return all.filter(({ q }) => NEW.includes(q.kind)).length / all.length; };
    const [two, three, four, five] = [share(2), share(3), share(4), share(5)] as [number, number, number, number];
    assert.ok(!two && three >= 0.3 && four > three && five > four, `${open.length}: ${[two, three, four, five]}`);
  }
  const all = play('big', COLLECTIONS[1]!, 200, true, ids(COLLECTIONS[1]!), 4).filter(({ q }) => q.inOrder);
  for (const { q, where } of all) {
    assert.equal(q.inOrder!.length, 4, where);
    q.inOrder!.map(get).forEach((d, i, row) => {
      const next = row[i + 1];
      if (next) assert.ok(q.kind === 'line' ? d.toMya - next.fromMya >= 5 : next.lengthM >= 1.25 * d.lengthM, where);
    });
  }
});

test('with the first eight cards the same answer seldom comes back, and the same animals are not measured twice in a round', () => {
  const all = play('big', COLLECTIONS[0]!, 200);
  const gaps: number[] = [];
  all.forEach(({ q, where }, i) => {
    const before = all.slice(i - (i % WINS_NEEDED), i).map((x) => x.q.key);
    assert.ok(!before.includes(q.key), where);
    const last = all.slice(0, i).map((x) => x.q.key).lastIndexOf(q.key);
    if (last >= 0) gaps.push(i - last);
  });
  assert.ok(Math.min(...gaps) > 2 * WINS_NEEDED, `after ${Math.min(...gaps)}`);
});

test('never the same kind twice in a row, and no question again within the last ten', () => {
  for (const level of LEVELS) for (const open of COLLECTIONS) {
    const all = play(level, open, 60);
    all.forEach(({ q, where }, i) => {
      if (i) assert.notEqual(q.kind, all[i - 1]!.q.kind, where);
      // Three numbers up to three are soon used up: then the oldest comes back.
      if (q.kind !== 'count' && q.kind !== 'add') assert.ok(!all.slice(Math.max(0, i - 10), i).some((x) => x.q.key === q.key), `${where}: again`);
    });
  }
});

test('the share of each kind: 8 to 10 is about knowing and reasoning, half of the multiplication is about animals, dark shapes are few', () => {
  for (const open of COLLECTIONS) for (const level of LEVELS) {
    const all = play(level, open, 1500);
    const share = (...kinds: Kind[]): number => all.filter(({ q }) => kinds.includes(q.kind)).length / all.length;
    if (process.env.SHARES) console.log(level, open.length, [...new Set(PLAN[level].flat())].map((k) => [k, share(k)] as const).sort((a, b) => b[1] - a[1]).map(([k, s]) => `${k} ${Math.round(100 * s)}`).join(', '));
    // No two of the first eight cards have shapes that are hard to tell apart.
    for (const kind of new Set(PLAN[level].flat())) if (!(level === 'big' && open.length === 8 && kind === 'silhouette')) assert.ok(share(kind) > (kind === 'size' && open.length === 8 ? 0.01 : 0.02), // few of the eight are clearly longest
       `${level} ${open.length}: ${kind} is almost never asked`);
    if (level !== 'big') continue;
    assert.ok(share('silhouette') < 0.1, `dark shapes ${share('silhouette')}`);
    assert.ok(share('measure') >= 0.9 * share('times'), `measures ${share('measure')}, bare ${share('times')}`);
    assert.ok(share('know', 'first', 'meet') > 0.25, `reasoning ${share('know', 'first', 'meet')}`);
  }
});

test('a round goes from easy to hard: numbers start small, and larger ones wait until a few cards are won', () => {
  const total = (q: Question): number => Number(key(q.options[q.answer]!));
  for (const { q, step, where } of play('small', COLLECTIONS[1]!, 800, false)) if (q.kind === 'count' || q.kind === 'add') {
    assert.ok(total(q) >= 1 && total(q) <= 3, `${where}: ${step}`);
  }
  const counted = new Set<number>();
  for (const { q, step, where } of play('small', COLLECTIONS[1]!, 800, true)) if (q.kind === 'count' || q.kind === 'add') {
    if (step < 2) assert.ok(total(q) <= 3, where);
    assert.ok(total(q) <= 5, where);
    assert.ok(q.options.every((o) => Number(key(o)) > 0), `${where}: 0 as an answer`);
    counted.add(total(q));
  }
  assert.deepEqual([...counted].sort(), [1, 2, 3, 4, 5]);
  for (const later of [false, true]) {
    let high = 0;
    for (const { q, step, where } of play('mid', COLLECTIONS[1]!, 800, later)) if (q.kind === 'math') {
      const [a, b] = q.prompt.sv.match(/\d+/g)!.map(Number) as [number, number];
      const top = Math.max(a, b, total(q));
      if (top > 10) high++;
      assert.ok(top <= (later && step > 2 ? 20 : 10), `${where}: ${top}`);
      assert.ok(total(q) > 0 && q.options.every((o) => Number(key(o)) > 0), `${where}: nothing left`);
    }
    assert.equal(high > 0, later);
  }
  for (const { q, step, where } of play('big', COLLECTIONS[1]!, 800)) if (q.kind === 'times') {
    const [a, b] = q.prompt.sv.match(/\d+/g)!.map(Number) as [number, number];
    assert.ok(a * b >= 12 && a < 10 && b < 10 && (step > 1 || a <= 5), where);
  }
});

test('"do we know or do we guess" is asked seldom, and never answered by the same things: place and time are never the answer, the colour is now known and now a guess', () => {
  for (const open of COLLECTIONS) for (const rung of RUNGS) {
    const all = play('big', open, 200, true, ids(open), rung);
    const asked = all.filter(({ q }) => q.kind === 'know');
    assert.ok(asked.length > 200 * 0.1 && asked.length <= 200 * 0.4, `${open.length} cards, rung ${rung}: ${asked.length} in 200 rounds`);
    for (const { q, where } of asked) assert.ok(!['Var den har hittats', 'Ungefär när den levde', 'Hur den lät'].includes(key(q.options[q.answer]!)), where);
    // Two of the answers at least have to be told apart by what the card says.
    for (const { q, where } of asked) if (q.show && 'animal' in q.show) for (const i of [0, 1] as const) if (get(q.show.animal).colour !== 'known') assert.ok(q.options.some((o) => key(o) === claim(get((q.show as { animal: string }).animal), i).text.sv), where);
  }
});

test('the top rung has tables up to 12 and two rows to compare, no rung below it has', () => {
  const at = (rung: Rung): Question[] => COLLECTIONS.flatMap((open) => play('big', open, 100, true, ids(open), rung)).map((x) => x.q);
  const big = (q: Question): boolean => q.kind === 'missing' && Number(key(q.options[q.answer]!)) > 9;
  const rows = (q: Question): boolean => q.prompt.sv.startsWith('En rad med');
  assert.ok(at(5).some(big) && at(5).some(rows));
  assert.ok(!at(4).some((q) => big(q) || rows(q)));
});

test('time and size questions keep a clear margin, and "they may have met" needs the same country', () => {
  let met = 0;
  for (const level of ['mid', 'big'] as const) for (const open of COLLECTIONS) for (const { q, where } of play(level, open, 600)) {
    const right = q.options[q.answer]!;
    const others = q.options.filter((o) => o !== right);
    if (q.kind === 'size') for (const o of others) {
      assert.ok(get(key(right)).lengthM >= (level === 'big' ? 1.25 : 1.5) * get(key(o)).lengthM, where);
      if (level === 'big') assert.ok(get(key(right)).lengthM <= 2 * get(key(o)).lengthM, `${where}: seen at a glance`);
      assert.ok(!get(key(o)).wingspan && !get(key(right)).wingspan, `${where}: a wingspan is no length`);
    }
    if (q.kind === 'first') for (const o of others) assert.ok(get(key(right)).toMya - get(key(o)).fromMya >= 5, where);
    if (q.kind === 'meet' && q.show && 'pair' in q.show) {
      const [a, b] = q.show.pair.map(get) as [Dino, Dino];
      if (q.answer === q.options.findIndex((o) => key(o).startsWith('Ja'))) {
        met++;
        for (const lang of ['sv', 'en'] as const) {
          const place = q.why[lang].match(/(?:hittats i|found in) (?:the )?(.+)\.$/)![1]!;
          assert.ok(a.found[lang].includes(place) && b.found[lang].includes(place), `${where}: ${place}`);
        }
        const at = Number(q.why.en.match(/lived ([\d.]+)/)![1]);
        for (const d of [a, b]) assert.ok(at <= d.fromMya && at >= d.toMya, `${where}: ${at}`);
      } else assert.ok(Math.max(a.toMya - b.fromMya, b.toMya - a.fromMya) >= 5, where);
    }
    if (q.kind === 'odd') assert.ok(others.every((o) => !['spinosaurus', 'yi-qi', 'microraptor'].includes(key(o))), `${where}: a dinosaur that swam or flew is a trick`);
  }
  assert.ok(met > 50);
});

test('before the pictures have loaded there is still a question for every step, and none that needs them', () => {
  for (const level of LEVELS) for (const { q, where } of play(level, COLLECTIONS[0]!, 100, false, ['triceratops', 'stegosaurus'])) {
    assert.ok(q.options.every((o) => 'text' in o), where);
    assert.deepEqual(trueOptions(q), [q.answer], where);
  }
});

for (const alike of LOOKALIKES) test(`look-alikes are not mixed for the young, and are for 8 to 10: ${alike.join(', ')}`, () => {
  for (const id of alike) assert.ok(byId.has(id), `no such animal: ${id}`);
  // The group plus just enough others to fill two wrong options.
  const open = DINOS.filter((d) => alike.includes(d.id) || ['stegosaurus', 'triceratops'].includes(d.id));
  const shown = (level: Level, step: number): number[] => {
    const out: number[] = [];
    for (let seed = 1; seed <= 600; seed++) {
      const q = drawQuestion(level, seeded(seed), open, ids(open), step, false);
      if (q.kind === 'silhouette' && alike.includes(key(q.options[q.answer]!))) out.push(q.options.filter((o) => alike.includes(key(o))).length);
    }
    return out;
  };
  const young = shown('small', 0);
  assert.ok(young.length > 0 && young.every((n) => n === 1), String(new Set(young)));
  assert.ok(shown('big', 3).every((n) => n === Math.min(3, alike.length)));
});

test('a question that comes back is the same one with the right answer still right, in every order', () => {
  const q = drawQuestion('small', seeded(4), COLLECTIONS[0]!, ids(COLLECTIONS[0]!), 0, false);
  const places = new Set<number>();
  for (let seed = 1; seed <= 40; seed++) {
    const back = again(seeded(seed), q);
    assert.deepEqual(back.options[back.answer], q.options[q.answer]);
    assert.deepEqual(back.options.map(key).sort(), q.options.map(key).sort());
    assert.equal(back.key, q.key);
    places.add(back.answer);
  }
  assert.deepEqual([...places].sort(), [0, 1, 2]);
});

test('the same animal dug out and as a shape, and a sum either way round, count as the same question', () => {
  const all = play('small', COLLECTIONS[0]!, 400).map((x) => x.q);
  const id = key(all.find((q) => q.kind === 'dig')!.options[all.find((q) => q.kind === 'dig')!.answer]!);
  assert.deepEqual([...new Set(all.filter((q) => (q.kind === 'dig' || q.kind === 'silhouette') && key(q.options[q.answer]!) === id).map((q) => q.key))], [`who ${id}`]);
  const sums = new Set(all.flatMap((q) => (q.show && 'add' in q.show && Math.max(...q.show.add) === 2 && Math.min(...q.show.add) === 1 ? [q.key] : [])));
  assert.equal(sums.size, 1);
});

test('shuffle produces all permutations and does not mutate input', () => {
  const xs = ['a', 'b', 'c'];
  const perms = new Set<string>();
  for (let seed = 1; seed <= 50; seed++) {
    const copy = [...xs];
    const out = shuffle(seeded(seed), copy);
    assert.deepEqual(copy, xs, 'input must not be mutated');
    assert.deepEqual([...out].sort(), [...xs].sort(), 'elements must be preserved');
    perms.add(out.join(''));
  }
  assert.equal(perms.size, 6, 'all 6 permutations of 3 elements must be possible');
});

test('when every question has been asked, the oldest comes back, never the one just answered', () => {
  const asked: string[] = [];
  const rand = seeded(3);
  const qs = [1, 2, 3].map((n) => ({ kind: 'count' as const, key: `count ${n}`, prompt: { sv: '', en: '' }, show: { n, id: 'tyrannosaurus-rex' }, options: [], answer: 0, why: { sv: '', en: '' }, proof: { counted: [n], id: 'tyrannosaurus-rex' } }));
  const keys = Array.from({ length: 30 }, () => freshQuestion(asked, () => qs[Math.floor(rand() * 3)]!).key);
  keys.forEach((k, i) => i && assert.notEqual(k, keys[i - 1]));
});

test('counting and sums show dinosaurs of the child\'s own, and not the same one every time', () => {
  for (const [level, kinds] of [['small', ['count', 'add']], ['mid', ['math']]] as const) for (const open of COLLECTIONS) {
    const seen = new Set<string>();
    for (const { q, where } of play(level, open, 300)) if ((kinds as readonly Kind[]).includes(q.kind)) {
      const used = q.show && 'id' in q.show ? [q.show.id] : q.show && 'herd' in q.show ? q.show.herd!.ids : [];
      assert.ok(used.length, where);
      assert.equal(new Set(used).size, used.length, where);
      for (const id of used) { assert.equal(get(id).group, 'dinosaur', where); assert.ok(open.includes(get(id)), where); seen.add(id); }
    }
    assert.ok(seen.size >= 5, `${level} ${open.length}: ${[...seen].join()}`);
  }
});

test('the questions are fair: no dinosaur asked for among other animals, no insect eater as a meat eater, no sound of a crest, no giant sums early', () => {
  for (const level of LEVELS) for (const { q, step, where } of play(level, COLLECTIONS[2]!, 1200)) {
    if (q.say === 'who' || q.say === 'who-animal') {
      const all = q.options.every((o) => get(key(o)).group === 'dinosaur');
      assert.equal(q.prompt.sv, all ? 'Vilken dinosaurie är det?' : 'Vilket djur är det?', where);
      assert.equal(q.say, all ? 'who' : 'who-animal', where);
    }
    const about = DINOS.find((d) => q.prompt.sv.includes(d.name))?.id ?? '';
    if (q.kind === 'diet') {
      assert.ok(!['anurognathus', 'mononykus', 'pterodaustro', 'cartorhynchus', 'compsognathus'].includes(about), where);
      assert.ok(q.options.every((o) => !o.clue || !DINOS.some((d) => d.name !== get(about).name && o.clue!.sv.includes(d.name))), `${where}: a clue that needs another card`);
    }
    if (q.kind === 'eats') for (const o of q.options) assert.ok(!['anurognathus', 'mononykus', 'pterodaustro', 'cartorhynchus'].includes(key(o)), where);
    if (q.kind === 'know') assert.ok(!['parasaurolophus', 'corythosaurus'].includes(about), where);
    const row = /rad med (\d+)\?$/.exec(q.prompt.sv);
    if (row && step < 2) assert.ok(Number(row[1]) * get(about).lengthM <= 40, where);
    if (q.kind === 'odd') for (const o of q.options) assert.ok(!o.clue || !/flyg|vatten|hav/i.test(o.clue.sv), `${where}: the clue gives it away`);
    // Two misses, two different clues, wherever the option's own would only repeat itself.
    const clues = q.options.flatMap((o) => (o.clue ? [o.clue.sv] : []));
    if (level === 'big' && new Set(clues).size < 2) assert.ok(q.second && !clues.includes(q.second.sv), `${where}: the same clue twice`);
  }
});

test('from 8 years a dark shape always stands beside its look-alike, and with the first eight cards it is not asked for', () => {
  for (const open of COLLECTIONS) for (const rung of [0, 1] as const) {
    const shapes = play('big', open, 600, true, ids(open), rung).filter(({ q }) => q.kind === 'silhouette');
    assert.equal(shapes.length > 0, open.length > 8);
    for (const { q, where } of shapes) assert.ok(LOOKALIKES.some((g) => q.options.filter((o) => g.includes(key(o))).length > 1 && g.includes(key(q.options[q.answer]!))), where);
  }
});

test('the rounds get harder one step at a time: after one without a miss up, after three missed down, and within the ends', () => {
  assert.deepEqual([0, 1, 2, 3, 5].map((missed) => nextRung(1, missed)), [2, 1, 1, 0, 0]);
  assert.deepEqual([nextRung(2, 0), nextRung(5, 0), nextRung(0, 5)], [3, 5, 0]);
  const share = (rung: Rung): number => { const all = play('big', COLLECTIONS[1]!, 300, true, ids(COLLECTIONS[1]!), rung); return all.filter(({ q }) => q.options.length === 4).length / all.length; };
  assert.equal(share(0), 0);
  assert.ok(share(1) > 0.5, `four answers in ${share(1)}`);
});

test('the explanation from 8 years is read from clips there are, about the animals it names', () => {
  const used = new Set<string>();
  const silent = new Set<Kind>();
  for (const open of COLLECTIONS) for (const rung of RUNGS) for (const { q, where } of play('big', open, 250, true, ids(open), rung)) {
    if (!q.said) { silent.add(q.kind); continue; }
    for (const line of q.said.flat()) {
      used.add(line);
      const about = /^(?:name|read)\/([a-z-]+?)(?:-(?:time|food|place|colour|facts))?$/.exec(line)?.[1];
      if (about) assert.ok(q.why.sv.includes(get(about).name) || q.kind === 'meet' || q.kind === 'know', `${where}: ${line}`);
    }
  }
  // What a name means has no clip; the longest and the one that is no dinosaur are said as for 6 to 7 (challengeView.ts).
  assert.deepEqual([...silent].sort(), ['find', 'know', 'meaning', 'odd', 'size']); // find: the sentence stands there, and was read with the question; know: the card's sentence has a button of its own
  for (const line of used) {
    const file = line.startsWith('name/') ? `${line.slice(5)}-say-sv` : line.startsWith('read/') ? `read/${line.slice(5)}-en` : `prompt-${line}-en`;
    assert.ok(line === 'number-over-99' || existsSync(`public/audio/${file}.mp3`), line);
  }
});

/** Lines that wait to be recorded: without its clip the question has no listen button. */
const TO_RECORD: string[] = [];

test('every question for 8 to 10 can be read aloud, with the names of the animals it is about and no line that nobody knows of', () => {
  const used = new Set<string>();
  for (const open of COLLECTIONS) for (const rung of [0, 4, 5] as const) for (const { q, where } of play('big', open, 300, true, ids(open), rung)) {
    const lines = q.ask ?? (q.say ? [[q.say]] : []);
    assert.ok(lines.length, where);
    const said = lines.flat();
    for (const d of DINOS) assert.equal(said.includes(`name/${d.id}`), q.prompt.sv.includes(d.name), `${where}: ${d.name}`);
    for (const key of said) used.add(key);
  }
  for (const key of used) if (!TO_RECORD.includes(key)) assert.ok(key.startsWith('name/') ? existsSync(`public/audio/${key.slice(5)}-say-sv.mp3`) : key.startsWith('read/') ? existsSync(`public/audio/read/${key.slice(5)}-en.mp3`) : existsSync(`public/audio/prompt-${key}-en.mp3`), key);
});

test('a question missed twice is swapped for one of the same kind, or another kind when all of those have been asked', () => {
  const open = COLLECTIONS[0]!;
  const rand = seeded(7);
  const draw = (used?: readonly Kind[], only?: Kind): Question => drawQuestion('big', rand, open, ids(open), 2, true, used, only);
  for (let i = 0; i < 200; i++) {
    const q = draw();
    const asked = [q.key];
    const other = swapQuestion(asked, q, draw);
    assert.notEqual(other.key, q.key);
    assert.ok(other.kind === q.kind || q.kind === 'odd', `${q.key}: ${other.key}`);
    assert.ok(asked.includes(other.key));
  }
  const odd = draw(undefined, 'odd'); // one flying reptile among the first eight cards
  assert.notEqual(swapQuestion([odd.key], odd, draw).kind, 'odd');
});

test('with the first eight cards "who ate meat" and "who ate plants" come once each in a round at most', () => {
  play('small', COLLECTIONS[0]!, 500).forEach(({ q, where }, i, all) => {
    if (q.kind === 'eats') assert.ok(!all.slice(i - (i % WINS_NEEDED), i).some((x) => x.q.key === q.key), where);
  });
});

test('digging: one touch is not enough, a touch outside does nothing, scraping most of the stone digs the animal out', () => {
  const cleared = new Set<number>();
  digAt(cleared, 0.5, 0.5);
  assert.deepEqual([...cleared], [19, 20, 27, 28]); // the four cells around the middle
  assert.equal(dugOut(cleared), false);
  digAt(cleared, 3, 3);
  digAt(cleared, -1, 0.5);
  assert.equal(cleared.size, 4);
  // Row by row from the top: done after 60 % of the cells, not before.
  const sizes: number[] = [];
  for (let row = 0; row < DIG_ROWS && !dugOut(cleared); row++) {
    for (let col = 0; col < DIG_COLS && !dugOut(cleared); col++) { digAt(cleared, (col + 0.5) / DIG_COLS, (row + 0.5) / DIG_ROWS); sizes.push(cleared.size); }
  }
  assert.ok(dugOut(cleared));
  assert.ok(cleared.size >= 0.6 * DIG_COLS * DIG_ROWS && sizes.at(-2)! < 0.6 * DIG_COLS * DIG_ROWS);
  assert.ok([...cleared].every((c) => Number.isInteger(c) && c >= 0 && c < DIG_COLS * DIG_ROWS));
});
