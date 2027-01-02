/** The bath is a grid over the animal's picture. Only the cells with mud in them count: most of a picture is empty air. */
export interface Bath {
  cols: number;
  rows: number;
  phase: 'mud' | 'foam' | 'wet' | 'clean';
  /** Ends with a towel. */
  towel: boolean;
  counts: boolean[];
  /** How much is left to rub in each cell, 1 to 0. Cells that do not count are 0. */
  left: number[];
}
/** In cells, from the picture's top left. */
export interface Point { x: number; y: number }

export const COLS = 14;
/** Rubbed this far, the rest goes by itself: no child hunts for the last spot. */
export const ENOUGH = 0.75;
/** So long without a new clean spot, and what is left sparkles. */
export const STUCK_MS = 3500;
/** How much has to be done after `ms` of one phase, counted from the first stroke. After four seconds it gets less and less: one who rubs only the middle, or has had enough, is soon helped on, even one who taps a single spot. */
export const enough = (ms: number): number => Math.max(0.03, ENOUGH - 0.13 * Math.max(0, ms / 1000 - 4));
/** A cell with less than this much mud in it is not worth looking for. */
const SOME = 0.2;
/** Strokes straight over a cell before it is done. */
const STROKES = { mud: 3.4, foam: 2.3, wet: 1.5 };

export type Coat = 'brown' | 'red' | 'grey' | 'paint';
export type Friend = 'duck' | 'frog' | 'snail' | 'fish';
/** What one bath is like. */
export interface Plan { coat: Coat; tool: 'sponge' | 'brush'; rinse: 'shower' | 'bucket'; leaves: number; friends: Friend[]; towel: boolean }
const FRIENDS: readonly Friend[] = ['duck', 'frog', 'snail', 'fish'];
/** The first baths: each has something new in it. */
const FIRST: readonly Omit<Plan, 'friends'>[] = [
  { coat: 'brown', tool: 'sponge', rinse: 'shower', leaves: 0, towel: false },
  { coat: 'red', tool: 'sponge', rinse: 'shower', leaves: 5, towel: true },
  { coat: 'paint', tool: 'brush', rinse: 'bucket', leaves: 0, towel: true },
  { coat: 'grey', tool: 'brush', rinse: 'shower', leaves: 6, towel: true },
];
/** The bath number `n` since the app was opened, from 0. After the first ones they are dealt, never the same coat twice in a row. */
export function planBath(n: number, rnd: () => number): Plan {
  const friends = [FRIENDS[n % 4]!, ...(n > 2 ? [FRIENDS[(n + 1 + Math.floor(rnd() * 3)) % 4]!] : [])];
  const first = FIRST[n];
  if (first) return { ...first, friends };
  const coats: readonly Coat[] = n % 2 ? ['brown', 'grey', 'red'] : ['paint'];
  return { coat: coats[Math.floor(rnd() * coats.length)]!, tool: rnd() < 0.5 ? 'sponge' : 'brush', rinse: rnd() < 0.5 ? 'shower' : 'bucket', leaves: n % 2 ? 4 + Math.floor(rnd() * 4) : 0, friends, towel: true };
}

/** `muddy`: the share of each cell that is mud, row by row. */
export function newBath(muddy: readonly number[], cols: number, towel = false): Bath {
  const counts = muddy.map((m) => m >= SOME);
  return { cols, rows: muddy.length / cols, phase: 'mud', towel, counts, left: counts.map(Number) };
}

/** How much of the line from a to b lies within r of c. A tap, a line of no length, counts as one stroke across. */
function within(a: Point, b: Point, c: Point, r: number): number {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  if (length < 1e-6) return Math.hypot(c.x - a.x, c.y - a.y) < r ? 2 * r : 0;
  const [ux, uy] = [(b.x - a.x) / length, (b.y - a.y) / length];
  const along = (c.x - a.x) * ux + (c.y - a.y) * uy;
  const off = Math.abs((c.x - a.x) * uy - (c.y - a.y) * ux);
  if (off >= r) return 0;
  const half = Math.sqrt(r * r - off * off);
  return Math.max(0, Math.min(length, along + half) - Math.max(0, along - half));
}

/** One movement of the finger, from where it was to where it is: a fast swipe rubs as much as a slow one and leaves no gaps. */
export function rub(b: Bath, from: Point, to: Point, r: number): { touched: boolean; done: number[] } {
  let touched = false;
  const done: number[] = [];
  if (b.phase === 'clean') return { touched, done };
  b.counts.forEach((counts, i) => {
    if (!counts) return;
    const part = within(from, to, centre(b, i), r);
    if (!part) return;
    touched = true;
    if (!b.left[i]) return;
    b.left[i] = Math.max(0, b.left[i]! - part / (2 * r * STROKES[b.phase as 'mud' | 'foam' | 'wet']));
    if (b.left[i]! < 1e-6) { b.left[i] = 0; done.push(i); }
  });
  return { touched, done };
}

export const centre = (b: Bath, i: number): Point => ({ x: (i % b.cols) + 0.5, y: Math.floor(i / b.cols) + 0.5 });

/** The cells that are left. */
export const undone = (b: Bath): number[] => b.left.flatMap((left, i) => (left ? [i] : []));

/** Finishes `share` of all the cells that count: a press on the button, or the rest when enough is done. */
export function finishCells(b: Bath, share: number): number[] {
  const cells = undone(b).slice(0, Math.ceil(share * b.counts.filter(Boolean).length));
  for (const i of cells) b.left[i] = 0;
  return cells;
}

export function shareDone(b: Bath): number {
  const all = b.counts.filter(Boolean).length;
  return all ? 1 - undone(b).length / all : 1;
}

/** Mud, then foam, then drops of water when there is a towel, then clean. All of it lies where the mud was. */
export function nextPhase(b: Bath): void {
  b.phase = b.phase === 'mud' ? 'foam' : b.phase === 'foam' && b.towel ? 'wet' : 'clean';
  b.left = b.phase === 'clean' ? b.counts.map(() => 0) : b.counts.map(Number);
}
