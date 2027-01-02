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

/** Distance from the left edge. The scale is linear on purpose: the long empty stretch before "today" is the lesson. */
export const xOf = (mya: number, pxPerMya: number): number => (START_MYA - mya) * pxPerMya;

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

/** How far from its true date a card may stand, in px. Four rows get more: at 60 one crowded spot doubled the whole strip. */
export const maxShift = (lanes: number): number => (lanes === 4 ? 90 : 60);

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
      for (let lane = 0; lane < maxLanes; lane++) {
        const x = Math.min(desired, rightEdge - itemW / 2, starts[lane]! - itemW / 2 - gap);
        if (x - itemW / 2 < leftEdge) continue;
        const shift = Math.abs(x - desired);
        if (shift > maxShift(maxLanes)) continue;
        if (!best || shift < best.shift) best = { lane, x, shift };
      }
      if (!best) throw new Error(`Timeline has no room for ${d.id} at ${pxPerMya} px/million years`);
      starts[best.lane] = best.x - itemW / 2;
      items.push({ id: d.id, x: best.x, lane: best.lane });
    }
  }
  return { items, lanes: maxLanes };
}
