import type { Diet, Dino, L, Lang, Period } from './dinos.ts';
import { DINOS } from './catalog.ts';
import { NOT_MEAT } from './meals.ts';
import { BABIES } from './babies.ts';
import { FOOD_SIGNS, SHOWS } from './clues.ts';
import { dietName, num, periodName } from './text.ts';
import { midMya } from './timeline.ts';
import { CLAIMS, claim } from './know.ts';

/** small = 3 to 5 years, mid = 6 to 7, big = 8 to 10. */
export type Level = 'small' | 'mid' | 'big';
export const LEVELS: readonly Level[] = ['small', 'mid', 'big'];
export const WINS_NEEDED = 5;

/** Sentences to say, each a row of clips: a recorded line by its key, an animal's name as `name/<id>`. */
export type Lines = readonly (readonly string[])[];

/** A wrong option carries its own clue, shown when it is picked, and sometimes a short label for its picture. */
export type Option = ({ text: L } | { dino: string }) & { clue?: L; badge?: L };

export type Kind = 'count' | 'add' | 'math' | 'silhouette' | 'dig' | 'baby' | 'eats' | 'size' | 'odd'
  | 'diet' | 'period' | 'meaning' | 'times' | 'measure' | 'know' | 'first' | 'meet'
  /** From rung 3: in order in time or by length, a factor to find, a sum in two steps, a sentence to find on the card. */
  | 'line' | 'sort' | 'missing' | 'steps' | 'find';

/** What a grown-up calls it, for the lines in parent mode. */
export const SKILLS = ['counting', 'sums', 'tables', 'shapes', 'pairs', 'lengths', 'when', 'facts', 'reading'] as const;
export type Skill = (typeof SKILLS)[number];
export const SKILL: Record<Kind, Skill> = {
  count: 'counting', add: 'counting', math: 'sums', times: 'tables', measure: 'tables', silhouette: 'shapes', dig: 'shapes', baby: 'pairs', eats: 'pairs',
  size: 'lengths', period: 'when', first: 'when', meet: 'when', diet: 'facts', meaning: 'facts', odd: 'facts', know: 'facts',
  line: 'when', sort: 'lengths', missing: 'tables', steps: 'tables', find: 'reading',
};

/** From 8 years the rounds get harder: 1 = four answers and closer ones, bigger numbers sooner; 2 = the sums are typed as well;
 *  3 = new kinds of task: a missing factor, three animals to put in order; 4 = four in order, a sum in two steps, a sentence to find; 5 = mostly those. */
export const RUNGS = [0, 1, 2, 3, 4, 5] as const;
export type Rung = (typeof RUNGS)[number];
/** A round without a miss goes one up, one with three questions missed or more goes one down. */
export const nextRung = (rung: Rung, missed: number): Rung => Math.min(5, Math.max(0, rung + (missed === 0 ? 1 : missed > 2 ? -1 : 0))) as Rung;

/** A round with at most one question missed gives the card a silver edge, at every age: whoever taps without looking hardly ever gets there. */
export const shines = (missed: number): boolean => missed < 2;

/** So many of one animal in a row, drawn to the same scale as the other rows. */
export interface Row { id: string; n: number }

/** What is shown above the question. */
export type Show =
  | { n: number; id: string }
  | { add: [number, number]; id: string }
  | { silhouette: string }
  | { dig: string }
  | { baby: string }
  | { food: 'meat' | 'plants' }
  /** A sum; `herd` draws it as animals that come, or walk off. */
  | { sum: string; herd?: Herd; eggs?: [number, number] }
  | { animal: string }
  | { pair: [string, string] }
  | { rows: Row[] }
  | { nests: [number, number] }
  /** The picture beside fact 0, 1 or 2 on the card (src/factPics.ts). */
  | { fact: [string, number] };

export interface Herd { a: number; b: number; minus: boolean; ids: [string, string] }

/** The picture that explains the answer. */
export type Proof =
  | { counted: number[]; id: string }
  | { frame: Herd }
  | { grid: [number, number]; gone?: number }
  | { fact: [string, number] }
  | { trio: { id: string; food?: Diet; note?: L; baby?: true; points?: true }[] }
  | { rows: Row[] }
  | { times: string[] }
  /** What is known about the animal, and what is a guess: the answers, sorted. */
  | { know: string; sure: L[]; guess: L[] };

export interface Question {
  kind: Kind;
  /** What makes two questions the same to a child: the same question with the same answer, whoever stands beside it; the same animals measured, the same sum. */
  key: string;
  prompt: L;
  show?: Show;
  /** The read-aloud clip, public/audio/prompt-<say>-<lang>.mp3, for questions a non-reader gets. Played when it is recorded. A sum is put together from its numbers (challengeView.ts). */
  say?: 'count' | 'who' | 'who-animal' | 'longest' | 'baby' | 'meat' | 'plants' | 'odd' | 'who-first' | 'colour-trace' | 'order-time' | 'order-length';
  /** The same for a question about named animals: the name first and then a whole recorded question, since the names are read on their own. */
  ask?: Lines;
  /** From 8 years: the explanation from clips there are, for its listen button. `read/<id>-<part>` is the animal's own page read aloud. */
  said?: Lines;
  /** A number to type. The options come when it has been missed twice. */
  typed?: true;
  options: Option[];
  answer: number;
  /** The animals are to be pressed in this order, all of them. `answer` is the first. */
  inOrder?: readonly string[];
  /** The clue after a second miss, where the option's own would only say the first one again. */
  second?: L;
  /** One true sentence or two about the answer, with the picture that shows it. */
  why: L;
  proof: Proof;
}

export type Rand = () => number;

const int = (rand: Rand, lo: number, hi: number): number => lo + Math.floor(rand() * (hi - lo + 1));

export function shuffle<T>(rand: Rand, xs: readonly T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

const name = (d: Dino): string => `name/${d.id}`;
export const numberLine = (n: number): string => `number-${n}`;
/** A part of the animal's page as it is read there: when it lived, what it ate, where it was found. */
const part = (d: Dino, key: 'time' | 'food' | 'place' | 'colour' | 'facts'): string => `read/${d.id}-${key}`;
/** A number up to 99 in one or two clips: "fifty", "six". Above that nothing is said. */
const spoken = (n: number): string[] => (n <= 20 ? [numberLine(n)] : n > 99 ? ['number-over-99'] : [numberLine(n - (n % 10)), ...(n % 10 ? [numberLine(n % 10)] : [])]);
const sumSaid = (a: number, op: 'times' | 'plus' | 'minus' | 'divided', b: number, is: number): Lines => [[...spoken(a), op, ...spoken(b), 'is', ...spoken(is)]];
const both = (f: (lang: Lang) => string): L => ({ sv: f('sv'), en: f('en') });
const same = (s: string): L => ({ sv: s, en: s });
const text = (s: string, clue?: L): Option => ({ text: same(s), clue });
/** "12 m", and "45 cm" for the small ones, kept on one line by a hard space. */
export const long = (l: Lang, m: number): string => (m < 1 ? `${Math.round(m * 100)}\u00a0cm` : `${num(l, m)}\u00a0m`);
const metres = (m: number): L => both((l) => long(l, m));
const one = <T>(rand: Rand, xs: readonly T[]): T | undefined => xs[int(rand, 0, xs.length - 1)];

/** The right answer plus the wrong ones, shuffled. */
function build(rand: Rand, q: Omit<Question, 'options' | 'answer'>, right: Option, wrong: readonly Option[]): Question {
  const options = shuffle(rand, [right, ...wrong]);
  return { ...q, options, answer: options.indexOf(right) };
}

/** The same question with the answers in a new order, for when it comes back. */
export function again(rand: Rand, q: Question): Question {
  const right = q.options[q.answer]!;
  return build(rand, q, right, q.options.filter((o) => o !== right));
}

/** Two wrong numbers near the right one. */
function near(rand: Rand, value: number, lo: number, hi = Infinity): number[] {
  return shuffle(rand, [-3, -2, -1, 1, 2, 3].map((d) => value + d).filter((n) => n >= lo && n <= hi)).slice(0, 2);
}

/** `n` wrong numbers: the likely mistakes first, and a few more when those turn out the same. */
const wrongOnes = (rand: Rand, value: number, likely: readonly number[], n: number): number[] =>
  [...new Set([...shuffle(rand, likely), value + 3, value + 4, value + 5])].filter((x) => x > 0 && x !== value).slice(0, n);

const HOW_MANY = { prompt: { sv: 'Hur många dinosaurier?', en: 'How many dinosaurs?' }, say: 'count' } as const;
const ONE_BY_ONE: L = { sv: 'Räkna dem en i taget.', en: 'Count them one at a time.' };

/** What a question is made from: only the child's own cards, so the answer can always be known or looked up. */
interface Deal {
  rand: Rand;
  /** The open cards. */
  open: readonly Dino[];
  /** The open cards whose picture has loaded. */
  seen: readonly Dino[];
  /** 0 to 4: how far into the round, easy to hard. */
  step: number;
  /** The child has won a few cards: bigger numbers. */
  later: boolean;
  rung: Rung;
  /** How many wrong answers, where there are that many. */
  wrongs: number;
}

/** Too long and low to be seen well when many stand in rows. Yi qi glides. */
const LOW: readonly string[] = ['diplodocus', 'apatosaurus', 'miragaia', 'yi-qi'];

/** Dinosaurs to count, from the child's own cards, no two alike. T. rex and Triceratops until a picture has come. */
const figures = (rand: Rand, seen: readonly Dino[]): [string, string] => {
  const [a, ...rest] = shuffle(rand, seen.filter((d) => d.group === 'dinosaur' && !LOW.includes(d.id)));
  const b = a && rest.find((d) => d.diet !== a.diet && !alike(a, d));
  return [a?.id ?? 'tyrannosaurus-rex', b?.id ?? (a?.id === 'triceratops' ? 'tyrannosaurus-rex' : 'triceratops')];
};

function count({ rand, step, later, seen }: Deal): Question {
  const n = later && step > 1 ? int(rand, 4, 5) : int(rand, 1, 3);
  const [id] = figures(rand, seen);
  const list = Array.from({ length: n }, (_, i) => i + 1).join(', ');
  return build(rand, {
    kind: 'count', key: `count ${n}`, ...HOW_MANY, show: { n, id }, proof: { counted: [n], id },
    why: n === 1 ? { sv: 'Det är en dinosaurie!', en: 'There is one dinosaur!' } : { sv: `${list}. Det är ${n} dinosaurier!`, en: `${list}. There are ${n} dinosaurs!` },
  }, text(String(n)), near(rand, n, 1, 6).map((w) => text(String(w), ONE_BY_ONE)));
}

// Two groups with a plus between, the total at most 5. The child can still count them one by one; the groups teach that 2 and 3 make 5.
function add({ rand, later, seen }: Deal): Question {
  const [id] = figures(rand, seen);
  const most = later ? 5 : 3;
  const a = int(rand, 1, most - 1);
  const b = int(rand, 1, most - a);
  return build(rand, {
    kind: 'add', key: `add ${[a, b].sort().join(' ')}`, ...HOW_MANY, show: { add: [a, b], id }, proof: { counted: [a, b], id },
    why: { sv: `${a} och ${b} blir ${a + b}.`, en: `${a} and ${b} make ${a + b}.` },
  }, text(String(a + b)), near(rand, a + b, 1, 6).map((w) => text(String(w), ONE_BY_ONE)));
}

/** Plus and minus, always with something left: within 10, and 11 to 20 late in a round for a child who has won a few cards. */
function math({ rand, step, later, seen }: Deal): Question {
  const minus = rand() < 0.5;
  const high = later && step > 2;
  const a = minus ? (high ? int(rand, 11, 20) : int(rand, 2, 10)) : high ? int(rand, 2, 10) : int(rand, 1, 9);
  const b = minus ? int(rand, 1, Math.min(a - 1, 9)) : high ? int(rand, 11 - a, 10) : int(rand, 1, 10 - a);
  const value = minus ? a - b : a + b;
  const sum = `${a} ${minus ? '−' : '+'} ${b}`;
  const herd: Herd = { a, b, minus, ids: figures(rand, seen) };
  const clue: L = minus
    ? { sv: `${b} gick sin väg. Räkna dem som är kvar.`, en: `${b} walked away. Count the ones left.` }
    : { sv: `Räkna djuren: ${a} och ${b} till.`, en: `Count the animals: ${a} and ${b} more.` };
  return build(rand, { kind: 'math', key: sum, prompt: same(`${sum} = ?`), show: { sum: `${sum} = ?`, herd }, proof: { frame: herd }, why: same(`${sum} = ${value}`) },
    text(String(value)), near(rand, value, 1).map((w) => text(String(w), clue)));
}

/** Multiplication, 3 × 4 and up. The wrong answers are neighbours in the table, so guessing by size does not help. */
function times({ rand, step, wrongs }: Deal): Question {
  const a = step < 2 ? int(rand, 3, 5) : int(rand, 4, 9);
  const b = step < 2 ? int(rand, 4, 9) : int(rand, 6, 9);
  const clue: L = a > 5
    ? { sv: `5 × ${b} = ${5 * b}. Lägg till ${a - 5} × ${b}.`, en: `5 × ${b} = ${5 * b}. Add ${a - 5} × ${b}.` }
    : { sv: `Räkna ${Array<number>(a).fill(b).join(' + ')}.`, en: `Work out ${Array<number>(a).fill(b).join(' + ')}.` };
  return build(rand, { kind: 'times', key: `times ${[a, b].sort().join(' ')}`, prompt: same(`${a} × ${b} = ?`), ask: [[numberLine(a), 'times', numberLine(b)], ['sum']], said: sumSaid(a, 'times', b, a * b), show: { sum: `${a} × ${b} = ?`, eggs: [a, b] }, proof: { grid: [a, b] }, second: a > 5 ? { sv: `10 × ${b} = ${10 * b}. Ta bort ${10 - a} × ${b}.`, en: `10 × ${b} = ${10 * b}. Take away ${10 - a} × ${b}.` } : { sv: `${a - 1} × ${b} = ${(a - 1) * b}. Lägg till ${b} till.`, en: `${a - 1} × ${b} = ${(a - 1) * b}. Add ${b} more.` }, why: { sv: `${a} rader med ${b} blir ${a * b}.`, en: `${a} rows of ${b} make ${a * b}.` } },
    text(String(a * b)), wrongOnes(rand, a * b, [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b], wrongs).map((w) => text(String(w), clue)));
}

/** Two animals measured together: 12 m and 2 m is the same to a child whichever way it is asked. */
const pairKey = (a: Dino, b: Dino): string => `measure ${[a.id, b.id].sort().join(' ')}`;
/** Whole metres only, no wingspans. */
const measurable = (rand: Rand, open: readonly Dino[]): Dino[] => shuffle(rand, open.filter((d) => !d.wingspan && Number.isInteger(d.lengthM) && d.lengthM > 1));

/** Sums about the animals' real lengths: a row of them, the difference between two, or how many small ones make a big one. */
function measure({ rand, open, step, wrongs }: Deal): Question | null {
  const pool = measurable(rand, open);
  const pairs = pool.flatMap((a) => pool.filter((b) => b.lengthM < a.lengthM).map((b) => [a, b] as const));
  const type = step < 2 ? 0 : int(rand, 0, 2);
  const ask = (key: string, lines: Lines, prompt: L, why: L, show: Row[], proof: Row[], clue: L, second: L, value: number, unit: boolean, said: Lines, wrong: number[]): Question => {
    const option = (n: number, c?: L): Option => ({ text: unit ? metres(n) : same(String(n)), clue: c });
    return build(rand, { kind: 'measure', key, ask: lines, said, prompt, why, second, show: { rows: show }, proof: { rows: proof } }, option(value), wrongOnes(rand, value, wrong, wrongs).map((n) => option(n, clue)));
  };
  if (type === 1 && pairs.length) {
    const [a, b] = one(rand, pairs)!;
    const [x, y] = [a.lengthM, b.lengthM];
    return ask(pairKey(a, b), [[name(a), 'and', name(b)], ['how-much-longer']],
      { sv: `${a.name} var ungefär ${x} meter lång, ${b.name} ungefär ${y} meter. Hur mycket längre var ${a.name}?`, en: `${a.name} was about ${x} metres long, ${b.name} about ${y} metres. How much longer was ${a.name}?` },
      { sv: `${x} − ${y} = ${x - y}. ${a.name} var ungefär ${x - y} meter längre.`, en: `${x} − ${y} = ${x - y}. ${a.name} was about ${x - y} metres longer.` },
      [{ id: a.id, n: 1 }, { id: b.id, n: 1 }], [{ id: a.id, n: 1 }, { id: b.id, n: 1 }],
      { sv: `Börja på ${y} och räkna upp till ${x}.`, en: `Start at ${y} and count up to ${x}.` }, { sv: `Vad ska du lägga till ${y} för att få ${x}?`, en: `What do you add to ${y} to get ${x}?` }, x - y, true, sumSaid(x, 'minus', y, x - y), [x + y, x - y + 1, x - y - 1, x - y + 2]);
  }
  const fits = pairs.filter(([a, b]) => a.lengthM % b.lengthM === 0 && a.lengthM / b.lengthM <= 12);
  if (type === 2 && fits.length) {
    const [a, b] = one(rand, fits)!;
    const n = a.lengthM / b.lengthM;
    return ask(pairKey(a, b), [[name(a), 'and', name(b)], ['how-many-fit']],
      { sv: `${a.name} var ungefär ${a.lengthM} meter lång, ${b.name} ungefär ${b.lengthM} meter. Hur många ${b.name} på rad blir lika långt?`, en: `${a.name} was about ${a.lengthM} metres long, ${b.name} about ${b.lengthM} metres. How many ${b.name} in a row are just as long?` },
      { sv: `${a.lengthM} / ${b.lengthM} = ${n}. Det behövs ${n} ${b.name} på rad.`, en: `${a.lengthM} ÷ ${b.lengthM} = ${n}. It takes ${n} ${b.name} in a row.` },
      [{ id: a.id, n: 1 }, { id: b.id, n: 1 }], [{ id: a.id, n: 1 }, { id: b.id, n }],
      { sv: `Hur många gånger får ${b.lengthM} plats i ${a.lengthM}?`, en: `How many times does ${b.lengthM} fit into ${a.lengthM}?` }, { sv: `Räkna ${b.lengthM}, ${2 * b.lengthM} och så vidare, tills du når ${a.lengthM}.`, en: `Count ${b.lengthM}, ${2 * b.lengthM} and so on until you reach ${a.lengthM}.` }, n, false, sumSaid(a.lengthM, 'divided', b.lengthM, n), [n + 1, n - 1, n + 2]);
  }
  const n = int(rand, 3, step < 2 ? 4 : 5);
  // 5 × 26 is for the last question of a round.
  const d = pool.find((x) => x.lengthM > 2 && n * x.lengthM <= [0, 40, 50, 70, 200][step]!);
  if (!d) return null;
  const m = d.lengthM;
  return ask(`measure ${d.id}`, [[name(d)], ['how-long-row', numberLine(n)]],
    { sv: `${d.name} var ungefär ${m} meter lång. Hur lång blir en rad med ${n}?`, en: `${d.name} was about ${m} metres long. How long is a row of ${n}?` },
    { sv: `${n} × ${m} = ${n * m}. Raden blir ungefär ${n * m} meter lång.`, en: `${n} × ${m} = ${n * m}. The row is about ${n * m} metres long.` },
    [{ id: d.id, n }], [{ id: d.id, n }],
    { sv: `Räkna ${Array<number>(n).fill(m).join(' + ')}.`, en: `Work out ${Array<number>(n).fill(m).join(' + ')}.` }, { sv: `${n - 1} djur blir ${(n - 1) * m} meter. Lägg till ett djur till.`, en: `${n - 1} animals make ${(n - 1) * m} metres. Add one more.` }, n * m, true, sumSaid(n, 'times', m, n * m), [n * (m + 1), n * (m - 1), (n + 1) * m, n + m]);
}

/** One factor is missing: how many nests? */
function missing({ rand, rung, wrongs }: Deal): Question {
  const a = int(rand, 3, rung > 4 ? 12 : 9); // the tables up to 12 at the top, under 100: that is as far as the numbers are read
  const b = int(rand, 4, a > 11 ? 8 : 9);
  const c = a * b;
  return build(rand, {
    kind: 'missing', key: `times ${[a, b].sort().join(' ')}`, prompt: { sv: `${c} ägg ligger i bon, ${b} i varje. Hur många bon är det?`, en: `${c} eggs lie in nests, ${b} in each. How many nests are there?` },
    ask: [['something', 'times', ...spoken(b), 'is', ...spoken(c)], ['which-missing']], said: sumSaid(a, 'times', b, c), show: { sum: `? × ${b} = ${c}`, eggs: [1, b] }, proof: { grid: [a, b] },
    second: { sv: `Två bon är ${2 * b} ägg. Hur många bon till behövs för att nå ${c}?`, en: `Two nests make ${2 * b} eggs. How many more nests does it take to reach ${c}?` },
    why: { sv: `${a} × ${b} = ${c}. Det är ${a} bon.`, en: `${a} × ${b} = ${c}. There are ${a} nests.` },
  }, text(String(a)), wrongOnes(rand, a, [a - 1, a + 1, a + 2, a - 2], wrongs).map((w) => text(String(w), { sv: `Räkna ${b}, ${2 * b}, ${3 * b} och så vidare, tills du når ${c}.`, en: `Count ${b}, ${2 * b}, ${3 * b} and so on until you reach ${c}.` })));
}

/** Two rows of animals, and how much longer the longest is: only on the top rung. */
function compare({ rand, open, wrongs }: Deal): Question | null {
  const pool = measurable(rand, open);
  const [n, m] = shuffle(rand, [2, 3, 4]) as [number, number, number];
  // Under 100 m together, and near enough in length to be seen in the same picture and not be told at a glance.
  const [a, b] = one(rand, pool.flatMap((x) => pool.filter((y) => y !== x && n * x.lengthM > m * y.lengthM + 2 && n * x.lengthM <= 2 * m * y.lengthM && n * x.lengthM < 60).map((y) => [x, y] as const))) ?? [];
  if (!a || !b) return null;
  const [x, y] = [n * a.lengthM, m * b.lengthM];
  const rows = shuffle(rand, [{ id: a.id, n }, { id: b.id, n: m }]);
  const [p, q] = rows.map((r) => [r.n, r.id === a.id ? a : b] as const) as [readonly [number, Dino], readonly [number, Dino]];
  return build(rand, {
    kind: 'steps', key: pairKey(a, b), ask: [[numberLine(p[0]), name(p[1]), 'and', numberLine(q[0]), name(q[1])], ['how-much-longer-row']], said: [...sumSaid(n, 'times', a.lengthM, x), ...sumSaid(m, 'times', b.lengthM, y), ...sumSaid(x, 'minus', y, x - y)],
    prompt: { sv: `En rad med ${p[0]} ${p[1].name} och en rad med ${q[0]} ${q[1].name}. Hur mycket längre är den längsta raden?`, en: `One row of ${p[0]} ${p[1].name} and one row of ${q[0]} ${q[1].name}. How much longer is the longest row?` },
    why: { sv: `${n} × ${a.lengthM} = ${x} och ${m} × ${b.lengthM} = ${y}. Raden med ${a.name} är ungefär ${x - y} meter längre.`, en: `${n} × ${a.lengthM} = ${x} and ${m} × ${b.lengthM} = ${y}. The row of ${a.name} is about ${x - y} metres longer.` },
    second: { sv: `Raderna är ${x} och ${y} meter. Hur mycket skiljer det?`, en: `The rows are ${x} and ${y} metres. How far apart are they?` }, show: { rows: rows.map(({ id }) => ({ id, n: 1 })) }, proof: { rows }, // one of each to ask with: the rows are the answer, and too small beside the number keys on a phone
  }, { text: metres(x - y) }, wrongOnes(rand, x - y, [x, y, x - y + 1, x - y - 1, Math.abs(a.lengthM - b.lengthM)], wrongs).map((w) => ({ text: metres(w), clue: { sv: `Räkna ut hur lång varje rad är: ${n} × ${a.lengthM} och ${m} × ${b.lengthM}.`, en: `Work out how long each row is: ${n} × ${a.lengthM} and ${m} × ${b.lengthM}.` } })));
}

/** Two sums after each other: some of the eggs have hatched, or another animal joins the row. */
function steps(deal: Deal): Question {
  const { rand, open, rung, wrongs } = deal;
  const compared = rung > 4 && rand() < 0.4 ? compare(deal) : null;
  if (compared) return compared;
  const pool = measurable(rand, open);
  const n = int(rand, 2, 4);
  // Not too unlike each other: both have to be seen in the same picture, to scale.
  const [a, b] = one(rand, pool.flatMap((x) => pool.filter((y) => y !== x && n * x.lengthM + y.lengthM < 100 && Math.max(x.lengthM / y.lengthM, y.lengthM / x.lengthM) <= 4).map((y) => [x, y] as const))) ?? [];
  if (a && b && rand() < 0.5) {
    const [x, y] = [a.lengthM, b.lengthM];
    const all = n * x + y;
    const rows: Row[] = [{ id: a.id, n }, { id: b.id, n: 1 }];
    return build(rand, {
      kind: 'steps', key: pairKey(a, b), ask: [[numberLine(n), name(a), 'and', name(b)], ['how-long-all']], said: [...sumSaid(n, 'times', x, n * x), ...sumSaid(n * x, 'plus', y, all)],
      prompt: { sv: `${n} ${a.name} och en ${b.name} går på rad. Hur lång blir hela raden?`, en: `${n} ${a.name} and one ${b.name} walk in a line. How long is the whole line?` },
      why: { sv: `${n} × ${x} = ${n * x} och ${n * x} + ${y} = ${all}. Raden blir ungefär ${all} meter lång.`, en: `${n} × ${x} = ${n * x} and ${n * x} + ${y} = ${all}. The line is about ${all} metres long.` },
      second: { sv: `${n} ${a.name} blir ${n * x} meter. Lägg till ${b.name}.`, en: `${n} ${a.name} make ${n * x} metres. Add ${b.name}.` }, show: { rows }, proof: { rows },
    }, { text: metres(all) }, wrongOnes(rand, all, [n * x, x + y, n * (x + y), all + x], wrongs).map((w) => ({ text: metres(w), clue: { sv: `Räkna först ${n} × ${x}.`, en: `First work out ${n} × ${x}.` } })));
  }
  const [rows, each] = [int(rand, 3, 7), int(rand, 4, 9)];
  const gone = int(rand, 2, 9);
  const laid = rows * each;
  return build(rand, {
    kind: 'steps', key: `hatched ${rows} ${each}`, ask: [[numberLine(rows), 'nests-with', numberLine(each)], [numberLine(gone), 'have-hatched'], ['eggs-left']], said: [...sumSaid(rows, 'times', each, laid), ...sumSaid(laid, 'minus', gone, laid - gone)],
    prompt: { sv: `${rows} bon med ${each} ägg i varje. ${gone} ägg har kläckts. Hur många ägg är kvar?`, en: `${rows} nests with ${each} eggs in each. ${gone} eggs have hatched. How many eggs are left?` },
    why: { sv: `${rows} × ${each} = ${laid} och ${laid} − ${gone} = ${laid - gone}.`, en: `${rows} × ${each} = ${laid} and ${laid} − ${gone} = ${laid - gone}.` },
    second: { sv: `Det var ${laid} ägg från början. Ta bort ${gone}.`, en: `There were ${laid} eggs to begin with. Take away ${gone}.` }, show: { nests: [rows, each] }, proof: { grid: [rows, each], gone },
  }, text(String(laid - gone)), wrongOnes(rand, laid - gone, [laid, laid + gone, laid - gone - 1, laid - gone + 1], wrongs).map((w) => text(String(w), { sv: `Räkna först ${rows} × ${each}.`, en: `First work out ${rows} × ${each}.` })));
}

/** Three animals to put in order, four from rung 4: by length, or in time. Always with a clear gap between each. */
function ordered({ rand, seen, rung }: Deal, kind: 'line' | 'sort'): Question | null {
  const inRange = (times: number): boolean => times >= 1.25 && times <= 12; // the smallest is still seen beside the largest
  const line = kind === 'line';
  const apart = (a: Dino, b: Dino): boolean => line ? Math.max(a.toMya - b.fromMya, b.toMya - a.fromMya) >= CLEAR_GAP : inRange(Math.max(a.lengthM / b.lengthM, b.lengthM / a.lengthM));
  const row: Dino[] = [];
  for (const d of shuffle(rand, line ? seen : seen.filter((x) => !x.wingspan))) if (row.length < (rung > 3 ? 4 : 3) && row.every((x) => apart(d, x))) row.push(d);
  if (row.length < 3) return null;
  row.sort((a, b) => (line ? b.fromMya - a.fromMya : a.lengthM - b.lengthM));
  const ids = row.map((d) => d.id);
  const [a, z] = [row[0]!, row.at(-1)!];
  const between = row.slice(1, -1).map((d) => d.name).join(', ');
  const option = (d: Dino): Option => ({
    dino: d.id,
    badge: both((l) => (line ? `${years(l, midMya(d))} ${l === 'sv' ? 'milj. år' : 'mya'}` : long(l, d.lengthM))),
    clue: both((l) => line
      ? l === 'sv' ? `${d.name} levde för ungefär ${years(l, midMya(d))} miljoner år sedan. Någon som är kvar levde tidigare.` : `${d.name} lived about ${years(l, midMya(d))} million years ago. One of those left lived earlier.`
      : l === 'sv' ? `${d.name} var ungefär ${long(l, d.lengthM)}. Någon som är kvar var kortare.` : `${d.name} was about ${long(l, d.lengthM)}. One of those left was shorter.`),
  });
  return build(rand, {
    kind, key: `${kind} ${ids.join(' ')}`, inOrder: ids, say: line ? 'order-time' : 'order-length',
    prompt: line ? { sv: 'Ställ djuren i ordning. Vem levde först?', en: 'Put the animals in order. Who lived first?' } : { sv: 'Ställ djuren i ordning, det kortaste först.', en: 'Put the animals in order, the shortest first.' },
    said: line ? [[name(a)], [part(a, 'time')], [name(z)], [part(z, 'time')]] : [[name(z), 'longest-was']],
    why: line ? { sv: `Först ${a.name}, sedan ${between} och sist ${z.name}.`, en: `First ${a.name}, then ${between} and last ${z.name}.` }
      : both((l) => l === 'sv' ? `${a.name} var kortast, ungefär ${long(l, a.lengthM)}. ${z.name} var längst, ungefär ${long(l, z.lengthM)}.` : `${a.name} was shortest, about ${long(l, a.lengthM)}. ${z.name} was longest, about ${long(l, z.lengthM)}.`),
    proof: line ? { times: ids } : { rows: ids.map((id) => ({ id, n: 1 })) },
  }, option(a), row.slice(1).map(option));
}

/** Two of the sentences on these cards are about the same thing, so a picture could go with either. Looked through by hand: do the same for a new animal. */
const TWO_ALIKE: readonly string[] = ['oviraptor', 'cryolophosaurus', 'baryonyx', 'styracosaurus', 'miragaia', 'protoceratops', 'compsognathus', 'carnotaurus', 'plesiosaurus'];

/** A picture from the card and the three sentences under "Did you know?": which one does it belong to? */
function find({ rand, open }: Deal): Question | null {
  // Not where a sentence names an animal the child has yet to win.
  const locked = DINOS.filter((x) => !open.includes(x));
  const d = one(rand, open.filter((x) => !TWO_ALIKE.includes(x.id) && !locked.some((y) => x.facts.some((f) => f.sv.includes(y.name)))));
  if (!d) return null;
  const at = int(rand, 0, d.facts.length - 1);
  return build(rand, {
    kind: 'find', key: `find ${d.id}`, ask: [[name(d)], ['which-sentence'], [part(d, 'facts')]], show: { fact: [d.id, at] }, proof: { fact: [d.id, at] },
    prompt: { sv: `Läs om ${d.name}. Vilken mening hör till bilden?`, en: `Read about ${d.name}. Which sentence goes with the picture?` },
    second: { sv: 'Säg vad du ser på bilden. Leta efter det i meningarna.', en: 'Say what you see in the picture. Look for it in the sentences.' },
    why: d.facts[at]!,
  }, { text: d.facts[at]! }, d.facts.filter((_, i) => i !== at).map((f) => ({ text: f, clue: { sv: 'Den meningen handlar om något annat. Titta på bilden igen.', en: 'That sentence is about something else. Look at the picture again.' } })));
}

/** Animals whose dark shapes are hard to tell apart, group by group. */
export const LOOKALIKES: readonly (readonly string[])[] = [
  ['coelophysis', 'herrerasaurus', 'eoraptor', 'compsognathus', 'heterodontosaurus', 'mononykus', 'plateosaurus'],
  ['tyrannosaurus-rex', 'allosaurus', 'giganotosaurus', 'monolophosaurus'],
  ['velociraptor', 'deinonychus', 'oviraptor', 'archaeopteryx', 'caudipteryx'],
  ['diplodocus', 'apatosaurus'],
  ['iguanodon', 'maiasaura', 'edmontosaurus'],
  ['einiosaurus', 'kosmoceratops', 'pachyrhinosaurus'],
];

const alike = (a: Dino, b: Dino): boolean => LOOKALIKES.some((g) => g.includes(a.id) && g.includes(b.id));

/** Whose dark shape, or whose line drawing under the stone. `hard`: an animal with a look-alike among the open ones, and that one beside it; else animals of another body shape first. */
function who(kind: 'silhouette' | 'dig', { rand, seen, wrongs }: Deal, hard: boolean): Question | null {
  const right = one(rand, hard ? seen.filter((d) => seen.some((x) => x !== d && alike(x, d))) : seen);
  if (!right || seen.length < 3) return null;
  const rank = hard
    ? (d: Dino): number => (alike(d, right) ? 0 : d.group === right.group && d.diet === right.diet ? 1 : 2)
    : (d: Dino): number => (d.group !== right.group ? 0 : alike(d, right) ? 2 : 1);
  const wrong = shuffle(rand, seen.filter((d) => d !== right)).sort((a, b) => rank(a) - rank(b)).slice(0, wrongs);
  const all = [right, ...wrong].every((d) => d.group === 'dinosaur');
  return build(rand, {
    kind, key: `who ${right.id}`, prompt: { sv: all ? 'Vilken dinosaurie är det?' : 'Vilket djur är det?', en: 'Who is it?' }, say: all ? 'who' : 'who-animal',
    show: kind === 'dig' ? { dig: right.id } : { silhouette: right.id },
    why: right.named ? { sv: `${right.name}!`, en: `${right.name}!` } : { sv: `${right.name}! Namnet betyder ”${right.meaning.sv}”.`, en: `${right.name}! The name means “${right.meaning.en}”.` },
    proof: { trio: [{ id: right.id }] }, ...(hard && { said: [[name(right)]] }),
  }, { dino: right.id }, wrong.map((d) => ({ dino: d.id, clue: { sv: `Så här ser ${d.name} ut. Jämför formen.`, en: `This is the shape of ${d.name}. Compare them.` } })));
}

/** Whose baby is it? The wrong animals have another body, so a small child can see it, and a baby of their own to compare with. */
function baby({ rand, seen }: Deal): Question | null {
  const pool = shuffle(rand, seen.filter((d) => d.id in BABIES));
  const right = pool[0];
  const wrong = pool.filter((d) => right && d !== right && !alike(d, right)).slice(0, 2);
  if (!right || wrong.length < 2) return null;
  return build(rand, {
    kind: 'baby', key: `baby ${right.id}`, prompt: { sv: 'Vems unge är det här?', en: 'Whose baby is this?' }, say: 'baby', show: { baby: right.id },
    why: { sv: `Det är en unge till ${right.name}.`, en: `It is a baby ${right.name}.` }, proof: { trio: [{ id: right.id, baby: true }] },
  }, { dino: right.id }, wrong.map((d) => ({ dino: d.id, clue: { sv: `Den här ungen hör till ${d.name}. Jämför dem.`, en: `This baby belongs to ${d.name}. Compare them.` } })));
}

/** "Meat" says it all: not one that ate insects, small shelled animals or only what lives in the sea. */
const ateMeat = (d: Dino): boolean => d.group !== 'marine' && !NOT_MEAT.has(d.id);

/** Who ate this? One plant eater among meat eaters or the other way round; those that ate both or fish sit it out. */
function eats({ rand, seen }: Deal, small: boolean): Question | null {
  const meat = shuffle(rand, seen.filter((d) => d.diet === 'carnivore' && ateMeat(d)));
  const plants = shuffle(rand, seen.filter((d) => d.diet === 'herbivore'));
  const food = rand() < 0.5 ? 'plants' : 'meat';
  const [right, wrong] = food === 'meat' ? [meat[0], plants.slice(0, 2)] : [plants[0], meat.slice(0, 2)];
  if (!right || wrong.length < 2) return null;
  const [ate, other]: [L, L] = [{ sv: 'kött', en: 'meat' }, { sv: 'växter', en: 'plants' }];
  const [this_, that] = food === 'meat' ? [ate, other] : [other, ate];
  const order = [right, ...wrong];
  return build(rand, {
    // For the youngest the food alone: with few cards nearly the same animals stand there every time, whoever is right.
    kind: 'eats', key: small ? `eats ${food}` : `eats ${food} ${right.id}`, say: food, show: { food },
    prompt: { sv: `Vem åt ${this_.sv}?`, en: `Who ate ${this_.en}?` },
    why: { sv: `${right.name} åt ${this_.sv}. De andra två åt ${that.sv}.`, en: `${right.name} ate ${this_.en}. The other two ate ${that.en}.` },
    proof: { trio: order.map((d) => ({ id: d.id, food: d.diet })) },
  }, { dino: right.id }, wrong.map((d) => ({ dino: d.id, clue: { sv: `${d.name} åt ${that.sv}. Vem åt ${this_.sv}?`, en: `${d.name} ate ${that.en}. Who ate ${this_.en}?` } })));
}

/** Which one was longest, in pictures. No wingspans; the sizes are estimates, so there is always a clear gap, widest for the younger.
 *  From 8 years they are all of about the same size: a long-neck beside Velociraptor is no question. */
function size({ rand, seen, step, wrongs }: Deal, big: boolean): Question | null {
  const gap = big ? 1.25 : step < 2 ? 2 : 1.5;
  const pool = seen.filter((d) => !d.wingspan);
  for (let tries = 0; tries < 60; tries++) {
    const shown = shuffle(rand, pool).slice(0, tries < 30 ? 1 + wrongs : 3).sort((x, y) => y.lengthM - x.lengthM);
    const [a, b] = shown;
    if (!a || !b || shown.length < 3) return null;
    if (a.lengthM < b.lengthM * gap || (big && (a.lengthM > b.lengthM * 1.6 || a.lengthM > shown.at(-1)!.lengthM * 2))) continue;
    return build(rand, {
      kind: 'size', key: `longest ${a.id}`, prompt: { sv: 'Vilken var längst?', en: 'Which one was longest?' }, say: 'longest',
      why: both((l) => l === 'sv' ? `${a.name} var längst, ungefär ${long(l, a.lengthM)}.` : `${a.name} was longest, about ${long(l, a.lengthM)}.`),
      proof: { rows: shown.map((d) => ({ id: d.id, n: 1 })) },
    }, { dino: a.id }, shown.slice(1).map((d) => ({ dino: d.id, badge: metres(d.lengthM), clue: both((l) => l === 'sv' ? `${d.name} var ungefär ${long(l, d.lengthM)}. En av de andra var längre.` : `${d.name} was about ${long(l, d.lengthM)}. Another was longer.`) })));
  }
  return null;
}

/** Would make "which is not a dinosaur" a trick: dinosaurs that flew, glided, had wings or swam. */
const TRICKY: readonly string[] = ['archaeopteryx', 'microraptor', 'yi-qi', 'epidexipteryx', 'caudipteryx', 'hesperornis', 'spinosaurus'];

/** Dinosaurs and one flying or sea reptile. */
function odd({ rand, seen, wrongs }: Deal): Question | null {
  const right = one(rand, seen.filter((d) => d.id in SHOWS));
  const wrong = shuffle(rand, seen.filter((d) => d.group === 'dinosaur' && !TRICKY.includes(d.id))).slice(0, wrongs);
  if (!right || wrong.length < 2) return null;
  const flew = right.group === 'pterosaur';
  const is: L = flew ? { sv: 'flygödla', en: 'flying reptile' } : { sv: 'havsreptil', en: 'sea reptile' };
  const note: L = { sv: 'dinosaurie', en: 'dinosaur' };
  return build(rand, {
    kind: 'odd', key: `odd ${right.id}`, prompt: { sv: 'Vilken är inte en dinosaurie?', en: 'Which one is not a dinosaur?' }, say: 'odd',
    why: { sv: flew ? `${right.name} var en flygödla, en släkting till dinosaurierna. Vingen var av hud och satt på ett enda långt finger.` : `${right.name} var en havsreptil. Den hade fenor och måste upp till ytan för att andas.`, en: flew ? `${right.name} was a flying reptile, a relative of the dinosaurs. Its wing was skin held out by one long finger.` : `${right.name} was a sea reptile. It had flippers and had to come up for air.` },
    proof: { trio: [{ id: right.id, note: is, points: true }, ...wrong.slice(0, 2).map((d) => ({ id: d.id, note }))] },
  }, { dino: right.id }, wrong.map((d) => ({ dino: d.id, badge: note, clue: { sv: `${d.name} är en dinosaurie. Benen står rakt under kroppen.`, en: `${d.name} is a dinosaur. Its legs stand straight under the body.` } })));
}

const DIETS: readonly Diet[] = ['carnivore', 'herbivore', 'piscivore', 'omnivore'];
const PERIODS: readonly Period[] = ['triassic', 'jurassic', 'cretaceous'];

function diet({ rand, open, wrongs }: Deal): Question | null {
  const d = one(rand, open.filter((x) => x.id in FOOD_SIGNS));
  if (!d) return null;
  // Meat and fish are never told apart: a fish eater eats meat as well.
  const meat: readonly Diet[] = ['carnivore', 'piscivore'];
  const wrong = shuffle(rand, DIETS.filter((x) => x !== d.diet && !(meat.includes(x) && meat.includes(d.diet)))).slice(0, wrongs);
  return build(rand, {
    kind: 'diet', key: `diet ${d.id}`, ask: [[name(d)], ['what-eat']], said: [[name(d)], [part(d, 'food')]], prompt: { sv: `Vad åt ${d.name}?`, en: `What did ${d.name} eat?` }, show: { animal: d.id },
    why: both((l) => `${d.name} ${l === 'sv' ? 'åt' : 'ate'} ${dietName(l, d.diet).toLowerCase()}.`), proof: { trio: [{ id: d.id, food: d.diet }] },
    // A flying reptile's beak was for fish, so the line about beaks would mislead there.
    second: d.diet === 'piscivore' ? { sv: 'Vad kan man fånga i vattnet?', en: 'What can you catch in the water?' } : { sv: 'Spetsiga tänder håller fast byten. Näbbar och platta tänder klipper och mal växter.', en: 'Pointed teeth hold on to prey. Beaks and flat teeth snip and grind plants.' },
  }, { text: both((l) => dietName(l, d.diet)) }, wrong.map((x) => ({
    text: both((l) => dietName(l, x)),
    clue: FOOD_SIGNS[d.id],
  })));
}

function period({ rand, open }: Deal): Question | null {
  const d = one(rand, open);
  if (!d) return null;
  // A number to look up on the small timeline that comes with it (challengeView.ts), then the order of things.
  const clue: L = both((l) => l === 'sv' ? `Den levde för ungefär ${years(l, midMya(d))} miljoner år sedan. Leta på tidslinjen.` : `It lived about ${years(l, midMya(d))} million years ago. Look along the timeline.`);
  const second: L = { triassic: { sv: 'Det var när de allra första dinosaurierna kom.', en: 'That was when the very first dinosaurs came.' }, jurassic: { sv: 'Det var i mitten, mellan de första dinosaurierna och de sista.', en: 'That was in the middle, between the first dinosaurs and the last.' }, cretaceous: { sv: 'Perioden slutade när asteroiden slog ned.', en: 'The period ended when the asteroid hit.' } }[d.period];
  return build(rand, {
    kind: 'period', key: `period ${d.id}`, ask: [[name(d)], ['when-live']], said: [[name(d)], [part(d, 'time')]], second, prompt: { sv: `När levde ${d.name}?`, en: `When did ${d.name} live?` }, show: { animal: d.id },
    why: both((l) => l === 'sv' ? `${d.name} levde för ungefär ${years(l, midMya(d))} miljoner år sedan, under ${periodName(l, d.period).toLowerCase()}.` : `${d.name} lived about ${years(l, midMya(d))} million years ago, in the ${periodName(l, d.period)}.`),
    proof: { times: [d.id] },
  }, { text: both((l) => periodName(l, d.period)) }, PERIODS.filter((p) => p !== d.period).map((p) => ({ text: both((l) => periodName(l, p)), clue })));
}

/** What does the name mean? The other answers belong to other animals the child has. */
function meaning({ rand, open, wrongs }: Deal): Question | null {
  const [d, ...rest] = shuffle(rand, open.filter((x) => !x.named));
  const wrong: Dino[] = [];
  for (const x of rest) if (wrong.length < wrongs && [d!, ...wrong].every((y) => y.meaning.sv !== x.meaning.sv && y.meaning.en !== x.meaning.en)) wrong.push(x);
  if (!d || wrong.length < 2) return null;
  return build(rand, {
    kind: 'meaning', key: `meaning ${d.id}`, ask: [[name(d)], ['what-name-means']], prompt: { sv: `Vad betyder ${d.name}?`, en: `What does ${d.name} mean?` }, show: { animal: d.id },
    why: { sv: `${d.name} betyder ”${d.meaning.sv}”.`, en: `${d.name} means “${d.meaning.en}”.` }, proof: { trio: [{ id: d.id }] },
  }, { text: d.meaning }, wrong.map((x) => ({ text: x.meaning, clue: { sv: `Det är ${x.name} som betyder så.`, en: `That is what ${x.name} means.` } })));
}

const years = (l: Lang, mya: number): string => num(l, Math.round(mya));
const placeIn = (l: Lang, d: string): string => (l === 'en' ? d.replace(/(the )?USA/gi, 'the USA').replace('The N', 'the N') : d);

type Claimed = { text: L; clue: L };
const WHERE: Claimed = { text: { sv: 'Var den har hittats', en: 'Where it was found' }, clue: { sv: 'Det vet de som grävde fram fossilen.', en: 'The people who dug up the fossils know that.' } };
const WHEN: Claimed = { text: { sv: 'Ungefär när den levde', en: 'Roughly when it lived' }, clue: { sv: 'Det ser man på stenen runt fossilen.', en: 'The rock around the fossils shows that.' } };
const SOUND: Claimed = { text: { sv: 'Hur den lät', en: 'What it sounded like' }, clue: { sv: 'Ljud blir inte kvar i sten.', en: 'Sounds do not stay behind in stone.' } };
const COLOUR: L = { sv: 'Vilken färg den hade', en: 'What colour it was' };

/** The other animals the claims about each one name. */
const NAMED = new Map(Object.keys(CLAIMS).map((id) => {
  const d = DINOS.find((x) => x.id === id)!;
  return [id, DINOS.filter((x) => x !== d && ([0, 1] as const).some((i) => claim(d, i).clue.sv.includes(x.name)))] as const;
}));

/** Do we know or do we guess? Each card has its own of both (src/know.ts), and the colour is known for a few: what can be told is never the same things every time. */
function know({ rand, open, seen, wrongs }: Deal): Question | null {
  const trace = (d: Dino): boolean => d.colour === 'known';
  const traced = seen.filter((d) => trace(d) && !d.colourDisputed);
  const plain = shuffle(rand, seen.filter((d) => !trace(d) && !d.colourDisputed)).slice(0, wrongs);
  const noTrace = (d: Dino): L => ({ sv: `Ingen har hittat färgspår hos ${d.name}.`, en: `Nobody has found traces of colour in ${d.name}.` });
  if (traced.length && plain.length > 1 && rand() < 0.35) {
    const d = one(rand, traced)!;
    return build(rand, {
      kind: 'know', key: `trace ${d.id}`, say: 'colour-trace', said: [[name(d)], [part(d, 'colour')]], prompt: { sv: 'Vems färg har forskare hittat spår av?', en: 'Whose colour have scientists found traces of?' },
      why: { sv: `I fossil av ${d.name} finns spår av färg kvar. För de flesta djur är färgen en gissning.`, en: `Fossils of ${d.name} still hold traces of colour. For most animals the colour is a guess.` }, proof: { know: d.id, sure: [COLOUR, WHERE.text, WHEN.text], guess: [SOUND.text] },
    }, { dino: d.id }, plain.map((x) => ({ dino: x.id, clue: noTrace(x) })));
  }
  // Not where a sentence names an animal the child has yet to win.
  const d = one(rand, open.filter((x) => NAMED.get(x.id)?.every((y) => open.includes(y))));
  if (!d) return null;
  const [fact, guess] = [claim(d, 0), claim(d, 1)];
  const colour: Claimed = { text: COLOUR, clue: trace(d) ? { sv: `Hos ${d.name} har forskare hittat spår av färg.`, en: `Scientists have found traces of colour in ${d.name}.` } : noTrace(d) };
  // The card's own first, then the ones that are the same for every animal.
  const sure = [...(trace(d) ? shuffle(rand, [fact, colour]) : [fact]), ...shuffle(rand, [WHERE, WHEN])];
  const guesses = [guess, ...shuffle(rand, trace(d) || d.colourDisputed ? [SOUND] : [SOUND, colour])];
  const asksKnown = rand() < 0.5;
  const [right, wrong] = asksKnown ? [sure[0]!, guesses.slice(0, wrongs)] : [guess, [sure[0]!, ...sure.slice(trace(d) ? 2 : 1)].slice(0, wrongs)];
  const sides = (known: boolean): L[] => (known === asksKnown ? [right] : wrong.slice(0, 2)).map((o) => o.text); // two are what fits on a small phone
  return build(rand, {
    kind: 'know', key: `${asksKnown ? 'know' : 'guess'} ${d.id}`, ask: [[name(d)], [asksKnown ? 'know-one' : 'know-guess']], show: { animal: d.id },
    prompt: asksKnown ? { sv: `Vet vi eller gissar vi? En sak vet forskare om ${d.name}. Vilken?`, en: `Do we know or guess? Scientists know one of these about ${d.name}. Which?` }
      : { sv: `Vet vi eller gissar vi? En sak om ${d.name} är en gissning. Vilken?`, en: `Do we know or guess? One of these is a guess about ${d.name}. Which?` },
    why: right.clue, ...(right === colour && { said: [[name(d)], [part(d, 'colour')]] }), proof: { know: d.id, sure: sides(true), guess: sides(false) },
  }, right, wrong);
}

/** Million years that must lie between two animals before the game says one came first: the dates are rounded. */
const CLEAR_GAP = 5;

/** Who lived first? The right one was gone at least CLEAR_GAP million years before the others came. */
function first({ rand, seen, rung }: Deal): Question | null {
  const before = (d: Dino): Dino[] => seen.filter((x) => d.toMya - x.fromMya >= CLEAR_GAP);
  const right = one(rand, seen.filter((d) => before(d).length > 1));
  if (!right) return null;
  // Higher up the ones that came soonest after it, still two: a fourth animal does not fit in the explanation on a low phone.
  const wrong = shuffle(rand, rung ? before(right).sort((a, b) => b.fromMya - a.fromMya).slice(0, 5) : before(right)).slice(0, 2);
  return build(rand, {
    kind: 'first', key: `first ${right.id}`, prompt: { sv: 'Vem levde först?', en: 'Who lived first?' }, say: 'who-first', said: [[name(right)], [part(right, 'time')]],
    why: both((l) => l === 'sv' ? `${right.name} levde först, för ungefär ${years(l, midMya(right))} miljoner år sedan.` : `${right.name} lived first, about ${years(l, midMya(right))} million years ago.`),
    proof: { times: [right, ...wrong.sort((a, b) => midMya(b) - midMya(a))].map((d) => d.id) },
  }, { dino: right.id }, wrong.map((d) => ({
    dino: d.id,
    clue: both((l) => l === 'sv' ? `${d.name} levde för ungefär ${years(l, midMya(d))} miljoner år sedan. Någon levde ännu tidigare.` : `${d.name} lived about ${years(l, midMya(d))} million years ago. Someone lived even earlier.`),
  })));
}

const places = (d: Dino): string[] => d.found.en.replace(/^The /, '').split(/, | and /);
/** The place both were found in, in both languages: the two lists are in the same order. */
function sharedPlace(a: Dino, b: Dino): L | undefined {
  const i = places(a).findIndex((p) => places(b).includes(p));
  return i < 0 ? undefined : { sv: a.found.sv.split(/, | och /)[i]!, en: placeIn('en', places(a)[i]!) };
}

/** Could they have met? Yes only for two that lived at the same time and were found in the same country, both of the sea or neither; no only with a clear gap in time. */
function meet({ rand, open }: Deal): Question | null {
  const all = shuffle(rand, open);
  const yes = rand() < 0.5;
  for (const a of all) for (const b of all) {
    if (a === b) continue;
    const [from, to] = [Math.min(a.fromMya, b.fromMya), Math.max(a.toMya, b.toMya)];
    const place = sharedPlace(a, b);
    if (yes ? !place || from - to < 1 || (a.group === 'marine') !== (b.group === 'marine') : a.toMya - b.fromMya < CLEAR_GAP && b.toMya - a.fromMya < CLEAR_GAP) continue;
    const [older, younger] = a.fromMya > b.fromMya ? [a, b] : [b, a];
    const span = (l: Lang, d: Dino): string => (d.fromMya === d.toMya ? num(l, d.fromMya) : `${num(l, d.fromMya)} ${l === 'sv' ? 'till' : 'to'} ${num(l, d.toMya)}`);
    const clue: L = both((l) => l === 'sv' ? `${a.name} levde för ${span(l, a)} miljoner år sedan, ${b.name} för ${span(l, b)}.` : `${a.name} lived ${span(l, a)} million years ago, ${b.name} ${span(l, b)}.`);
    const at = Math.floor(from) >= to ? Math.floor(from) : from;
    const gap = Math.floor(older.toMya - younger.fromMya);
    const met: Option = { text: { sv: 'Ja, de levde samtidigt', en: 'Yes, they lived at the same time' }, clue };
    const no = (d: Dino): Option => ({ text: { sv: `Nej, ${d.name} levde tidigare`, en: `No, ${d.name} lived earlier` }, clue });
    return build(rand, {
      kind: 'meet', key: `meet ${[a.id, b.id].sort().join(' ')}`, ask: [[name(a), 'and', name(b)], ['could-meet']], said: [older, younger].flatMap((d) => [[name(d)], [part(d, 'time')]]), second: { sv: 'Störst tal är längst sedan. Har de något år gemensamt?', en: 'The biggest number is longest ago. Do they share any years?' }, show: { pair: [a.id, b.id] },
      prompt: { sv: `Kunde ${a.name} och ${b.name} ha träffats?`, en: `Could ${a.name} and ${b.name} have met?` },
      why: yes
        ? both((l) => l === 'sv' ? `Ja, kanske! Båda levde för ${num(l, at)} miljoner år sedan och har hittats i ${place![l]}.` : `Yes, maybe! Both lived ${num(l, at)} million years ago and were found in ${place![l]}.`)
        : both((l) => l === 'sv' ? `Nej, det gick minst ${num(l, gap)} miljoner år mellan dem.` : `No, there were at least ${num(l, gap)} million years between them.`),
      proof: { times: [older.id, younger.id] },
    }, yes ? met : no(older), yes ? [no(a), no(b)] : [met, no(younger)]);
  }
  return null;
}

/** The five questions of a round, easy to hard: what each step may ask. A kind named twice comes twice as often. */
export const PLAN: Record<Level, readonly (readonly Kind[])[]> = {
  small: [['count', 'silhouette'], ['eats', 'dig', 'silhouette'], ['baby', 'dig', 'eats'], ['count', 'baby', 'eats'], ['add', 'dig', 'baby']],
  mid: [['silhouette', 'eats'], ['math', 'baby', 'size'], ['eats', 'size', 'baby'], ['math', 'odd', 'size'], ['math', 'silhouette', 'odd']],
  big: [['diet', 'odd', 'size', 'period'], ['meaning', 'times', 'measure', 'odd'], ['first', 'measure', 'meaning'], ['meet', 'measure', 'know', 'times', 'silhouette'], ['meet', 'first', 'measure']],
};

/** From rung 3 on. Every round has a few of the new kinds in it, later more of them. */
const PLAN_ON: Record<3 | 4 | 5, readonly (readonly Kind[])[]> = {
  3: [['diet', 'period', 'meaning', 'size'], ['missing'], ['know', 'meet', 'first'], ['line', 'sort'], ['measure', 'missing']],
  4: [['meaning', 'period', 'size', 'silhouette'], ['missing', 'find'], ['line', 'sort'], ['meet', 'know', 'first'], ['steps']],
  5: [['find', 'missing'], ['line', 'sort'], ['steps'], ['meet', 'know', 'first', 'find'], ['line', 'sort', 'steps']],
};

/** The child counts as more used to the numbers once this many cards are won. */
export const LATER_AFTER = 3;

/** One question for a step of the round, about the child's own open cards, and not of the kind asked last while there is another. `used`: the kinds of this round, the last one last; from 8 years none comes twice while there is another. `only`: of that kind if it can be made. `rung`: only from 8 years. */
export function drawQuestion(level: Level, rand: Rand, open: readonly Dino[], withImage: readonly string[], step: number, later: boolean, used: readonly Kind[] = [], only?: Kind, rung: Rung = 0): Question {
  const not = used.at(-1);
  const deal: Deal = { rand, open, seen: open.filter((d) => withImage.includes(d.id)), step: Math.min(WINS_NEEDED - 1, step + rung), later, rung, wrongs: rung ? 3 : 2 };
  const typed = (q: Question): Question => (rung > 1 && SKILL[q.kind] === 'tables' ? { ...q, typed: true } : q);
  const make: Record<Kind, () => Question | null> = {
    count: () => count(deal), add: () => add(deal), math: () => math(deal), times: () => times(deal), measure: () => measure(deal),
    silhouette: () => who('silhouette', deal, level === 'big'), dig: () => who('dig', deal, false),
    baby: () => baby(deal), eats: () => eats(deal, level === 'small'), size: () => size(deal, level === 'big'), odd: () => odd(deal),
    diet: () => diet(deal), period: () => period(deal), meaning: () => meaning(deal), know: () => know(deal), first: () => first(deal), meet: () => meet(deal),
    line: () => ordered(deal, 'line'), sort: () => ordered(deal, 'sort'), missing: () => missing(deal), steps: () => steps(deal), find: () => find(deal),
  };
  const plan = level === 'big' && rung > 2 ? PLAN_ON[rung as 3 | 4 | 5] : PLAN[level];
  const kinds = shuffle(rand, plan[step]!);
  if (level === 'big') kinds.sort((a, b) => Number(used.includes(a)) - Number(used.includes(b)));
  for (const kind of only ? [only] : kinds) {
    const q = kind === not ? null : make[kind]();
    if (q) return typed(q);
  }
  // No pictures yet, or too few cards: numbers always work.
  const spare: readonly Kind[] = level === 'small' ? ['count', 'add'] : level === 'mid' ? ['math'] : ['times', 'measure'];
  return typed(make[spare.find((k) => k !== not) ?? spare[0]!]()!);
}

/** Kept from round to round and saved (src/state.ts): with the first eight cards the same few came back every time. */
export const REMEMBERED = 40;

/** Draws until the question is not among the last ones asked, and remembers it. When all are used up, the one asked longest ago comes back. */
export function freshQuestion(asked: string[], draw: () => Question): Question {
  // "Do we know or guess" has many cards to ask about, and would fill in wherever the others have run out: about every third round at most.
  const soon = ({ kind }: Question): boolean => kind === 'know' && asked.slice(-14).some((key) => /^(know|guess|trace) /.test(key));
  let best = draw();
  for (let tries = 0; tries < 60 && (asked.includes(best.key) || soon(best)); tries++) {
    const q = draw();
    if (soon(q)) continue;
    if (soon(best) || asked.lastIndexOf(q.key) < asked.lastIndexOf(best.key)) best = q;
  }
  asked.push(best.key);
  if (asked.length > REMEMBERED) asked.shift();
  return best;
}

/** Instead of a question missed twice: one of the same kind, a step easier, or when the child has met them all an easier one of another kind. */
export function swapQuestion(asked: string[], missed: Question, draw: (used?: readonly Kind[], only?: Kind) => Question): Question {
  const met = [...asked, missed.key];
  const other = freshQuestion(asked, () => draw(undefined, missed.kind));
  return met.includes(other.key) ? freshQuestion(asked, () => draw([missed.kind])) : other;
}

/** The stone over a dig question, as a coarse grid: a finger clears the cells around it, and the animal is dug out when most are gone. */
export const DIG_COLS = 8;
export const DIG_ROWS = 6;

/** Clears the cells whose centre lies within one cell of the point. `x` and `y` are fractions of the stone's width and height. */
export function digAt(cleared: Set<number>, x: number, y: number): void {
  for (let row = 0; row < DIG_ROWS; row++) {
    for (let col = 0; col < DIG_COLS; col++) {
      if (Math.hypot(x * DIG_COLS - (col + 0.5), y * DIG_ROWS - (row + 0.5)) <= 1) cleared.add(row * DIG_COLS + col);
    }
  }
}

/** Dug out at 60 %: enough to see who it is, without making a small child scrape every corner. */
export const dugOut = (cleared: ReadonlySet<number>): boolean => cleared.size >= 0.6 * DIG_COLS * DIG_ROWS;
