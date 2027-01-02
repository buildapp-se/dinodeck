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

/** A box round an animal. `air`: it flies before the others. */
export interface Area { left: number; top: number; width: number; height: number; air?: boolean }

const shared = (a: Area, b: Area): number =>
  Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));
/** How much of the smaller box lies under or over the other one, 0 to 1. Nothing when a box has no size: the stage has none while the page is printed. */
export const overlap = (a: Area, b: Area): number => shared(a, b) / Math.min(a.width * a.height, b.width * b.height) || 0;
/** How much they are in each other's way: what the one in front (it flies, or its feet are nearer) hides of the one behind, and a little for standing so close. Two half hidden are better than one that is not seen at all. */
export function inTheWay(a: Area, b: Area): number {
  const near = (o: Area): number => (o.air ? Infinity : o.top + o.height);
  const back = near(a) < near(b) ? a : b;
  const hidden = shared(a, b) / (back.width * back.height);
  return hidden * (1 + 5 * hidden) + 0.3 * overlap(a, b);
}

/** How far outside a box a point lies. */
const beside = (a: Area, x: number, y: number): number => Math.hypot(Math.max(a.left - x, 0, x - a.left - a.width), Math.max(a.top - y, 0, y - a.top - a.height));
/** In px: as far beside the chosen animal as fingers land that mean it. */
const AWAY = 40;
/**
 * Which of `boxes` two fingers take hold of: the `chosen` one, in a crowd too, or else the one nearest to the middle between them. The chosen one lets go
 * only when that middle lies well off it and on somebody else, `seen`: then the child pinches another animal. -1 when there are none.
 */
export function pinchOf(boxes: readonly Area[], x: number, y: number, chosen: number, seen: number): number {
  if (chosen >= 0 && (seen < 0 || beside(boxes[chosen]!, x, y) < AWAY)) return chosen;
  if (seen >= 0) return seen;
  const far = boxes.map((b) => 1e4 * beside(b, x, y) + Math.hypot(b.left + b.width / 2 - x, b.top + b.height / 2 - y)); // in two boxes: the one with the nearer middle
  return far.indexOf(Math.min(...far));
}

/** Of many random places, the one that covers the animals already there the least. `dear`: what else a place costs, as so much cover. */
export function freest<T>(place: () => T, area: (spot: T) => Area, taken: readonly Area[], tries = 80, dear: (spot: T) => number = () => 0, cover = overlap): { spot: T; covers: number } {
  let best: { spot: T; covers: number } | undefined;
  for (let i = 0; i < tries && !(best && best.covers === 0); i++) {
    const spot = place();
    const box = area(spot);
    const covers = taken.reduce((sum, other) => sum + cover(box, other), dear(spot));
    if (!best || covers < best.covers) best = { spot, covers };
  }
  return best!;
}

/** The first of these places that nobody covers, or the one that is covered the least. */
export function clearest<T>(places: readonly T[], area: (place: T) => Area, taken: readonly Area[]): T {
  const covers = places.map((p) => taken.reduce((sum, other) => sum + overlap(area(p), other), 0));
  return places[covers.indexOf(Math.min(...covers))]!;
}

/**
 * Where the tools of the chosen animal stand on a stage of w x h px, as their left and top: where they hide the least. Never over what is `barred`, over the chosen animal
 * only when there is no way round it, and rather at `home`, or where they stand `now` than somewhere a little better: they must not jump away from the finger.
 */
export function toolSpot(w: number, h: number, size: { width: number; height: number }, home: { left: number; top: number }, chosen: Area, others: readonly Area[], barred: readonly Area[], now?: { left: number; top: number }): { left: number; top: number } {
  const places = [now ?? home, home];
  for (let top = 6; top <= h - size.height - 6; top += 20) for (const k of [0.5, 0, 1, 0.25, 0.75]) places.push({ left: 6 + k * (w - size.width - 12), top });
  const cost = (p: { left: number; top: number }, i: number): number => {
    const box = { left: p.left, top: p.top, width: size.width, height: size.height };
    const over = (all: readonly Area[]): number => all.reduce((sum, a) => sum + overlap(box, a), 0);
    return 100 * over(barred) + 10 * overlap(box, chosen) + over(others) + (i ? 0.1 : 0) + (i > 1 ? 0.1 + 0.2 * Math.abs(p.top - home.top) / h : 0);
  };
  const costs = places.map(cost);
  return places[costs.indexOf(Math.min(...costs))]!;
}

/** The strip along the left edge that the food buttons cover, in pixels. No animal is put there, above or below them either: it looks squeezed in. */
export const foodStrip = (shown: number): number => (shown >= 700 ? 92 : 66);

/** The longest animal, in metres: as wide as the screen has room for. */
const LONGEST = 35;
/** As wide as an animal gets on this screen, in px. */
function most(f: StageFrame): number {
  const [w, h] = [f.worldWidth + 2 * f.left, f.worldHeight + 2 * f.top];
  return Math.min(0.94 * (w - foodStrip(w)), 0.85 * h);
}
/** No animal is drawn narrower than this (a fraction of the scene): still seen as an animal. */
export const tiny = (f: StageFrame): number => (0.14 * most(f)) / f.worldWidth;
/**
 * How wide an animal is in front, as a fraction of the scene. The longer one is always the wider one, whatever the screen. Real sizes differ a hundred
 * times over, so they are pressed together: a Compsognathus is a fifth of an Argentinosaurus, not a 35th.
 */
export function ownSize(f: StageFrame, lengthM: number): number {
  return tiny(f) + (most(f) / f.worldWidth - tiny(f)) * Math.min(1, lengthM / LONGEST) ** 0.85;
}
/** `k` times as large, counted from the smallest: nobody gets too small to see, and the longer one is still the wider one. */
export const scaled = (f: StageFrame, size: number, k: number): number => tiny(f) + (size - tiny(f)) * k;

/** With `n` animals in the scene all of them are this much smaller, so that the big ones are still the big ones. */
export const crowded = (n: number): number => Math.min(1, (4 / Math.max(1, n)) ** 0.32);

/** At the far end of the ground, on the water and in the air animals are this much smaller. */
const FAR = 0.8;
const AIR = 0.85;
/** The one the child comes with stands nearer than all the others. */
const NEARER = 1.2;
/** So high over the waterline (a share of the scene) those that swim are seen, and what it costs to stand all in front of them, as so much cover. */
const SHORE = 0.2;
const KEEP = 10;
/** Feet nearest and furthest away on the ground, in px. */
function groundOf(f: StageFrame, bg: Period): { near: number; far: number } {
  const h = f.worldHeight + 2 * f.top;
  const near = h * 0.97;
  return { near, far: Math.min(f.top + (LANDS[bg].water[3] + 0.03) * f.worldHeight, near - 0.25 * h) };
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
/** How much of a swimmer's height (`high`) is over the surface. A hair more of a small one: it swims in front of a large one, which would hide it. */
export const dry = (high: number, size: number): number => (1 - UNDER) * high + 1e-4 * (1 - size);
/** The nearest place in the water for a swimmer's middle, all of it in there when it has room. */
export function inWater(f: StageFrame, bg: Period, x: number, size: number): number {
  const [a, b] = waterOf(f, bg).map((px) => (px - f.left) / f.worldWidth) as [number, number];
  const half = Math.min(size, b - a) / 2;
  return Math.min(b - half, Math.max(a + half, x));
}
/** Where the middles of the swimmers go: where they are, or one beside the other over a stretch of the water, whichever hides them the least. `others` are all the rest. Boxes as fractions of the scene. */
export function makeRoom(f: StageFrame, bg: Period, swimmers: readonly Area[], others: readonly Area[]): number[] {
  const row = [...swimmers].sort((a, b) => a.left - b.left);
  const [a, b] = waterOf(f, bg).map((px) => (px - f.left) / f.worldWidth) as [number, number];
  const ways = [0, 0.2, 0.4, 0.6].flatMap((from) => [0.4, 0.6, 0.8, 1].filter((to) => to > from + 0.3).map((to) => [from, to] as const)).map(([from, to]) => {
    let at = a + from * (b - a);
    const gap = ((to - from) * (b - a) - row.reduce((sum, s) => sum + s.width, 0)) / Math.max(1, row.length - 1);
    const moved = new Map(row.map((s) => {
      const left = inWater(f, bg, at + s.width / 2, s.width) - s.width / 2;
      at += s.width + gap;
      return [s, { ...s, left }];
    }));
    return swimmers.map((s) => moved.get(s)!);
  });
  const cost = (all: readonly Area[]): number => all.reduce((sum, s, i) => sum + [...others, ...all.slice(i + 1)].reduce((n, o) => n + inTheWay(s, o), 0), 0);
  const costs = [swimmers, ...ways].map(cost);
  return [swimmers, ...ways][costs.indexOf(Math.min(...costs))]!.map((s) => s.left + s.width / 2);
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
export function berth(f: StageFrame, bg: Period, who: { home: Home; size: number; ratio: number }, others: readonly { x: number; y: number; size: number; ratio: number; home: Home }[], rnd: () => number, first = false): { x: number; y: number; size: number } {
  const [w, h] = [f.worldWidth + 2 * f.left, f.worldHeight + 2 * f.top];
  const py = (y: number): number => f.top + y * f.worldHeight;
  const between = (a: number, b: number): number => a + rnd() * Math.max(0, b - a);
  const strip = foodStrip(w);
  const own = who.size * f.worldWidth;
  const at = (k: number): number => scaled(f, who.size, k) * f.worldWidth;
  const sky = h > 320 ? 70 : 8; // under the tools of the chosen animal
  const { near, far } = groundOf(f, bg);

  const place = (): { x: number; y: number; width: number } => {
    if (who.home === 'air') {
      const width = at(AIR);
      const high = width * who.ratio;
      return { x: between(strip + width / 2, w - 6 - width / 2), y: between(sky + high / 2, Math.max(sky + high, py(0.4)) - high / 2), width };
    }
    if (who.home === 'water') {
      const [left, right] = waterOf(f, bg);
      const width = at(FAR);
      const x = right - left > width ? between(left + width / 2, right - width / 2) : Math.min(w - 6 - width / 2, Math.max(strip + width / 2, (left + right) / 2));
      return { x, y: py(afloat(bg, (width * who.ratio) / f.worldHeight)), width };
    }
    const feet = Math.max(between(far, near), own * who.ratio + 6);
    const width = at(depthAt(f, bg, feet));
    const y = feet - (width * who.ratio) / 2;
    return { x: between(strip + width / 2, w - 6 - width / 2), y, width };
  };
  const area = (o: { x: number; y: number; width: number; ratio: number; home: Home }): Area => {
    const high = (o.width * o.ratio) / f.worldHeight;
    return { air: o.home === 'air', left: o.x - o.width / 2, top: o.y - (o.width * o.ratio) / 2, width: o.width, height: (o.home === 'water' ? dry(high, o.width / f.worldWidth) : high) * f.worldHeight };
  };
  const taken = others.map((o) => area({ x: f.left + o.x * f.worldWidth, y: py(o.y), width: o.size * f.worldWidth, ratio: o.ratio, home: o.home }));
  const mine = (s: { x: number; y: number; width: number }): Area => area({ ...s, ratio: who.ratio, home: who.home });
  let spot: { x: number; y: number; width: number };
  if (first && who.home === 'ground') {
    const width = Math.min(own * NEARER, 0.94 * (w - strip), (0.9 * h) / who.ratio);
    const y = near - (width * who.ratio) / 2;
    const [from, to] = [strip + width / 2, w - 6 - width / 2];
    // From the middle outwards: of two as free, the one nearer the middle.
    spot = clearest([0.5, 0.35, 0.65, 0.2, 0.8, 0, 1].map((k) => ({ x: from + k * (to - from), y, width })), mine, taken);
  } else {
    // With air around it, and rather in front than far away when it is as free there.
    const roomy = (s: { x: number; y: number; width: number }): Area => mine({ ...s, width: s.width * 1.15 + 12 });
    // And off the shore, where it would hide those that swim: the more of it that stands up over the waterline the worse.
    const [left, right] = waterOf(f, bg);
    const shore = (s: { x: number; y: number; width: number }): number => {
      const over = Math.min(1, Math.max(0, py(LANDS[bg].swim[1]) - s.y + (s.width * who.ratio) / 2) / (SHORE * f.worldHeight));
      return (over * Math.max(0, Math.min(right, s.x + s.width / 2) - Math.max(left, s.x - s.width / 2))) / Math.min(s.width, right - left);
    };
    const further = (s: { x: number; y: number; width: number }): number => (who.home === 'ground' ? (0.1 * (near - s.y - (s.width * who.ratio) / 2)) / (near - far) + KEEP * shore(s) : 0);
    spot = freest(place, roomy, taken, 500, further, inTheWay).spot;
  }
  return { x: (spot.x - f.left) / f.worldWidth, y: (spot.y - f.top) / f.worldHeight, size: spot.width / f.worldWidth };
}
