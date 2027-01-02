import type { Period } from './dinos.ts';
import type { Home } from './faces.ts';
import { LANDS } from './landscape.ts';
import type { StageFrame } from './sceneView.ts';
import { UNDER } from './torch.ts';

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

/** The strip along the left edge that the food buttons cover, in pixels, and how far up and down from the middle they reach. */
export const foodStrip = (shown: number): number => (shown >= 700 ? 92 : 66);
const foodReach = (shown: number): number => (shown >= 700 ? 130 : 92);

/** The longest animal, in metres: as wide as the screen has room for. */
const LONGEST = 35;
/**
 * How wide an animal is in front, as a fraction of the scene. The longer one is always the wider one, whatever the screen. Real sizes differ a hundred
 * times over, so they are pressed together: a Compsognathus is a fifth of an Argentinosaurus, not a 35th.
 */
export function ownSize(f: StageFrame, lengthM: number): number {
  const [w, h] = [f.worldWidth + 2 * f.left, f.worldHeight + 2 * f.top];
  return (Math.min(0.94 * (w - foodStrip(w)), 0.85 * h) * Math.min(1, lengthM / LONGEST) ** 0.45) / f.worldWidth;
}

/** With `n` animals in the scene all of them are this much smaller, so that the big ones are still the big ones. */
export const crowded = (n: number): number => Math.min(1, (4 / Math.max(1, n)) ** 0.4);

/** At the far end of the ground, on the water and in the air animals are this much smaller. */
const FAR = 0.7;
const AIR = 0.85;
/** The one the child comes with stands nearer than all the others. */
const NEARER = 1.2;
/** Feet nearest and furthest away on the ground, in px. */
function groundOf(f: StageFrame, bg: Period): { near: number; far: number } {
  const h = f.worldHeight + 2 * f.top;
  const near = h * 0.97;
  return { near, far: Math.min(f.top + (LANDS[bg].water[3] + 0.06) * f.worldHeight, near - 0.25 * h) };
}
/** How much smaller one is with its feet there (px), further away. */
export function depthAt(f: StageFrame, bg: Period, feet: number): number {
  const { near, far } = groundOf(f, bg);
  return FAR + (1 - FAR) * Math.min(1, Math.max(0, (feet - far) / (near - far)));
}

/** The open water this screen shows beside the food buttons: from, to, in px. */
export function waterOf(f: StageFrame, bg: Period): [number, number] {
  const w = f.worldWidth + 2 * f.left;
  const [from, , to] = LANDS[bg].swim;
  const [left, right] = [Math.max(foodStrip(w), f.left + from * f.worldWidth), Math.min(w - 6, f.left + to * f.worldWidth)];
  return right - left > 60 ? [left, right] : [foodStrip(w), w - 6];
}
/** A swimmer's middle, `high` being its height as a fraction of the scene: what is under the surface is not seen. */
export const afloat = (bg: Period, high: number): number => LANDS[bg].swim[1] + (UNDER - 0.5) * high;
/** The nearest place in the water for a swimmer's middle, all of it in there when it has room. */
export function inWater(f: StageFrame, bg: Period, x: number, size: number): number {
  const [a, b] = waterOf(f, bg).map((px) => (px - f.left) / f.worldWidth) as [number, number];
  const half = Math.min(size, b - a) / 2;
  return Math.min(b - half, Math.max(a + half, x));
}
/** The same place in the water of another landscape. */
export function moor(f: StageFrame, from: Period, to: Period, x: number): number {
  const [[a, b], [c, d]] = [waterOf(f, from), waterOf(f, to)];
  const px = c + ((d - c) * Math.min(1, Math.max(0, (f.left + x * f.worldWidth - a) / (b - a))));
  return (px - f.left) / f.worldWidth;
}

/**
 * The freest place in the scene for a new animal: on the ground (smaller further off), in the air or in the water, where it hides the others the least.
 * `x`, `y` are its middle and `size` its width, as fractions of the scene. `first`: the one the child comes with, large in front.
 */
export function berth(f: StageFrame, bg: Period, who: { home: Home; size: number; ratio: number }, others: readonly { x: number; y: number; size: number; ratio: number }[], rnd: () => number, first = false): { x: number; y: number; size: number } {
  const [w, h] = [f.worldWidth + 2 * f.left, f.worldHeight + 2 * f.top];
  const py = (y: number): number => f.top + y * f.worldHeight;
  const between = (a: number, b: number): number => a + rnd() * Math.max(0, b - a);
  const strip = foodStrip(w);
  const own = who.size * f.worldWidth;
  const sky = h > 320 ? 70 : 8; // under the tools of the chosen animal
  const { near, far } = groundOf(f, bg);
  /** The food buttons stand in the way at their own height only. */
  const leftAt = (top: number): number => (top > h / 2 + foodReach(w) ? 6 : strip);

  /** `back`: 0 is the front of the ground, 2 the far end of it. */
  const place = (back: number): { x: number; y: number; width: number } => {
    if (who.home === 'air') {
      const width = own * AIR;
      const high = width * who.ratio;
      return { x: between(strip + width / 2, w - 6 - width / 2), y: between(sky + high / 2, Math.max(sky + high, py(0.4)) - high / 2), width };
    }
    if (who.home === 'water') {
      const [left, right] = waterOf(f, bg);
      const width = own * FAR;
      const x = right - left > width ? between(left + width / 2, right - width / 2) : Math.min(w - 6 - width / 2, Math.max(strip + width / 2, (left + right) / 2));
      return { x, y: py(afloat(bg, (width * who.ratio) / f.worldHeight)), width };
    }
    const band = (near - far) / 3;
    const feet = Math.max(between(near - (back + 1) * band, near - back * band), own * who.ratio + 6);
    const width = own * depthAt(f, bg, feet);
    const y = feet - (width * who.ratio) / 2;
    return { x: between(leftAt(y - (width * who.ratio) / 2) + width / 2, w - 6 - width / 2), y, width };
  };
  const area = (o: { x: number; y: number; width: number; ratio: number }): Area => ({ left: o.x - o.width / 2, top: o.y - (o.width * o.ratio) / 2, width: o.width, height: o.width * o.ratio });
  const taken = others.map((o) => area({ x: f.left + o.x * f.worldWidth, y: py(o.y), width: o.size * f.worldWidth, ratio: o.ratio }));
  const mine = (s: { x: number; y: number; width: number }): Area => area({ ...s, ratio: who.ratio });
  let spot: { x: number; y: number; width: number };
  if (first && who.home === 'ground') {
    const width = Math.min(own * NEARER, 0.94 * (w - strip), (0.9 * h) / who.ratio);
    const y = near - (width * who.ratio) / 2;
    const [from, to] = [leftAt(y - (width * who.ratio) / 2) + width / 2, w - 6 - width / 2];
    // From the middle outwards: of two as free, the one nearer the middle.
    spot = clearest([0.5, 0.35, 0.65, 0.2, 0.8, 0, 1].map((k) => ({ x: from + k * (to - from), y, width })), mine, taken);
  } else {
    // Rather in front than far away, when it is as free there.
    spot = (who.home === 'ground' ? [0, 1, 2] : [0]).map((back) => { const { spot, covers } = freest(() => place(back), mine, taken, 120); return { spot, covers: covers + 0.04 * back }; }).sort((a, b) => a.covers - b.covers)[0]!.spot;
  }
  return { x: (spot.x - f.left) / f.worldWidth, y: (spot.y - f.top) / f.worldHeight, size: spot.width / f.worldWidth };
}
