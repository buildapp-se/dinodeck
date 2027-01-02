import type { Period } from './dinos.ts';

/** What a tap on the painted backdrop lands on. */
export type Spot = 'peak' | 'water' | 'sky' | 'ground';
interface Point { x: number; y: number }
/** Left, top, right, bottom as fractions of the painting. */
export type Box = readonly [number, number, number, number];

/** Where things are in each painting, read off the pictures by eye. A new backdrop needs new numbers. */
interface Land {
  peak: Box;
  top: Point;
  water: Box;
  /** Open sky beside the mountain, for the keyboard's button. */
  sky: Box;
  /** Sand in the middle of the water: a splash there moves up to the river behind it. */
  bank?: Box;
  /** Open water wide enough for an animal: from x, the waterline, to x. */
  swim: readonly [number, number, number];
  /** Open water where a fish leaps on its own. */
  pool: Point;
  /** The ways lava runs down the slope. None: that mountain is a mesa, and boulders fall instead. */
  lava?: readonly (readonly Point[])[];
  dust: string;
}
const line = (...p: number[]): Point[] => Array.from({ length: p.length / 2 }, (_, i) => ({ x: p[2 * i]!, y: p[2 * i + 1]! }));

export const LANDS: Record<Period, Land> = {
  triassic: {
    peak: [0.1, 0.12, 0.42, 0.3], top: { x: 0.285, y: 0.14 }, water: [0.05, 0.4, 1, 0.49], sky: [0.46, 0.04, 0.76, 0.3], swim: [0.16, 0.462, 0.98], pool: { x: 0.56, y: 0.445 }, dust: '#d9905f',
  },
  jurassic: {
    peak: [0.52, 0.17, 0.74, 0.31], top: { x: 0.628, y: 0.193 }, water: [0.22, 0.41, 0.74, 0.52], sky: [0.26, 0.04, 0.5, 0.3], swim: [0.27, 0.49, 0.7], pool: { x: 0.5, y: 0.47 }, dust: '#d3a066',
    lava: [line(0.622, 0.192, 0.614, 0.222, 0.598, 0.248, 0.58, 0.282), line(0.63, 0.194, 0.634, 0.225, 0.628, 0.255, 0.634, 0.292), line(0.638, 0.192, 0.644, 0.206, 0.65, 0.222, 0.654, 0.24)],
  },
  cretaceous: {
    peak: [0.58, 0.14, 0.84, 0.31], top: { x: 0.717, y: 0.157 }, water: [0.27, 0.37, 1, 0.5], sky: [0.28, 0.03, 0.56, 0.3], bank: [0.27, 0.42, 0.66, 0.475], swim: [0.54, 0.462, 0.97], pool: { x: 0.68, y: 0.45 }, dust: '#e0bd80',
    lava: [line(0.705, 0.158, 0.696, 0.195, 0.676, 0.225, 0.65, 0.258), line(0.717, 0.16, 0.72, 0.2, 0.713, 0.235, 0.72, 0.28), line(0.729, 0.158, 0.738, 0.18, 0.75, 0.2, 0.762, 0.216)],
  },
};

const inside = ([x0, y0, x1, y1]: Box, x: number, y: number, slack = 0): boolean => x >= x0 && x <= x1 && y >= y0 - slack && y <= y1 + slack;

/** The water is a thin band: this much more counts, above and below it, for small fingers. */
const NEAR_WATER = 0.02;

export function spotAt(bg: Period, x: number, y: number): Spot {
  const { peak, water } = LANDS[bg];
  if (inside(peak, x, y)) return 'peak';
  if (inside(water, x, y, NEAR_WATER)) return 'water';
  return y > water[3] + NEAR_WATER ? 'ground' : 'sky';
}

/** The point `t` (0 to 1) of the way along. */
export function along(way: readonly Point[], t: number): Point {
  const at = Math.min(0.9999, Math.max(0, t)) * (way.length - 1);
  const [a, b] = [way[Math.floor(at)]!, way[Math.floor(at) + 1]!];
  return { x: a.x + (b.x - a.x) * (at % 1), y: a.y + (b.y - a.y) * (at % 1) };
}

/** One thing in the air or on the water. Place and speed (per ms) as fractions of the painting, `r` of its width. */
export interface Bit {
  kind: 'ash' | 'lava' | 'rock' | 'dust' | 'puff' | 'drop' | 'ring' | 'cloud' | 'fish';
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Pull downwards, speed per ms. */
  g: number;
  r: number;
  /** Ms so far, negative while it waits, and ms in all. */
  age: number;
  life: number;
}
export const MAX_BITS = 300;

/** Adds what there is room for. */
export const add = (bits: Bit[], more: readonly Bit[]): void => void bits.push(...more.slice(0, MAX_BITS - bits.length));

/** The mesa's outline: boulders bounce on it. */
const SLOPE = line(0.08, 0.27, 0.18, 0.235, 0.23, 0.205, 0.262, 0.14, 0.302, 0.135, 0.335, 0.185, 0.37, 0.22, 0.42, 0.262, 0.5, 0.29);
export function slopeAt(x: number): number {
  const i = SLOPE.findIndex((p) => p.x > x);
  if (i < 1) return (i ? SLOPE.at(-1)! : SLOPE[0]!).y;
  const [a, b] = [SLOPE[i - 1]!, SLOPE[i]!];
  return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
}

/** Moves everything on by dt ms and returns what is still there. */
export function move(bits: readonly Bit[], dt: number): Bit[] {
  for (const b of bits) {
    b.age += dt;
    if (b.age < 0) continue;
    b.vy += b.g * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.kind !== 'rock' || b.y < slopeAt(b.x)) continue;
    b.y = slopeAt(b.x);
    b.vy = -Math.min(0.00014, Math.abs(b.vy) * 0.5);
  }
  return bits.filter((b) => b.age < b.life);
}

type Random = () => number;
const some = (n: number, make: () => Bit): Bit[] => Array.from({ length: n }, make);
/** About `perSecond` a second, however long a frame took. */
const count = (perSecond: number, dt: number, random: Random): number => Math.floor((perSecond * dt) / 1000 + random());

export function lavaBits(at: Point, n: number, random: Random): Bit[] {
  return some(n, () => {
    const up = 0.00022 + random() * 0.00032;
    const g = 8e-7;
    // Up, down again and a little further: it ends on the slope and in the trees, never among the animals.
    return { kind: 'lava', x: at.x + (random() - 0.5) * 0.02, y: at.y, vx: (random() - 0.5) * 0.00022, vy: -up, g, r: 0.0045 + random() * 0.006, age: 0, life: (2 * up) / g + 380 };
  });
}
export function ashBits(at: Point, n: number, random: Random, thin = false): Bit[] {
  return some(n, () => ({ kind: 'ash', x: at.x + (random() - 0.5) * 0.015, y: at.y, vx: -0.000012 - random() * 0.00003, vy: -(thin ? 0.00003 : 0.00006) - random() * 0.00003, g: 0, r: (thin ? 0.008 : 0.02) + random() * (thin ? 0.004 : 0.014), age: 0, life: 2200 + random() * 700 }));
}
/** What a frame of an eruption throws up. */
export const erupt = (at: Point, dt: number, random: Random): Bit[] => [...ashBits(at, count(16, dt, random), random), ...lavaBits(at, count(22, dt, random), random)];

const dustBit = (kind: 'dust' | 'puff', x: number, y: number, random: Random, r: number): Bit => ({ kind, x, y, vx: (random() - 0.5) * 0.00006, vy: -0.00001 - random() * 0.00003, g: 0, r: r * (0.7 + random() * 0.6), age: 0, life: 700 + random() * 700 });
/** What a frame of a rockfall sends down, on either side of the top. */
export function rockfall(at: Point, dt: number, random: Random): Bit[] {
  const rocks = some(count(9, dt, random), () => {
    const side = random() < 0.65 ? 1 : -1; // the right side is the long one
    return { kind: 'rock', x: at.x + side * 0.02, y: at.y, vx: side * (0.00005 + random() * 0.00005), vy: -0.00004, g: 9e-7, r: 0.008 + random() * 0.01, age: 0, life: 1500 + random() * 500 };
  });
  const dust = some(count(22, dt, random), () => { const x = 0.17 + random() * 0.25; return dustBit('dust', x, slopeAt(x) + 0.01, random, 0.022); });
  return [...rocks, ...dust];
}
/** Dust at the finger. */
export const puff = (at: Point, random: Random): Bit[] => some(7, () => dustBit('puff', at.x + (random() - 0.5) * 0.03, at.y + (random() - 0.5) * 0.012, random, 0.016));

export function ripples({ x, y }: Point, random: Random): Bit[] {
  const rings = [0, 180, 360].map((wait): Bit => ({ kind: 'ring', x, y, vx: 0, vy: 0, g: 0, r: 0.05, age: -wait, life: 1100 }));
  return [...rings, ...some(12, () => ({ kind: 'drop', x, y, vx: (random() - 0.5) * 0.00018, vy: -0.00012 - random() * 0.00024, g: 9e-7, r: 0.0022 + random() * 0.0028, age: 0, life: 500 + random() * 200 }))];
}
const FISH_MS = 1000;
/** A leap up out of the water and back into it, towards the side with more room. */
export const leap = (at: Point): Bit => ({ kind: 'fish', ...at, vx: (at.x > 0.5 ? -1 : 1) * 0.00009, vy: -0.00068, g: (2 * 0.00068) / FISH_MS, r: 0.04, age: 0, life: FISH_MS });

/** Where a tap on the water splashes: on water, not on the sand in the middle of it or just outside. */
export function splashAt(bg: Period, at: Point): Point {
  const { water: [x0, y0, x1, y1], bank } = LANDS[bg];
  const y = Math.min(y1 - 0.01, Math.max(y0 + 0.015, at.y));
  return { x: Math.min(x1, Math.max(x0, at.x)), y: bank && inside(bank, at.x, y) ? bank[1] - 0.015 : y };
}

/** Something that comes softly, stays for `left` ms and goes softly. `level` is how much of it shows, 0 to 1. */
export interface Swell { left: number; level: number }
export function swell(s: Swell, dt: number, up: number, down: number): void {
  s.level = s.left > 0 ? Math.min(1, s.level + dt / up) : Math.max(0, s.level - dt / down);
  s.left = Math.max(0, s.left - dt);
}
