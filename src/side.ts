import type { Dino } from './dinos.ts';
import { PAINTED_SIDES } from './painted.ts';

/** Each animal painted from the side, as wide as it was long (a flyer: as wide as its wings), for every picture that compares sizes. */
export interface Side {
  /** Height of the picture as a share of its length. */
  h: number;
}
export const SIDES: Record<string, Side> = Object.fromEntries(Object.entries(PAINTED_SIDES).map(([id, h]) => [id, { h }]));

export const sideOf = (d: Pick<Dino, 'id'>): Side => SIDES[d.id]!;
export const sideSrc = (id: string): string => `img/side/${id}.webp`;
