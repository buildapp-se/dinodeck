import type { Diet, Dino, L, Period } from './dinos.ts';
import { BABIES } from './babies.ts';
import { dietName, periodName } from './text.ts';

/** small = 3 to 5 years, mid = 6 to 7, big = 8 to 10. */
export type Level = 'small' | 'mid' | 'big';
export const LEVELS: readonly Level[] = ['small', 'mid', 'big'];
export const WINS_NEEDED = 5;

export type Option = { text: L } | { dino: string };

export interface Question {
  kind: 'count' | 'add' | 'math' | 'silhouette' | 'dig' | 'fact' | 'baby' | 'eats' | 'size';
  prompt: L;
  /** Things to count, two groups to add, the id of the animal shown as a dark shape, or the id of the one whose line drawing lies under stone. */
  show?: { n: number } | { add: [number, number] } | { silhouette: string } | { dig: string } | { baby: string } | { food: 'meat' | 'plants' };
  /** The read-aloud clip, public/audio/prompt-<say>-<lang>.mp3, for questions a non-reader gets. */
  say?: 'count' | 'who' | 'longest' | 'baby' | 'meat' | 'plants';
  options: Option[];
  answer: number;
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

const same = (s: string): L => ({ sv: s, en: s });

/** The right answer plus `wrong` as shuffled options. */
function build(rand: Rand, q: Omit<Question, 'options' | 'answer'>, right: Option, wrong: Option[]): Question {
  const options = shuffle(rand, [right, ...wrong]);
  return { ...q, options, answer: options.indexOf(right) };
}

function numberQuestion(rand: Rand, q: Omit<Question, 'options' | 'answer'>, value: number): Question {
  const wrong = new Set<number>();
  while (wrong.size < 2) {
    const n = value + int(rand, -3, 3);
    if (n !== value && n >= 0) wrong.add(n);
  }
  return build(rand, q, { text: same(String(value)) }, [...wrong].map((n) => ({ text: same(String(n)) })));
}

// Addition for 3 to 5 years: two groups with a plus between, the total at most 5.
// The child can still count them one by one; the groups teach that 2 and 3 make 5.
function add(rand: Rand): Question {
  const a = int(rand, 1, 4);
  const b = int(rand, 1, 5 - a);
  return numberQuestion(
    rand,
    { kind: 'add', prompt: { sv: 'Hur många dinosaurier?', en: 'How many dinosaurs?' }, show: { add: [a, b] }, say: 'count' },
    a + b,
  );
}

function count(rand: Rand, level: Level): Question {
  const n = int(rand, 1, level === 'small' ? 5 : 9);
  return numberQuestion(
    rand,
    { kind: 'count', prompt: { sv: 'Hur många dinosaurier?', en: 'How many dinosaurs?' }, show: { n }, say: 'count' },
    n,
  );
}

function math(rand: Rand, level: Level): Question {
  let text: string;
  let value: number;
  if (level === 'big') {
    const a = int(rand, 2, 10);
    const b = int(rand, 2, 10);
    text = `${a} × ${b}`;
    value = a * b;
  } else if (rand() < 0.5) {
    const a = int(rand, 1, 10);
    const b = int(rand, 1, 10);
    text = `${a} + ${b}`;
    value = a + b;
  } else {
    const a = int(rand, 2, 20);
    const b = int(rand, 1, a);
    text = `${a} − ${b}`;
    value = a - b;
  }
  return numberQuestion(rand, { kind: 'math', prompt: same(`${text} = ?`) }, value);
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

function silhouette(rand: Rand, pool: readonly Dino[], kind: 'silhouette' | 'dig' = 'silhouette'): Question {
  const right = pool[int(rand, 0, pool.length - 1)]!;
  // Wrong options with another body shape first, so the dark shape stands apart from them;
  // a look-alike of the right one only when nothing else is left.
  const rest = shuffle(rand, pool.filter((d) => d !== right));
  const rank = (d: Dino): number => d.group !== right.group ? 0 : LOOKALIKES.some((g) => g.includes(d.id) && g.includes(right.id)) ? 2 : 1;
  const wrong = [0, 1, 2].flatMap((n) => rest.filter((d) => rank(d) === n)).slice(0, 2);
  return build(
    rand,
    { kind, prompt: { sv: 'Vilken dinosaurie är det?', en: 'Who is it?' }, show: kind === 'dig' ? { dig: right.id } : { silhouette: right.id }, say: 'who' },
    { dino: right.id },
    wrong.map((d) => ({ dino: d.id })),
  );
}

const DIETS: readonly Diet[] = ['carnivore', 'herbivore', 'piscivore', 'omnivore'];
const PERIODS: readonly Period[] = ['triassic', 'jurassic', 'cretaceous'];
const label = (f: (lang: 'sv' | 'en') => string): L => ({ sv: f('sv'), en: f('en') });

function fact(rand: Rand, target: Dino, dinos: readonly Dino[]): Question {
  const type = int(rand, 0, 2);
  if (type === 0) {
    const meat: readonly Diet[] = ['carnivore', 'piscivore'];
    const wrong = shuffle(rand, DIETS.filter((d) => d !== target.diet && !(meat.includes(d) && meat.includes(target.diet)))).slice(0, 2);
    return build(
      rand,
      { kind: 'fact', prompt: { sv: `Vad åt ${target.name}?`, en: `What did ${target.name} eat?` } },
      { text: label((l) => dietName(l, target.diet)) },
      wrong.map((d) => ({ text: label((l) => dietName(l, d)) })),
    );
  }
  if (type === 1) {
    return build(
      rand,
      { kind: 'fact', prompt: { sv: `När levde ${target.name}?`, en: `When did ${target.name} live?` } },
      { text: label((l) => periodName(l, target.period)) },
      PERIODS.filter((p) => p !== target.period).map((p) => ({ text: label((l) => periodName(l, p)) })),
    );
  }
  // Longest of three. Wingspans are not body lengths, so those animals sit this one out,
  // and near-ties are skipped: the sizes are estimates, a 10 % gap must separate first from second.
  const pool = dinos.filter((d) => !d.wingspan);
  for (let tries = 0; tries < 20; tries++) {
    const three = shuffle(rand, pool).slice(0, 3).sort((a, b) => b.lengthM - a.lengthM) as [Dino, Dino, Dino];
    if (three[0].lengthM < three[1].lengthM * 1.1) continue;
    return build(
      rand,
      { kind: 'fact', prompt: { sv: 'Vilken var längst?', en: 'Which one was longest?' }, say: 'longest' },
      { text: same(three[0].name) },
      [{ text: same(three[1].name) }, { text: same(three[2].name) }],
    );
  }
  return fact(rand, target, dinos); // ponytail: reroll the type; 20 misses in a row needs a catalog of near-equal lengths
}

/**
 * One question for the level. `withImage` lists the ids of the animals whose picture exists:
 * silhouette questions need three of them and are left out until then.
 */
export function makeQuestion(
  level: Level,
  rand: Rand,
  target: Dino,
  dinos: readonly Dino[],
  withImage: readonly string[],
): Question {
  const pool = dinos.filter((d) => withImage.includes(d.id));
  // Silhouettes on every level once three pictures exist; a third of the questions at 8 to 10.
  // The youngest also dig: a third each of digging, dark shapes and counting.
  if (pool.length >= 3) {
    const r = rand();
    if (r < (level === 'mid' ? 0.5 : 1 / 3)) return silhouette(rand, pool);
    if (level === 'small' && r < 2 / 3) return silhouette(rand, pool, 'dig');
  }
  if (level === 'big') return rand() < 0.5 ? math(rand, level) : fact(rand, target, dinos);
  if (level === 'small') return rand() < 0.5 ? add(rand) : count(rand, level);
  return math(rand, level);
}

const pick = (d: Dino): Option => ({ dino: d.id });

/** Whose baby is it? The wrong animals have another body, so a small child can see it. */
function babyQuestion(rand: Rand, pool: readonly Dino[]): Question | null {
  const right = shuffle(rand, pool.filter((d) => d.id in BABIES))[0];
  if (!right) return null;
  const wrong = shuffle(rand, pool.filter((d) => d !== right && !LOOKALIKES.some((g) => g.includes(d.id) && g.includes(right.id)))).slice(0, 2);
  return wrong.length < 2 ? null : build(rand, { kind: 'baby', prompt: { sv: 'Vems unge är det här?', en: 'Whose baby is this?' }, show: { baby: right.id }, say: 'baby' }, pick(right), wrong.map(pick));
}

/** Who ate this? One plant eater among meat eaters or the other way round; those that ate both or fish sit it out. */
function eatsQuestion(rand: Rand, pool: readonly Dino[]): Question | null {
  const food = rand() < 0.5 ? 'plants' : 'meat';
  const [meat, plants] = [shuffle(rand, pool.filter((d) => d.diet === 'carnivore')), shuffle(rand, pool.filter((d) => d.diet === 'herbivore'))];
  const [right, wrong] = food === 'meat' ? [meat[0], plants.slice(0, 2)] : [plants[0], meat.slice(0, 2)];
  if (!right || wrong.length < 2) return null;
  const prompt = food === 'meat' ? { sv: 'Vem åt kött?', en: 'Who ate meat?' } : { sv: 'Vem åt växter?', en: 'Who ate plants?' };
  return build(rand, { kind: 'eats', prompt, show: { food }, say: food }, pick(right), wrong.map(pick));
}

/** Which one was longest, in pictures. At least half as long again as the next, and no wingspans. */
function sizeQuestion(rand: Rand, pool: readonly Dino[]): Question | null {
  for (let tries = 0; tries < 20; tries++) {
    const [a, b, c] = shuffle(rand, pool.filter((d) => !d.wingspan)).slice(0, 3).sort((x, y) => y.lengthM - x.lengthM);
    if (!a || !b || !c) return null;
    if (a.lengthM >= b.lengthM * 1.5) return build(rand, { kind: 'size', prompt: { sv: 'Vilken var längst?', en: 'Which one was longest?' }, say: 'longest' }, pick(a), [pick(b), pick(c)]);
  }
  return null;
}

/** What does the name mean? The other answers belong to other animals. */
function meaningQuestion(rand: Rand, target: Dino, dinos: readonly Dino[]): Question {
  const wrong = shuffle(rand, dinos.filter((d) => d.meaning.sv !== target.meaning.sv && d.meaning.en !== target.meaning.en));
  const other = wrong.find((d) => d.meaning.sv !== wrong[0]!.meaning.sv && d.meaning.en !== wrong[0]!.meaning.en)!;
  return build(rand, { kind: 'fact', prompt: { sv: `Vad betyder ${target.name}?`, en: `What does ${target.name} mean?` } }, { text: target.meaning }, [{ text: wrong[0]!.meaning }, { text: other.meaning }]);
}

/** The dark shape for 8 to 10 years: among its own look-alikes when the child has them, else among its own kind. */
function hardSilhouette(rand: Rand, pool: readonly Dino[]): Question {
  const right = pool[int(rand, 0, pool.length - 1)]!;
  const rank = (d: Dino): number => (LOOKALIKES.some((g) => g.includes(d.id) && g.includes(right.id)) ? 0 : d.group === right.group && d.diet === right.diet ? 1 : 2);
  const wrong = shuffle(rand, pool.filter((d) => d !== right)).sort((a, b) => rank(a) - rank(b)).slice(0, 2);
  return build(rand, { kind: 'silhouette', prompt: { sv: 'Vilken dinosaurie är det?', en: 'Who is it?' }, show: { silhouette: right.id }, say: 'who' }, pick(right), wrong.map(pick));
}

/** What a game asks: half of it about the animals themselves, the rest from makeQuestion. */
export function anyQuestion(level: Level, rand: Rand, target: Dino, dinos: readonly Dino[], withImage: readonly string[]): Question {
  const pool = dinos.filter((d) => withImage.includes(d.id));
  if (pool.length >= 3 && rand() < 0.5) {
    const kinds = level === 'big' ? [() => hardSilhouette(rand, pool), () => sizeQuestion(rand, pool), () => meaningQuestion(rand, target, dinos)]
      : [() => babyQuestion(rand, pool), () => eatsQuestion(rand, pool), ...(level === 'mid' ? [() => sizeQuestion(rand, pool)] : [])];
    const q = kinds[int(rand, 0, kinds.length - 1)]!();
    if (q) return q;
  }
  const q = makeQuestion(level, rand, target, dinos, withImage);
  return level === 'big' && q.kind === 'silhouette' ? hardSilhouette(rand, pool) : q;
}

/** What makes two questions the same to a child: the same animal (dug out or as a shape), the same number to count, the same sum. */
export function questionKey(q: Question): string {
  if (q.show) {
    if ('n' in q.show) return `count ${q.show.n}`;
    if ('add' in q.show) return `add ${[...q.show.add].sort().join(' ')}`;
    if ('baby' in q.show) return `baby ${q.show.baby}`;
    if ('food' in q.show) return `eats ${q.show.food} ${q.options.map((o) => ('text' in o ? o.text.en : o.dino)).sort().join(' ')}`;
    return `who ${'dig' in q.show ? q.show.dig : q.show.silhouette}`;
  }
  // "Which one was longest?" is the same words every time: the three animals tell them apart.
  return q.say === 'longest' ? `longest ${q.options.map((o) => ('text' in o ? o.text.en : o.dino)).sort().join(' ')}` : q.prompt.en;
}

const REMEMBERED = 10;

/** Draws until the question is not among the last ten asked, and remembers it. When all are used up, the one asked longest ago comes back. */
export function freshQuestion(asked: string[], draw: () => Question): Question {
  let best = draw();
  for (let tries = 0; tries < 60 && asked.includes(questionKey(best)); tries++) {
    const q = draw();
    if (asked.lastIndexOf(questionKey(q)) < asked.lastIndexOf(questionKey(best))) best = q;
  }
  asked.push(questionKey(best));
  if (asked.length > REMEMBERED) asked.shift();
  return best;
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
