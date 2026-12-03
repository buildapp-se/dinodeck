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

/** The animals that pass every chosen filter, in catalogue order. The search matches any part of the name. */
export function filterDinos(dinos: readonly Dino[], f: Filter, favorites: readonly string[]): Dino[] {
  const q = f.q.trim().toLowerCase();
  return dinos.filter(
    (d) =>
      d.name.toLowerCase().includes(q) &&
      (!f.fav || favorites.includes(d.id)) &&
      (!f.period || d.period === f.period) &&
      (!f.diet || d.diet === f.diet) &&
      (!f.group || d.group === f.group),
  );
}
