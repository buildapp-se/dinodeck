import { shuffle } from './challenge.ts';

/** How many animals hide in the dark. Every child has eight cards from the start. */
export const HIDDEN = 5;
/** The light has to rest on an animal this long: a quick sweep must not find them all. */
export const DWELL_MS = 350;

export interface Hiding { x: number; y: number; size: number; flip: boolean }

/** Hiding places as fractions of the stage (middle of the animal, width of it), one in each cell of a grid so none covers another. */
export function hide(count: number, wide: boolean, rnd: () => number): Hiding[] {
  const [cols, rows] = wide ? [3, 2] : [2, 3];
  const cells = shuffle(rnd, Array.from({ length: cols * rows }, (_, i) => i)).slice(0, count);
  const size = 0.72 / cols;
  return cells.map((i) => ({
    x: ((i % cols) + 0.5 + (rnd() - 0.5) * 0.24) / cols,
    // Between the tree tops and the front edge: the top is for the counter and the end panel.
    y: 0.2 + (0.74 * (Math.floor(i / cols) + 0.5 + (rnd() - 0.5) * 0.24)) / rows,
    size,
    flip: rnd() < 0.5,
  }));
}

/** Is the light on the animal? Generous: the edge of it is enough. */
export const lit = (light: { x: number; y: number }, box: { left: number; top: number; width: number; height: number }): boolean => {
  const grow = 0.1 * box.width;
  return light.x > box.left - grow && light.x < box.left + box.width + grow && light.y > box.top - grow && light.y < box.top + box.height + grow;
};
