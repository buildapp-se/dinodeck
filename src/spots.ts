import type { Dino, Period } from './dinos.ts';
import { LANDS } from './landscape.ts';
import type { StageFrame } from './sceneView.ts';
import { MIN_SIZE } from './state.ts';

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

/** The first of these places that nobody covers, or the one that is covered the least. */
export function clearest<T>(places: readonly T[], area: (place: T) => Area, taken: readonly Area[]): T {
  const covers = places.map((p) => taken.reduce((sum, other) => sum + overlap(area(p), other), 0));
  return places[covers.indexOf(Math.min(...covers))]!;
}

/** How big a new animal comes in, as a share of its own size, when `here` animals stand in the scene already. */
export const crowded = (here: number): number => Math.max(0.5, 1 - 0.08 * Math.max(0, here - 1));

/**
 * A free place in the scene for a new animal: on the ground in front, further off (and smaller there) when it is full, in the air or on
 * the water, where it hides the others the least. `x`, `y` are its middle and `size` its width, as fractions of the scene.
 * `strip`: how many pixels the food buttons take on the left.
 */
export function berth(f: StageFrame, bg: Period, who: { group: Dino['group']; size: number; ratio: number }, others: readonly { x: number; y: number; size: number; ratio: number }[], strip: number, rnd: () => number): { x: number; y: number; size: number } {
  const [w, h] = [f.worldWidth + 2 * f.left, f.worldHeight + 2 * f.top];
  const px = (x: number): number => f.left + x * f.worldWidth;
  const py = (y: number): number => f.top + y * f.worldHeight;
  const between = (a: number, b: number): number => a + rnd() * Math.max(0, b - a);
  const room = w - strip - 6;
  const least = Math.min(room, MIN_SIZE * f.worldWidth);
  const small = crowded(others.length);
  const own = Math.min(who.size * small * f.worldWidth, others.length > 1 ? 0.6 * small * room : room);
  const land = LANDS[bg];
  const near = h * 0.97;
  const far = Math.min(py(land.water[3] + 0.06), near - 0.25 * h);
  const sky = h > 320 ? 70 : 8; // under the tools of the chosen animal

  /** `back`: 0 is the front of the ground, 2 the far end of it. */
  const place = (less: number, back: number): { x: number; y: number; width: number } => {
    let width = Math.max(least, own * less);
    let [left, right] = [strip, w - 6];
    const fits = (high: number): void => { width = Math.max(Math.min(least, high / who.ratio), Math.min(width, high / who.ratio, right - left)); };
    const x = (): number => between(left + width / 2, right - width / 2);
    if (who.group === 'pterosaur') {
      fits(0.45 * h);
      const high = width * who.ratio;
      return { x: x(), y: between(sky + high / 2, Math.max(sky + high, py(0.4)) - high / 2), width };
    }
    if (who.group === 'marine') {
      const [from, , to] = land.swim;
      if (Math.min(right, px(to)) - Math.max(left, px(from)) > least) [left, right] = [Math.max(left, px(from)), Math.min(right, px(to))];
      width = Math.min(width, 0.26 * f.worldWidth);
      fits(0.4 * h);
      return { x: x(), y: py(land.swim[1]) - 0.2 * width * who.ratio, width };
    }
    const band = (near - far) / 3;
    const feet = between(near - (back + 1) * band, near - back * band);
    width *= 0.62 + (0.38 * (feet - far)) / (near - far);
    fits(feet - 6);
    return { x: x(), y: feet - (width * who.ratio) / 2, width };
  };
  const area = (o: { x: number; y: number; width: number; ratio: number }): Area => ({ left: o.x - o.width / 2, top: o.y - (o.width * o.ratio) / 2, width: o.width, height: o.width * o.ratio });
  const taken = others.map((o) => area({ x: px(o.x), y: py(o.y), width: o.size * f.worldWidth, ratio: o.ratio }));
  // Rather a little smaller in front than far away, and far away rather than in front of somebody.
  const tries = (who.group === 'dinosaur' ? [0, 1, 2] : [0]).flatMap((back) => [1, 0.85, 0.7].map((less) => {
    const { spot, covers } = freest(() => place(less, back), (s) => area({ ...s, ratio: who.ratio }), taken, 120);
    return { spot, covers: covers + 0.04 * back, clear: covers < (back || others.length < 2 ? 0.08 : 0.16) };
  }));
  const { spot } = tries.find((t) => t.clear) ?? tries.sort((a, b) => a.covers - b.covers)[0]!;
  return { x: (spot.x - f.left) / f.worldWidth, y: (spot.y - f.top) / f.worldHeight, size: Math.max(MIN_SIZE, spot.width / f.worldWidth) };
}
