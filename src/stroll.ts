import type { Dino, Period } from './dinos.ts';
import type { StageFrame } from './sceneView.ts';
import { foodStrip } from './spots.ts';
import type { SceneItem } from './state.ts';

/** How far from its own place an animal strolls, as a fraction of the scene's width. */
export const ROAM = 0.12;

/** Two of the child's own land animals for an empty scene, from its period when there are any, never the kind that is already coming. */
export function pickGuests(open: readonly Dino[], bg: Period, coming: string | undefined, random: () => number): Dino[] {
  const left = open.filter((d) => d.group === 'dinosaur' && d.id !== coming);
  const guests: Dino[] = [];
  while (guests.length < 2 && left.length) {
    const near = left.filter((d) => d.period === bg);
    const from = near.length ? near : left;
    const d = from[Math.floor(random() * from.length)]!;
    guests.push(d);
    left.splice(left.indexOf(d), 1);
  }
  return guests;
}

/** The share of the scene's width this screen shows: an upright phone cuts the sides off. */
export const shownWidth = (f: StageFrame): number => 1 + (2 * f.left) / f.worldWidth;

/** Where the next stroll goes: near the animal's own place, with its body inside what the screen shows unless it already stands further out. */
export function strollTo(f: StageFrame, home: Pick<SceneItem, 'x' | 'size'>, from: number, random: () => number): number {
  const shown = shownWidth(f);
  const reach = Math.max(0.485 * shown - home.size / 2, 0.15 * shown); // a little air to the edge, // one wider than the screen still gets a few steps
  const beside = (foodStrip(f.worldWidth + 2 * f.left) - f.left) / f.worldWidth + home.size / 2; // the food buttons
  const lo = Math.max(home.x - ROAM, Math.min(home.x, Math.max(0.5 - reach, Math.min(beside, 0.45 + reach))));
  const hi = Math.min(home.x + ROAM, Math.max(home.x, 0.5 + reach));
  const to = lo + random() * (hi - lo);
  if (Math.abs(to - from) >= ROAM / 4) return to;
  return from - lo > hi - from ? lo : hi; // too short to see: all the way to the end instead
}

/** The others in the order they notice a roar, nearest first, and after how many milliseconds: 100 apart, closer in a crowd so all are done within a second. */
export function onlookers<T extends { x: number; y: number }>(others: readonly T[], at: { x: number; y: number }): { who: T; delay: number }[] {
  const far = (o: T): number => Math.hypot((o.x - at.x) * 1.5, o.y - at.y); // the scene is 3:2
  const gap = Math.min(100, 600 / Math.max(1, others.length - 1));
  return [...others].sort((a, b) => far(a) - far(b)).map((who, i) => ({ who, delay: i * gap }));
}
