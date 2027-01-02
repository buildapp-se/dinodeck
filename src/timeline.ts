import type { Dino, Period } from './dinos.ts';

/** Period boundaries in million years ago, oldest first (International Chronostratigraphic Chart, rounded). */
export const BOUNDS: Record<Period, readonly [number, number]> = {
  triassic: [252, 201],
  jurassic: [201, 145],
  cretaceous: [145, 66],
};
export const START_MYA = 252;

/** One point per animal: the middle of the time it lived. */
export const midMya = (d: Dino): number => (d.fromMya + d.toMya) / 2;

/** Distance from the left edge on an even scale. The strip folds its empty stretches afterwards (foldGaps); the overview above it stays even. */
export const xOf = (mya: number, pxPerMya: number): number => (START_MYA - mya) * pxPerMya;

/**
 * The left edge of an animal's label `w` px wide, for the explanation of an answer: inside its own period wherever it fits there, or it would say
 * that the animal lived in another. `beside`: on one side of the picture, this far from the dot; without it under the dot. `end`: where the last period ends.
 */
export function labelAt(dot: number, w: number, [from, to]: readonly [number, number], end: number, beside?: number): number {
  const [lo, hi] = to - from >= w ? [from, to - w] : [0, end - w];
  const under = Math.max(lo, Math.min(hi, dot - w / 2));
  if (beside === undefined) return under;
  // Up to 30 px over the picture's edge is better than in another period: that is a tail or a snout, above the label.
  const into = (x: number): number => (Math.abs(Math.max(lo, Math.min(hi, x)) - x) <= 30 ? Math.max(lo, Math.min(hi, x)) : x);
  const outside = (x: number): number => Math.max(0, from - x, x + w - to) + (x < 0 || x + w > end ? 1e4 : 0);
  const [left, right] = [into(dot - beside - w), into(dot + beside)];
  return outside(left) <= outside(right) ? left : right;
}

export interface Placed {
  id: string;
  /** Centre of the item, in px from the start of the strip. */
  x: number;
  lane: number;
}

/**
 * Where a view `width` px wide shows the most animals, as the middle of that stretch: the child's own count first, then all.
 * The start of the Triassic is nearly empty, and a timeline that opens there looks as if there was nothing on it.
 */
export function busiest(items: readonly { x: number; open: boolean }[], width: number): number {
  let best = { score: -1, mid: 0 };
  for (const from of items) {
    const seen = items.filter((i) => i.x >= from.x && i.x <= from.x + width);
    const score = seen.filter((i) => i.open).length * 1000 + seen.length;
    if (score > best.score) best = { score, mid: (Math.min(...seen.map((i) => i.x)) + Math.max(...seen.map((i) => i.x))) / 2 };
  }
  return best.mid;
}

/** Scale ceiling: 70 animals need 62 px at most (2026-12-23). */
export const MAX_PX_PER_MYA = 70;

/** How far from its true date a card may stand, in px. Fewer rows get more: at 60 one crowded spot doubled the whole strip. Larger cards stand on a longer strip, so the same years are more px. */
export const maxShift = (lanes: number, itemW = 112): number => (lanes === 3 ? 120 : lanes === 4 ? 90 : 60) * Math.max(1, itemW / 112);

/** Fixed number of rows for the compact strip. Never let an animal cross the asteroid marker. */
export function layoutTimelineCompact(dinos: readonly Dino[], pxPerMya: number, itemW: number, maxLanes: number): { items: Placed[]; lanes: number } {
  const gap = 6;
  const items: Placed[] = [];
  for (const period of ['triassic', 'jurassic', 'cretaceous'] as const) {
    const starts = Array<number>(maxLanes).fill(Infinity);
    const leftEdge = xOf(BOUNDS[period][0], pxPerMya);
    const rightEdge = xOf(BOUNDS[period][1], pxPerMya) - (period === 'cretaceous' ? 8 : 0);
    for (const d of dinos.filter((animal) => animal.period === period).sort((a, b) => midMya(a) - midMya(b))) {
      const desired = xOf(midMya(d), pxPerMya);
      let best: { lane: number; x: number; shift: number } | null = null;
      // Where several rows are as good: a flyer up in the sky, the others down on the ground of the painting behind them.
      const home = d.group === 'pterosaur' ? 0 : maxLanes - 2;
      for (const lane of Array.from({ length: maxLanes }, (_, i) => i).sort((a, b) => Math.abs(a - home) - Math.abs(b - home))) {
        const x = Math.min(desired, rightEdge - itemW / 2, starts[lane]! - itemW / 2 - gap);
        if (x - itemW / 2 < leftEdge) continue;
        const shift = Math.abs(x - desired);
        if (shift > maxShift(maxLanes, itemW)) continue;
        if (!best || shift < best.shift) best = { lane, x, shift };
      }
      if (!best) throw new Error(`Timeline has no room for ${d.id} at ${pxPerMya} px/million years`);
      starts[best.lane] = best.x - itemW / 2;
      items.push({ id: d.id, x: best.x, lane: best.lane });
    }
  }
  return { items, lanes: maxLanes };
}

/** A stretch without animals, drawn as folded paper with the years it hides written on it. */
export interface Fold { x: number; w: number; my: number }
/** Where a date stands on the folded strip: straight lines between these points, oldest first. */
export type Knot = readonly [mya: number, x: number];

export const FOLD_W = 84;
/** Room at the even scale on each side of a fold. */
const AIR = 12;

/** Folds every stretch without a card that is wider than a fold with its air, so that no screen is empty. Never across a border between periods. */
export function foldGaps(items: readonly Placed[], itemW: number, pxPerMya: number): { items: Placed[]; folds: Fold[]; knots: Knot[] } {
  const end = xOf(BOUNDS.cretaceous[1], pxPerMya);
  const mya = (x: number): number => START_MYA - x / pxPerMya;
  const borders = [xOf(BOUNDS.jurassic[0], pxPerMya), xOf(BOUNDS.cretaceous[0], pxPerMya), end];
  const folds: Fold[] = [];
  const knots: Knot[] = [[START_MYA, 0]];
  let free = 0; // right edge of the cards so far
  let gone = 0; // px taken away so far
  const empty = (from: number, to: number): void => {
    for (const border of [...borders.filter((b) => b > from && b < to), to]) {
      if (from && border - from > FOLD_W + 2 * AIR + 30) { // less than that is no gain, and the strip opens with the landscape and the period's name
        const [a, b] = [from + AIR, border - AIR];
        folds.push({ x: a - gone, w: FOLD_W, my: (b - a) / pxPerMya });
        knots.push([mya(a), a - gone]);
        gone += b - a - FOLD_W;
        knots.push([mya(b), b - gone]);
      }
      from = border;
    }
  };
  const placed = [...items].sort((a, b) => a.x - b.x).map((i) => {
    if (i.x - itemW / 2 > free) empty(free, i.x - itemW / 2);
    free = Math.max(free, i.x + itemW / 2);
    return { ...i, x: i.x - gone };
  });
  if (end > free) empty(free, end);
  knots.push([BOUNDS.cretaceous[1], end - gone]);
  return { items: placed, folds, knots };
}

const between = (v: number, [a, x]: readonly [number, number], [b, y]: readonly [number, number]): number => (a === b ? y : x + ((v - a) / (b - a)) * (y - x));
/** The place of a date on the folded strip. */
export function xAt(knots: readonly Knot[], mya: number): number {
  const i = Math.max(1, knots.findIndex(([m]) => m <= mya));
  return between(mya, knots[i - 1]!, knots[i]!);
}
/** The date at a place on it. Outside the strip: its nearest end. */
export function myaAt(knots: readonly Knot[], x: number): number {
  const last = knots.length - 1;
  const at = Math.min(Math.max(x, knots[0]![1]), knots[last]![1]);
  const i = Math.max(1, knots.findIndex(([, k]) => k >= at));
  return between(at, [knots[i - 1]![1], knots[i - 1]![0]], [knots[i]![1], knots[i]![0]]);
}
