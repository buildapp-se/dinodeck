import { shuffle } from './challenge.ts';
import type { Dino } from './dinos.ts';
import { FOODS, eats, type Food } from './feed.ts';

/** No water to run in: the backdrops are all on land. */
export const canRun = (d: Pick<Dino, 'group'>): boolean => d.group !== 'marine';

/** What it finds on the way: the first food its card says it eats. */
export function foodFor(d: Pick<Dino, 'id' | 'diet' | 'group'>): Food {
  const food = FOODS.find((f) => eats(d, f));
  if (!food) throw new Error(`${d.id} eats nothing`);
  return food;
}

/** Pieces of food in a run. */
export const GOAL = 7;
/** One jump on land, from the tap to the landing. */
export const JUMP_MS = 950;
/** How high the high food hangs over the mouth, and how near in height a mouth must come. Heights are shares of a jump, so every animal reaches it with a jump and none without. */
export const HIGH = 0.8;
export const REACH = 0.35;
/** Food for a jump in the air: over the top of one jump, but that one just touches it, so nobody has to manage two. */
export const TOP = 1.2;
/** As high as two jumps go. */
export const CEILING = 1.4;
/** The river is this long to run through. */
export const RIVER_MS = 1500;
const MUD_MS = 170;
const MUD_H = 0.12;
/** A log is hopped over this long before its middle, by one who is lower than this. */
const LOG_MS = 260;
const LOG_H = 0.2;
/** How high over the mouth of one on the ground a piece hangs. */
export const heightOf = (i: Pick<Item, 'kind'>): number => (i.kind === 'gold' ? GOLD : i.kind === 'top' ? TOP : i.kind === 'high' ? HIGH : 0);
/** The golden piece hangs over what is in the way. It is not needed: only a jump that is at its top just there gets it. */
const GOLD = 1.05;
const GOLD_H = 0.88;
const GOLD_MS = 45;
/** And only one that was waited for: a press this soon after another is hammering. */
const NEAT_MS = 700;
const GAP: readonly [number, number] = [2100, 2700];
const AHEAD_MS = 8000;
const BEHIND_MS = 4000;

export type Kind = 'low' | 'high' | 'top' | 'mud' | 'log' | 'river' | 'gold';
const isFood = (i: Item): boolean => i.kind === 'low' || i.kind === 'high' || i.kind === 'top';
/** What there is in a run besides food and puddles. `friend` runs along, `double`: one more jump in the air. */
export interface Extras { log?: boolean; river?: boolean; double?: boolean; friend?: boolean }
/** The first runs: each has one new thing. Then they are mixed, always with a friend or a jump in the air. */
const FIRST: readonly Extras[] = [{}, { log: true }, { friend: true, log: true }, { river: true }, { double: true, friend: true }];
export function planRun(n: number, rnd: () => number): Extras {
  const double = rnd() < 0.5;
  return FIRST[n] ?? { log: n % 2 === 0, river: n % 2 === 1, double, friend: !double || rnd() < 0.5 };
}
export interface Item {
  kind: Kind;
  /** When it reaches the animal, in ms of running. Times and not pixels, so a turned screen changes nothing. */
  at: number;
  done?: true;
  /** Food that went by uneaten. */
  lost?: true;
}
export interface Run {
  /** Ms run so far. */
  now: number;
  /** Height over the ground as a share of a jump, and its speed per ms. */
  h: number;
  v: number;
  eaten: number;
  /** Pieces that went by. Each makes the next ones easier to catch, for one who has jumped: nobody has to run long. */
  missed: number;
  /** The child has jumped: from then on there is more up high. */
  jumped: boolean;
  items: Item[];
  bag: Kind[];
  has: Extras;
  /** It has used its jump in the air, in this jump and ever. */
  twice: boolean;
  doubled: boolean;
  flies: boolean;
  /** Ms played, when the last press came, and whether this jump was waited for. */
  clock: number;
  pressed: number;
  neat: boolean;
  /** Ms of running before and after the mouth in which food is caught: the view sets it to what touches the head in the picture. */
  near: readonly [number, number];
  random: () => number;
}

/** Adds what comes next. Dealt from a bag with one thing in the way in it: mostly high food for one who jumps, mostly low for one who only watches, so that run ends too. */
function fill(run: Run): void {
  const { log, river, double } = run.has;
  const ends = (): Item => run.items.filter((i) => i.kind !== 'gold').at(-1)!;
  for (let last = ends(); last.at < run.now + AHEAD_MS; last = ends()) {
    if (!run.bag.length) {
      const way = (['log', 'river'] as const).filter((k) => run.has[k]);
      const block: Kind = way.length && run.random() < 0.75 ? way[Math.floor(run.random() * way.length)]! : 'mud';
      run.bag = shuffle(run.random, run.jumped ? ['low', 'low', 'high', double ? 'top' : 'high', 'high', block] : ['low', 'low', 'low', 'high', block]);
      // What is new in this run comes at once.
      if (run.items.length === 2) run.bag = [...(log || river ? run.bag.filter((k) => k !== block) : run.bag), ...(log ? ['log' as const] : river ? ['river' as const] : double ? ['top' as const] : [])];
      // And what is in the way comes before the last piece, with its gold over it.
      if (run.items.length === 2 && run.bag[0] === block) run.bag.splice(2, 0, run.bag.shift()!);
    }
    const kind = run.bag.pop()!;
    const gap = GAP[0] + run.random() * (GAP[1] - GAP[0]) + (kind === 'river' || last.kind === 'river' ? RIVER_MS / 2 - 150 : 0);
    run.items.push({ kind, at: last.at + gap });
    if (kind === 'mud' || kind === 'log' || kind === 'river') run.items.push({ kind: 'gold', at: last.at + gap });
  }
}

/** The first piece is eaten just by running: that shows what the game is about. The second hangs high: there the jump is taught. */
export function newRun(flies: boolean, random: () => number, has: Extras = {}): Run {
  const run: Run = { now: 0, h: 0, v: 0, eaten: 0, missed: 0, jumped: false, items: [{ kind: 'low', at: 2200 }, { kind: 'high', at: 4600 }], bag: [], has, twice: false, doubled: false, flies, clock: 0, pressed: -NEAT_MS, neat: false, near: [160, 160], random };
  fill(run);
  return run;
}

const PUSH = 4 / JUMP_MS;
/** False in mid-air: only wings can push off there, and in some runs one more jump. */
export function jump(run: Run): boolean {
  const again = run.h > 0 && !run.flies;
  const waited = run.clock - run.pressed >= NEAT_MS;
  run.pressed = run.clock;
  if (again && (!run.has.double || run.twice)) { run.neat = false; return false; }
  if (!again) run.neat = waited;
  if (run.h > 0) { run.twice = true; run.doubled ||= !!run.has.double; }
  run.jumped = true;
  run.v = (run.flies ? 0.7 : again ? 0.85 : 1) * PUSH + (again ? 0.6 * Math.max(0, run.v) : 0); // never lower than one jump, however early the second comes
  return true;
}

/** In the water, or over it. */
export const overRiver = (run: Run): boolean => run.items.some((i) => i.kind === 'river' && Math.abs(i.at - run.now) < RIVER_MS / 2);

/** Ms of running left to the first high food, while nobody has jumped yet, or to the first at the top, while nobody has jumped in the air: the time to show how. */
export function lesson(run: Run): { item: Item; left: number } | null {
  const kind = !run.jumped ? 'high' : run.has.double && !run.doubled ? 'top' : null;
  const item = run.items.find((i) => i.kind === kind && !i.done && i.at > run.now);
  return item ? { item, left: item.at - run.now } : null;
}

/** The puddles and logs it has got over since `before`, with dry feet and without touching. */
export const cleared = (run: Run, before: number): Item[] => run.items.filter((i) => (i.kind === 'mud' || i.kind === 'log') && !i.done && i.at + MUD_MS > before && i.at + MUD_MS <= run.now);

/** Moves on by `dt` ms and says what the animal met. `pace` slows the running, never the fall. */
export function step(run: Run, dt: number, pace = 1): Item[] {
  dt = Math.min(50, Math.max(0, dt)); // a tab that was hidden goes on where it was
  run.now += dt * pace;
  run.clock += dt;
  if (run.h > 0 || run.v > 0) {
    const g = (run.flies ? 0.5 : 1) * (8 / JUMP_MS ** 2); // wings glide down
    run.h += run.v * dt - (g * dt * dt) / 2;
    run.v -= g * dt;
    const most = run.has.double ? CEILING : 1;
    if (run.h >= most) Object.assign(run, { h: most, v: Math.min(0, run.v) });
    if (run.h <= 0) Object.assign(run, { h: 0, v: 0, twice: false });
  }
  run.items = run.items.filter((i) => i.at > run.now - BEHIND_MS);
  fill(run);
  if (run.eaten >= GOAL) return [];
  for (const i of run.items) if (isFood(i) && !i.done && !i.lost && run.now - i.at > run.near[1]) { i.lost = true; run.missed++; }
  const reach = REACH + (run.jumped ? 0.5 * run.missed : 0);
  const away = (i: Item): number => Math.abs(i.at - run.now);
  const met = run.items.filter((i) => !i.done && (
    i.kind === 'gold' ? run.neat && away(i) <= GOLD_MS && run.h > GOLD_H
    : i.kind === 'mud' ? away(i) <= MUD_MS && run.h < MUD_H
    : i.kind === 'river' ? away(i) < RIVER_MS / 2 && run.h < MUD_H
    : i.kind === 'log' ? i.at - run.now < LOG_MS && run.now < i.at && run.h < LOG_H && run.v <= 0
    : i.at - run.now <= run.near[0] && run.now - i.at <= run.near[1] && heightOf(i) - run.h <= reach && run.h - heightOf(i) <= (i.kind === 'low' ? reach : CEILING - HIGH))); // one that jumps twice for it is not too high
  for (const i of met) {
    take(run, i);
    if (i.kind === 'log') run.v = 0.68 * PUSH * (run.flies ? 0.7 : 1); // nobody falls: it hops over by itself
  }
  return met;
}

function take(run: Run, item: Item): void {
  item.done = true;
  if (isFood(item)) run.eaten++;
}

/** Without motion (the device asks for that): one tap, one piece, and the run stands just before the next. */
export function hopTo(run: Run): Item {
  const isNext = (i: Item): boolean => !i.done && isFood(i) && i.at > run.now;
  const item = run.items.find(isNext)!;
  take(run, item);
  run.now = item.at;
  fill(run);
  run.now = run.items.find(isNext)!.at - 900;
  run.items = run.items.filter((i) => !i.done && i.at > run.now); // the puddles on the way are passed as well
  return item;
}
