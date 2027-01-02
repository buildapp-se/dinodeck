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
export const heightOf = (i: Pick<Item, 'kind' | 'high'>): number => (i.kind === 'trail' ? i.high! : i.kind === 'gold' ? GOLD : i.kind === 'top' ? TOP : i.kind === 'high' ? HIGH : 0);
/** The golden piece hangs over what is in the way. It is not needed: only a jump that is at its top just there gets it. */
const GOLD = 1.05;
const GOLD_H = 0.88;
const GOLD_MS = 45;
/** And only one that was waited for: a press this soon after another is hammering. */
const NEAT_MS = 1100;
/** A trail hangs along one jump (or a double one), and this much of it is a whole one: for the child who wants more than food. Nothing is lost without it. */
const TRAIL = [0.2, 0.35, 0.5, 0.65, 0.8] as const;
export const WHOLE = 4;
const TRAIL_MS = 90;
const TRAIL_H = 0.3;
/** Ms between two things, at least and at most, and at most in a run that has a trail as well: it must not be longer for that. */
const GAP = [2100, 2700, 2300] as const;
const AHEAD_MS = 8000;
/** Nothing further off than this is in the picture. */
const SIGHT_MS = 4500;
const BEHIND_MS = 4000;

export type Kind = 'low' | 'high' | 'top' | 'mud' | 'log' | 'river' | 'gold' | 'trail';
const isFood = (i: Item): boolean => i.kind === 'low' || i.kind === 'high' || i.kind === 'top';
/** What there is in a run besides food and puddles. `friend` runs along, `double`: one more jump in the air, `trail`: golden flowers along a jump. */
export interface Extras { trail?: boolean; log?: boolean; river?: boolean; double?: boolean; friend?: boolean }
/** The first runs: each has one new thing. Then they are mixed, always with a friend or a jump in the air. */
const FIRST: readonly Extras[] = [{}, { trail: true }, { trail: true, log: true }, { trail: true, friend: true, log: true }, { trail: true, river: true }, { trail: true, double: true, friend: true }];
export function planRun(n: number, rnd: () => number): Extras {
  const double = rnd() < 0.5;
  return FIRST[n] ?? { trail: true, log: n % 2 === 0, river: n % 2 === 1, double, friend: !double || rnd() < 0.5 };
}
export interface Item {
  kind: Kind;
  /** When it reaches the animal, in ms of running. Times and not pixels, so a turned screen changes nothing. */
  at: number;
  /** For a piece of a trail: its height over the mouth, and the trail it belongs to. */
  high?: number;
  set?: number;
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
  /** Presses in a row that were not waited for. One is no hammering: a jump in the air, or a wing that flaps again. */
  mash: number;
  /** The trail it last caught something of, and how much. */
  trail: { set: number; got: number };
  /** Well-timed jumps in a row, with nothing missed between them: the world goes faster for that one (`hurry`). */
  streak: number;
  /** Ms of running before and after the mouth in which food is caught: the view sets it to what touches the head in the picture. */
  near: readonly [number, number];
  random: () => number;
}

/** When the pieces of a trail come, counted from its middle, and how high they hang: as the animal itself jumps. */
function arc(run: Run): { off: number; high: number }[] {
  const ghost: Run = { ...run, h: 0, v: 0, twice: false, doubled: false, clock: 0, pressed: -NEAT_MS };
  const path: number[] = [];
  jump(ghost);
  for (let ms = 0; ghost.h > 0 || ghost.v > 0; ms += 10) {
    path.push(ghost.h);
    if (run.has.double && ms === 380) jump(ghost);
    fall(ghost, 10);
  }
  return TRAIL.map((t) => ({ off: (t - 0.5) * path.length * 10, high: path[Math.round(t * path.length)]! }));
}

/** Adds what comes next. Dealt from a bag with one thing in the way in it. */
function fill(run: Run): void {
  const { log, river, double } = run.has;
  const ends = (): Item => run.items.at(run.items.at(-1)!.kind === 'gold' ? -2 : -1)!; // gold hangs over the thing before it
  for (let last = ends(); last.at < run.now + AHEAD_MS; last = ends()) {
    if (!run.bag.length) {
      const way = (['log', 'river'] as const).filter((k) => run.has[k]);
      const block: Kind = way.length && run.random() < 0.75 ? way[Math.floor(run.random() * way.length)]! : 'mud';
      run.bag = shuffle(run.random, ['low', 'low', 'high', double ? 'top' : 'high', 'high', block]);
      // What is new in this run comes at once.
      if (run.items.length === 2) run.bag = [...(log || river ? run.bag.filter((k) => k !== block) : run.bag), ...(log ? ['log' as const] : river ? ['river' as const] : double ? ['top' as const] : [])];
      // And what is in the way comes before the last piece, with its gold over it.
      const late = run.bag.indexOf(block);
      if (run.items.length === 2 && (late === 0 || late === 1)) run.bag.splice(2, 0, ...run.bag.splice(late, 1));
      if (run.items.length === 2 && run.has.trail) run.bag.splice(2, 0, 'trail'); // one in a run, or it gets long
    }
    const kind = run.bag.pop()!;
    const gap = GAP[0] + run.random() * ((run.has.trail ? GAP[2] : GAP[1]) - GAP[0]) + (kind === 'river' || last.kind === 'river' ? RIVER_MS / 2 - 150 : 0);
    if (kind === 'trail') {
      const pieces = arc(run);
      const at = last.at + gap - pieces[0]!.off;
      run.items.push(...pieces.map(({ off, high }): Item => ({ kind, at: at + off, high, set: at })));
      continue;
    }
    run.items.push({ kind, at: last.at + gap });
    if (kind === 'mud' || kind === 'log' || kind === 'river') run.items.push({ kind: 'gold', at: last.at + gap });
  }
}

/** The first piece is eaten just by running: that shows what the game is about. The second hangs high: there the jump is taught. */
export function newRun(flies: boolean, random: () => number, has: Extras = {}): Run {
  const run: Run = { now: 0, h: 0, v: 0, eaten: 0, missed: 0, jumped: false, items: [{ kind: 'low', at: 2200 }, { kind: 'high', at: 4600 }], bag: [], has, twice: false, doubled: false, flies, clock: 0, pressed: -NEAT_MS, neat: false, mash: 0, trail: { set: 0, got: 0 }, streak: 0, near: [160, 160], random };
  fill(run);
  return run;
}

const PUSH = 4 / JUMP_MS;
/** False in mid-air: only wings can push off there, and in some runs one more jump. */
export function jump(run: Run): boolean {
  const again = run.h > 0 && !run.flies;
  const waited = run.clock - run.pressed >= NEAT_MS;
  run.pressed = run.clock;
  run.mash = waited ? 0 : run.mash + 1;
  if (run.mash > 1) run.streak = 0;
  if (again && (!run.has.double || run.twice)) { run.neat = false; return false; }
  if (!again) run.neat = waited;
  if (run.h > 0) { run.twice = true; run.doubled ||= !!run.has.double; }
  run.jumped = true;
  run.v = (run.flies ? 0.7 : again ? 0.85 : 1) * PUSH + (again ? 0.6 * Math.max(0, run.v) : 0); // never lower than one jump, however early the second comes
  return true;
}

/** Somebody along the way stands halfway between two things, near `at`: never behind a bite. */
export function gapNear(run: Run, at: number): number {
  const ats = run.items.filter((i) => i.kind !== 'gold').map((i) => i.at);
  const mids = ats.slice(1).flatMap((b, i) => (b - ats[i]! > 1500 ? [(b + ats[i]!) / 2] : []));
  return mids.sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0] ?? at;
}

/** In the water, or over it. */
export const overRiver = (run: Run): boolean => run.items.some((i) => i.kind === 'river' && Math.abs(i.at - run.now) < RIVER_MS / 2);

/** Ms of running left to the first high food, while nobody has jumped yet, or to the first at the top, while nobody has jumped in the air: the time to show how. */
export function lesson(run: Run): { item: Item; left: number } | null {
  const kind = !run.jumped ? 'high' : run.has.double && !run.doubled ? 'top' : null;
  const item = run.items.find((i) => i.kind === kind && !i.done && i.at > run.now);
  return item ? { item, left: item.at - run.now } : null;
}

/** So near its top (a share of a jump) a jump is well timed. */
const FINE = 0.88;
/** So many well-timed jumps in a run fill the flower. A whole trail or the golden piece does it alone. */
export const FILL = 3;
/** How full the flower is after a run that began with `before` and had `got` well-timed jumps: always a little fuller, so a child who only hammers or watches gets one as well, more seldom. */
export const fuller = (before: number, got: number): number => Math.min(FILL, before + Math.max(1, got));
const passed = (run: Run, before: number): Item[] => run.items.filter((i) => (i.kind === 'high' || i.kind === 'top' || i.kind === 'mud' || i.kind === 'log') && i.at > before && i.at <= run.now);
/** What a jump that was waited for is at its top over, since `before`. */
export const timed = (run: Run, before: number): Item[] => (run.neat && run.h > FINE ? passed(run, before) : []);
/** From the second well-timed jump in a row the world goes a little faster for each, and at once as before after one that was not: a game for the older child, which a younger one never sees. */
export const hurry = (run: Run): number => 1 + 0.12 * Math.min(4, Math.max(0, run.streak - 1));

/** The puddles and logs it has got over since `before`, with dry feet and without touching. */
export const cleared = (run: Run, before: number): Item[] => run.items.filter((i) => (i.kind === 'mud' || i.kind === 'log') && !i.done && i.at + MUD_MS > before && i.at + MUD_MS <= run.now);

function fall(run: Run, dt: number): void {
  if (run.h <= 0 && run.v <= 0) return;
  const g = (run.flies ? 0.5 : 1) * (8 / JUMP_MS ** 2); // wings glide down
  run.h += run.v * dt - (g * dt * dt) / 2;
  run.v -= g * dt;
  const most = run.has.double ? CEILING : 1;
  if (run.h >= most) Object.assign(run, { h: most, v: Math.min(0, run.v) });
  if (run.h <= 0) Object.assign(run, { h: 0, v: 0, twice: false });
}

/** Moves on by `dt` ms and says what the animal met. `pace` slows the running, never the fall. */
export function step(run: Run, dt: number, pace = 1): Item[] {
  dt = Math.min(50, Math.max(0, dt)); // a tab that was hidden goes on where it was
  const before = run.now;
  run.now += dt * pace;
  run.clock += dt;
  fall(run, dt);
  if (run.items[0]!.at <= run.now - BEHIND_MS) run.items = run.items.filter((i) => i.at > run.now - BEHIND_MS);
  fill(run);
  if (run.eaten >= GOAL) return [];
  if (passed(run, before).length) run.streak = timed(run, before).length ? run.streak + 1 : 0;
  for (const i of run.items) if (isFood(i) && !i.done && !i.lost && run.now - i.at > run.near[1]) { i.lost = true; run.missed++; run.streak = 0; }
  // One who only watches gets the food that is not in sight yet in front of its mouth: that run ends too.
  if (!run.jumped && run.missed) for (const i of run.items) if (isFood(i) && i.at - run.now > SIGHT_MS) i.kind = 'low';
  const reach = REACH + (run.jumped ? 0.5 * run.missed : 0);
  const away = (i: Item): number => Math.abs(i.at - run.now);
  const met = run.items.filter((i) => !i.done && (
    i.kind === 'gold' ? run.neat && away(i) <= GOLD_MS && run.h > GOLD_H
    : i.kind === 'trail' ? run.mash < 2 && away(i) <= TRAIL_MS && Math.abs(run.h - i.high!) < TRAIL_H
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
  if (item.kind === 'trail') run.trail = { set: item.set!, got: run.trail.set === item.set ? run.trail.got + 1 : 1 };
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
