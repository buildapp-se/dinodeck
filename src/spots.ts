import type { StageFrame } from './sceneView.ts';

/** How the 3:2 painting lies on a stage of this size: it covers it, and what does not fit is cut off on both sides. */
export function frameOf(width: number, height: number): StageFrame {
  const worldHeight = Math.max(height, width / 1.5);
  const worldWidth = worldHeight * 1.5;
  return { worldWidth, worldHeight, left: (width - worldWidth) / 2, top: (height - worldHeight) / 2 };
}

/** A box round an animal. */
export interface Area { left: number; top: number; width: number; height: number }

/** How much of the smaller box lies under or over the other one, 0 to 1. */
export function overlap(a: Area, b: Area): number {
  const wide = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left);
  const high = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);
  return wide <= 0 || high <= 0 ? 0 : (wide * high) / Math.min(a.width * a.height, b.width * b.height);
}

/** Of many random places, the one that covers the animals already there the least. */
export function freest<T>(place: () => T, area: (spot: T) => Area, taken: readonly Area[], tries = 80): { spot: T; covers: number } {
  let best: { spot: T; covers: number } | undefined;
  for (let i = 0; i < tries && !(best && best.covers === 0); i++) {
    const spot = place();
    const box = area(spot);
    const covers = taken.reduce((sum, other) => sum + overlap(box, other), 0);
    if (!best || covers < best.covers) best = { spot, covers };
  }
  return best!;
}
