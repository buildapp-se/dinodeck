import type { Diet, Dino, Group, Period } from './dinos.ts';

/** What the collection view is narrowed to. An empty string means "any". */
export interface Filter {
  q: string;
  fav: boolean;
  period: Period | '';
  diet: Diet | '';
  group: Group | '';
}

export const PERIODS: readonly Period[] = ['triassic', 'jurassic', 'cretaceous'];
export const DIETS: readonly Diet[] = ['carnivore', 'herbivore', 'piscivore', 'omnivore'];
export const GROUPS: readonly Group[] = ['dinosaur', 'pterosaur', 'marine'];

/** Letters and digits only, lower case: "T. rex", "t-rex" and "trex" are the same search. */
const plain = (s: string): string => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/**
 * The animals that pass every chosen filter, in catalogue order. The search matches any part of the name,
 * or of its short form with the first word cut to a letter ("T. rex" for Tyrannosaurus rex).
 */
export function filterDinos(dinos: readonly Dino[], f: Filter, favorites: readonly string[]): Dino[] {
  const q = plain(f.q);
  return dinos.filter(
    (d) =>
      (plain(d.name).includes(q) || plain(d.name.replace(/^(\p{L})\p{L}+ /u, '$1 ')).includes(q)) &&
      (!f.fav || favorites.includes(d.id)) &&
      (!f.period || d.period === f.period) &&
      (!f.diet || d.diet === f.diet) &&
      (!f.group || d.group === f.group),
  );
}
