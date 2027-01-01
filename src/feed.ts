import type { Dino, Period } from './dinos.ts';
import type { StageFrame } from './sceneView.ts';
import { MIN_SIZE, type SceneItem } from './state.ts';

export type Food = 'meat' | 'plants' | 'fish';
export const FOODS: readonly Food[] = ['meat', 'plants', 'fish'];

/** What the card's diet says, nothing more. An omnivore's card says "plants and small animals": a big steak would mislead. */
export const eats = (d: Pick<Dino, 'diet' | 'group'>, food: Food): boolean =>
  food === 'plants' ? d.diet === 'herbivore' || d.diet === 'omnivore'
  : food === 'fish' ? d.diet === 'piscivore' || (d.diet === 'carnivore' && d.group === 'marine')
  : d.diet === 'carnivore' && d.group !== 'marine';

interface Point { x: number; y: number }

/** The nearest animal in the scene that eats this and is not busy. `where`: a strolling animal is not at its own place. */
export function pickEater(items: readonly SceneItem[], busy: ReadonlySet<SceneItem>, food: Food, at: Point, dinos: readonly Dino[], where: (i: SceneItem) => Point = (i) => i): SceneItem | undefined {
  const far = (i: SceneItem): number => Math.hypot((where(i).x - at.x) * 1.5, where(i).y - at.y); // the scene is 3:2
  return items
    .filter((i) => !busy.has(i) && dinos.some((d) => d.id === i.id && eats(d, food)))
    .reduce<SceneItem | undefined>((best, i) => (best && far(best) <= far(i) ? best : i), undefined);
}

/** An animal that comes walking when nobody in the scene eats this: on land before the sea's, then one from the scene's own period. */
export function pickNewcomer(open: readonly Dino[], food: Food, bg: Period, random: () => number): Dino | undefined {
  let left = open.filter((d) => eats(d, food));
  for (const better of [(d: Dino) => d.group !== 'marine', (d: Dino) => d.period === bg]) {
    const some = left.filter(better);
    if (some.length) left = some;
  }
  return left[Math.floor(random() * left.length)];
}

/** One step towards the target, never past it. */
export function stepTo(from: Point, to: Point, speed: number, dt: number): Point {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const far = Math.hypot(dx, dy);
  const step = speed * dt;
  return far <= step ? { x: to.x, y: to.y } : { x: from.x + (dx * step) / far, y: from.y + (dy * step) / far };
}

/** What the picture of an animal says: its height as a share of its width, and where the mouth is, as fractions of the picture (facing left). */
export interface Look { ratio: number; mouth: Point }

/** A picture's height in the scene, as a fraction of the scene's. */
export const tall = (f: StageFrame, size: number, ratio: number): number => (size * ratio * f.worldWidth) / f.worldHeight;
/** The share of the scene's height this screen shows. */
const seen = (f: StageFrame): number => 1 + (2 * f.top) / f.worldHeight;
/** The lowest line feet may stand on: a little above the bottom edge of what this screen shows. */
export const floor = (f: StageFrame): number => 1 + f.top / f.worldHeight - 0.03 * seen(f);

/** A new animal, small enough to show from head to feet and standing with its feet on the stage. */
export function fitNew(f: StageFrame, item: { y: number; size: number }, ratio: number): { y: number; size: number } {
  const size = Math.max(MIN_SIZE, Math.min(item.size, (0.94 * seen(f)) / tall(f, 1, ratio)));
  return { size, y: Math.min(item.y, floor(f) - tall(f, size, ratio) / 2) };
}

/** Where the mouth is in the scene, for an animal whose centre is at `at`. */
export const mouthAt = (f: StageFrame, at: Point & { flip: boolean }, size: number, look: Look): Point => ({
  x: at.x + (at.flip ? 1 : -1) * (0.5 - look.mouth.x) * size,
  y: at.y + (look.mouth.y - 0.5) * tall(f, size, look.ratio),
});

/**
 * Where an animal's centre goes to eat: the snout above the food, facing it (`flip` faces right). One that walks stands
 * level with the food, `food.y` being the line it lies on, or nearer the front when its head would not show. One that flies or swims brings its mouth to the food, `food.h` high.
 */
export function standAt(f: StageFrame, food: Point & { h: number }, size: number, look: Look, flip: boolean, glides: boolean): Point {
  const x = food.x - (flip ? 1 : -1) * (0.5 - look.mouth.x) * size;
  const h = tall(f, size, look.ratio);
  const lowest = floor(f) - h / 2;
  return { x, y: glides ? Math.min(food.y - food.h / 2 + (0.5 - look.mouth.y) * h, lowest) : Math.max(food.y - h / 2, Math.min(lowest, h / 2 - f.top / f.worldHeight)) };
}

/** Mouths read by eye, as [painting, cute picture]: here a wing, a claw or a horn reaches further than the snout. */
export const MOUTHS: Record<string, readonly [Point?, Point?]> = {
  anurognathus: [{ x: 0.08, y: 0.49 }, { x: 0.1, y: 0.55 }],
  archaeopteryx: [undefined, { x: 0.07, y: 0.2 }],
  deinocheirus: [undefined, { x: 0.04, y: 0.17 }],
  einiosaurus: [{ x: 0.04, y: 0.44 }, { x: 0.15, y: 0.6 }],
  kosmoceratops: [{ x: 0.07, y: 0.48 }, { x: 0.3, y: 0.57 }],
  microraptor: [{ x: 0.07, y: 0.27 }],
  nyctosaurus: [{ x: 0.02, y: 0.57 }, { x: 0.02, y: 0.51 }],
  pteranodon: [{ x: 0.01, y: 0.46 }],
  styracosaurus: [{ x: 0.05, y: 0.48 }, { x: 0.04, y: 0.6 }],
  therizinosaurus: [{ x: 0.04, y: 0.1 }, { x: 0.2, y: 0.09 }],
  triceratops: [{ x: 0.03, y: 0.47 }, { x: 0.09, y: 0.55 }],
  'yi-qi': [{ x: 0.01, y: 0.25 }, { x: 0.12, y: 0.42 }],
};

/** What the page shows as the animal's food. Two cards say "insects" in their own text; a meat-eater in the sea ate other sea animals. */
const INSECTS = new Set(['anurognathus', 'mononykus']);
export function menu(d: Pick<Dino, 'id' | 'diet' | 'group'>): { pics: readonly (Food | 'beetle')[]; words: 'insects' | 'seaFood' | null } {
  if (INSECTS.has(d.id)) return { pics: ['beetle'], words: 'insects' };
  if (d.diet === 'carnivore') return d.group === 'marine' ? { pics: ['fish'], words: 'seaFood' } : { pics: ['meat'], words: null };
  if (d.diet === 'omnivore') return { pics: ['plants', 'beetle'], words: null };
  return { pics: [d.diet === 'piscivore' ? 'fish' : 'plants'], words: null };
}
