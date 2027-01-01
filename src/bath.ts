/** The bath is a grid over the animal's picture. Only the cells with mud in them count: most of a picture is empty air. */
export interface Bath {
  cols: number;
  rows: number;
  phase: 'mud' | 'foam' | 'clean';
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
export const STUCK_MS = 5000;
/** How much has to be done once the child has been stuck `times` times: each time a little less, so nobody gives up on the last spots. */
export const enough = (times: number): number => Math.max(0.15, ENOUGH - 0.2 * times);
/** A cell with less than this much mud in it is not worth looking for. */
const SOME = 0.2;
/** Strokes straight over a cell before it is done. */
const STROKES = { mud: 1.6, foam: 1.2 };

/** `muddy`: the share of each cell that is mud, row by row. */
export function newBath(muddy: readonly number[], cols: number): Bath {
  const counts = muddy.map((m) => m >= SOME);
  return { cols, rows: muddy.length / cols, phase: 'mud', counts, left: counts.map(Number) };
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
    b.left[i] = Math.max(0, b.left[i]! - part / (2 * r * STROKES[b.phase as 'mud' | 'foam']));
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

/** Mud, then foam, then clean. The foam lies where the mud was. */
export function nextPhase(b: Bath): void {
  b.phase = b.phase === 'mud' ? 'foam' : 'clean';
  b.left = b.phase === 'foam' ? b.counts.map(Number) : b.counts.map(() => 0);
}
