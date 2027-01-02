import { shuffle } from './challenge.ts';
import { PERIODS } from './collection.ts';
import type { Dino, Period } from './dinos.ts';
import { LANDS } from './landscape.ts';
import { frameOf, freest, type Area } from './spots.ts';

/** The light has to rest on an animal this long: a quick sweep must not find them all. */
export const DWELL_MS = 350;

/** Each night has more in it than the one before: animals, eggs, animals that walk about and animals that only peep in. The last row goes on for ever. */
export const NIGHTS = [
  { animals: 5, eggs: 1, walk: 0, peep: 1 },
  { animals: 6, eggs: 1, walk: 1, peep: 1 },
  { animals: 7, eggs: 2, walk: 2, peep: 1 },
  { animals: 8, eggs: 2, walk: 2, peep: 2 },
] as const;

export type Does = 'stand' | 'walk' | 'peep' | 'fly' | 'swim' | 'egg';
export interface Hider { id: string; does: Does }

/** Which landscape tonight: a new one each night, `start` first, among the times the child has at least three animals from. Without any such, the one with the most. */
export function nightIn(night: number, open: readonly Pick<Dino, 'period'>[], start: Period): Period {
  const count = (p: Period): number => open.filter((d) => d.period === p).length;
  const from = PERIODS.indexOf(start);
  const turns = [...PERIODS.slice(from), ...PERIODS.slice(0, from)];
  const enough = turns.filter((p) => count(p) >= 3);
  return enough.length ? enough[night % enough.length]! : turns.sort((a, b) => count(b) - count(a))[0]!;
}

/** Who hides tonight, those from the landscape's own time (`bg`) first. At most two in the air and two in the water, where there is the least room, and one of each when the child has one. */
export function cast(night: number, open: readonly (Pick<Dino, 'id' | 'group'> & { period?: Period })[], babies: readonly string[], rnd: () => number, bg?: Period): Hider[] {
  const plan = NIGHTS[Math.min(night, NIGHTS.length - 1)]!;
  const home = new Set(open.filter((d) => d.period === bg).map((d) => d.id));
  const byHome = (a: string, b: string): number => Number(home.has(b)) - Number(home.has(a));
  const all = shuffle(rnd, open).sort((a, b) => byHome(a.id, b.id));
  const [flyers, swimmers, walkers] = (['pterosaur', 'marine', 'dinosaur'] as const).map((g) => all.filter((d) => d.group === g)) as [typeof all, typeof all, typeof all];
  const first = [...flyers.slice(0, 1), ...swimmers.slice(0, 1)];
  const rest = shuffle(rnd, [...walkers, ...flyers.slice(1, 2), ...swimmers.slice(1, 2)]).sort((a, b) => byHome(a.id, b.id));
  let [walk, peep] = [plan.walk, plan.peep] as [number, number];
  const animals = [...first, ...rest].slice(0, plan.animals).map(({ id, group }): Hider => ({
    id,
    does: group === 'pterosaur' ? 'fly' : group === 'marine' ? 'swim' : peep-- > 0 ? 'peep' : walk-- > 0 ? 'walk' : 'stand',
  }));
  return [...animals, ...shuffle(rnd, babies).sort(byHome).slice(0, plan.eggs).map((id): Hider => ({ id, does: 'egg' }))];
}

/** Where an animal hides, in pixels of the stage: the middle of its picture. */
export interface Place { x: number; y: number; width: number; height: number; flip: boolean; /** How far it walks, or how far it steps in when it is found. */ step: number }

/** How much of a swimmer is under water. */
export const UNDER = 0.28;
/** Nobody stands lower than this from the bottom edge: the name of a find is shown there. */
const EDGE = 54;

/**
 * Hiding places where the animal belongs in this landscape: feet on the ground, smaller far away, flyers in the sky and
 * sea animals in the water. Everybody gets smaller until nobody covers another.
 */
export function hide(w: number, h: number, bg: Period, who: readonly { does: Does; ratio: number }[], rnd: () => number): Place[] {
  const f = frameOf(w, h);
  const land = LANDS[bg];
  const px = (x: number): number => f.left + x * f.worldWidth;
  const py = (y: number): number => f.top + y * f.worldHeight;
  const far = Math.min(py(land.water[3] + 0.05), h - EDGE - 60);
  const near = h - EDGE;
  const between = (a: number, b: number): number => a + rnd() * Math.max(0, b - a);

  /** The place, and the ground it uses in all. */
  const at = (one: { does: Does; ratio: number }, unit: number): { place: Place; area: Area } => {
    const flip = rnd() < 0.5;
    const sized = (k: number, most: number): [number, number] => {
      const width = Math.min((unit * k) / Math.sqrt(one.ratio), most);
      return [width, width * one.ratio];
    };
    const spot = (x: number, y: number, width: number, height: number, turned = flip, step = 0): { place: Place; area: Area } =>
      ({ place: { x, y, width, height, flip: turned, step }, area: { left: x - width / 2, top: y - height / 2, width, height } });
    if (one.does === 'fly') {
      const [width, height] = sized(0.8, 0.34 * w);
      const top = Math.max(8, py(0.02));
      // Beside the end panel where the stage is wide enough for it.
      const x = w > 800 ? between(width / 2 + 6, w / 2 - 240 - width / 2) : between(width / 2 + 6, w - width / 2 - 6);
      return spot(flip && w > 800 ? w - x : x, between(top + height / 2, Math.max(py(0.34), top + height) - height / 2), width, height);
    }
    if (one.does === 'swim') {
      const [x0, y, x1] = land.swim;
      const [left, right] = [Math.max(6, px(x0)), Math.min(w - 6, px(x1))];
      const [width, height] = sized(0.65, right - left);
      return spot(between(left + width / 2, right - width / 2), py(y) + (UNDER - 0.5) * height, width, height);
    }
    const feet = between(far, near);
    const close = 0.62 + (0.38 * (feet - far)) / (near - far);
    const [width, height] = one.does === 'egg' ? sized(0.66, Math.max(34, 0.05 * w)) : sized(close, 0.44 * w);
    const y = feet - height / 2;
    if (one.does === 'peep') {
      // Its head looks in from the side, and the rest comes when it is found. The pictures face left.
      const fromLeft = flip;
      const step = width / 2 + 8;
      const { place } = spot(fromLeft ? 0 : w, y, width, height, fromLeft, fromLeft ? step : -step);
      return { place, area: { left: fromLeft ? 0 : w - width - 8, top: y - height / 2, width: width + 8, height } };
    }
    const step = one.does === 'walk' ? Math.min(0.5 * width, w - width - 12) : 0;
    const made = spot(between(width / 2 + 6, w - width / 2 - step - 6), y, width, height, step > 0 || flip, step);
    return { ...made, area: { ...made.area, width: width + step } };
  };

  let tried = 0;
  for (let unit = 1.25 * Math.sqrt((w * (h - far)) / who.length); ; unit *= 0.96) {
    const places: Place[] = [];
    const taken: Area[] = [];
    let worst = 0;
    // The widest first: the small ones find room between them.
    for (const i of who.map((_, n) => n).sort((a, b) => Number(who[a]!.does === 'egg') - Number(who[b]!.does === 'egg'))) {
      const { spot, covers } = freest(() => at(who[i]!, unit), (s) => s.area, taken);
      places[i] = spot.place;
      taken.push(spot.area);
      worst = Math.max(worst, covers);
    }
    if (worst <= 0.18 || unit < 60) return places;
    if (++tried % 5) unit /= 0.96; // the same size again, dealt anew
  }
}

/** Is the light on the animal? Generous: the edge of it is enough. */
export const lit = (light: { x: number; y: number }, box: Area): boolean => {
  const grow = 0.1 * box.width;
  return light.x > box.left - grow && light.x < box.left + box.width + grow && light.y > box.top - grow && light.y < box.top + box.height + grow;
};
