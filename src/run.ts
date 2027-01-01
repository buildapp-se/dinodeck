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
const MUD_MS = 170;
const MUD_H = 0.12;
const GAP: readonly [number, number] = [2100, 2700];
const AHEAD_MS = 8000;
const BEHIND_MS = 4000;

export type Kind = 'low' | 'high' | 'mud';
export interface Item {
  kind: Kind;
  /** When it reaches the animal, in ms of running. Times and not pixels, so a turned screen changes nothing. */
  at: number;
  done?: true;
}
export interface Run {
  /** Ms run so far. */
  now: number;
  /** Height over the ground as a share of a jump, and its speed per ms. */
  h: number;
  v: number;
  eaten: number;
  items: Item[];
  bag: Kind[];
  flies: boolean;
  /** Ms of running before and after the mouth in which food is caught: the view sets it to what touches the head in the picture. */
  near: readonly [number, number];
  random: () => number;
}

/** Adds what comes next. Dealt from a bag: two low and three high for each puddle, so nobody waits long for food, not even one who never jumps. */
function fill(run: Run): void {
  for (let last = run.items[run.items.length - 1]!.at; last < run.now + AHEAD_MS;) {
    if (!run.bag.length) run.bag = shuffle(run.random, ['low', 'low', 'high', 'high', 'high', 'mud'] as Kind[]);
    last += GAP[0] + run.random() * (GAP[1] - GAP[0]);
    run.items.push({ kind: run.bag.pop()!, at: last });
  }
}

/** The first piece is eaten just by running: that shows what the game is about. */
export function newRun(flies: boolean, random: () => number): Run {
  const run: Run = { now: 0, h: 0, v: 0, eaten: 0, items: [{ kind: 'low', at: 2200 }], bag: [], flies, near: [160, 160], random };
  fill(run);
  return run;
}

/** False in mid-air: only wings can push off there. */
export function jump(run: Run): boolean {
  if (run.h > 0 && !run.flies) return false;
  run.v = (run.flies ? 0.7 : 1) * (4 / JUMP_MS);
  return true;
}

/** Moves on by `dt` ms and says what the animal met. `pace` slows the running, never the fall. */
export function step(run: Run, dt: number, pace = 1): Item[] {
  dt = Math.min(50, Math.max(0, dt)); // a tab that was hidden goes on where it was
  run.now += dt * pace;
  if (run.h > 0 || run.v > 0) {
    const g = (run.flies ? 0.5 : 1) * (8 / JUMP_MS ** 2); // wings glide down
    run.h += run.v * dt - (g * dt * dt) / 2;
    run.v -= g * dt;
    if (run.h >= 1) Object.assign(run, { h: 1, v: Math.min(0, run.v) });
    if (run.h <= 0) Object.assign(run, { h: 0, v: 0 });
  }
  run.items = run.items.filter((i) => i.at > run.now - BEHIND_MS);
  fill(run);
  if (run.eaten >= GOAL) return [];
  const met = run.items.filter((i) => !i.done && (i.kind === 'mud'
    ? Math.abs(i.at - run.now) <= MUD_MS && run.h < MUD_H
    : i.at - run.now <= run.near[0] && run.now - i.at <= run.near[1] && Math.abs(run.h - (i.kind === 'high' ? HIGH : 0)) <= REACH));
  for (const i of met) take(run, i);
  return met;
}

function take(run: Run, item: Item): void {
  item.done = true;
  if (item.kind !== 'mud') run.eaten++;
}

/** Without motion (the device asks for that): one tap, one piece, and the run stands just before the next. */
export function hopTo(run: Run): Item {
  const isNext = (i: Item): boolean => !i.done && i.kind !== 'mud' && i.at > run.now;
  const item = run.items.find(isNext)!;
  take(run, item);
  run.now = item.at;
  fill(run);
  run.now = run.items.find(isNext)!.at - 900;
  run.items = run.items.filter((i) => !i.done && i.at > run.now); // the puddles on the way are passed as well
  return item;
}
