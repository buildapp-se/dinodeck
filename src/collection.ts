import type { Diet, Dino, Group, Lang, Period } from './dinos.ts';
import { searchWords } from './text.ts';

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
 * or of its short form with the first word cut to a letter ("T. rex" for Tyrannosaurus rex). Otherwise every
 * typed word must be in the name or begin a word for its kind, food or time ("flygödla krita").
 */
export function filterDinos(dinos: readonly Dino[], f: Filter, favorites: readonly string[], lang: Lang): Dino[] {
  const q = plain(f.q);
  const typed = f.q.split(/[\s,-]+/).map(plain).filter(Boolean);
  const byWord = (d: Dino): boolean => {
    const words = searchWords(lang, d);
    // Two letters are a name being typed, not a word yet.
    return typed.length > 0 && typed.every((w) => plain(d.name).includes(w) || (w.length > 2 && words.some((x) => x.startsWith(w))));
  };
  return dinos.filter(
    (d) =>
      (plain(d.name).includes(q) || plain(d.name.replace(/^(\p{L})\p{L}+ /u, '$1 ')).includes(q) || byWord(d)) &&
      (!f.fav || favorites.includes(d.id)) &&
      (!f.period || d.period === f.period) &&
      (!f.diet || d.diet === f.diet) &&
      (!f.group || d.group === f.group),
  );
}
