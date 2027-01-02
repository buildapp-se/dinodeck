import type { Diet, Dino, Group, Lang, Period } from './dinos.ts';
import { mealOf } from './meals.ts';
import { PLACES, type Country } from './places.ts';
import { searchWords } from './text.ts';
import { traitWords } from './traits.ts';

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

/** Letters and digits only, lower case, without dots and rings: "T. rex", "t-rex" and "trex" are the same search, and so are "flygödla" and "flygodla". */
const plain = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '');

/** The countries are on the card. These are the larger places they lie in, and other names for them. */
const LANDS: readonly (readonly [Country[], Record<Lang, string>])[] = [
  [['US'], { sv: 'amerika nordamerika', en: 'america north america united states' }],
  [['CA'], { sv: 'nordamerika', en: 'north america' }],
  [['AR'], { sv: 'sydamerika', en: 'south america' }],
  [['GB', 'FR', 'BE', 'NL', 'DE', 'CH', 'IT', 'ES', 'PT'], { sv: 'europa', en: 'europe' }],
  [['GB'], { sv: 'storbritannien', en: 'britain uk' }],
  [['EG', 'MA', 'NE', 'TZ', 'ZA'], { sv: 'afrika', en: 'africa' }],
  [['MN', 'CN', 'RU'], { sv: 'asien', en: 'asia' }],
  [['AQ'], { sv: 'sydpolen', en: 'south pole' }],
];
const placeWords = (lang: Lang, d: Dino): string[] =>
  [d.found[lang], ...LANDS.flatMap(([where, words]) => (PLACES[d.id]!.some(([c]) => where.includes(c)) ? [words[lang]] : []))].join(' ').split(/[\s,]+/).filter((w) => w !== 'och' && w !== 'and' && w !== 'The');

/** Everything a child may type for this animal besides its name: its kind, food and time, where it was found, and what it had or did (src/traits.ts). */
const kinds = (lang: Lang, d: Dino): string[] => [...searchWords(lang, d), ...traitWords(lang, d.id), ...placeWords(lang, d)].map(plain);
/** What its name means: "rövare", "kung". Looked in for a word that is nothing else. */
const named = (lang: Lang, d: Dino, w: string): boolean => w.length > 2 && d.meaning[lang].split(/[\s-]+/).some((x) => plain(x).startsWith(w));

/** Words around what is meant: "som äter kött", "dinosaurs from China". Looked for only when nothing else is typed. */
const FILLER: Record<Lang, readonly string[]> = {
  sv: 'i på av en ett den det de som med och från har hade äter åt ätit äta levde lever bodde bor fanns var är vem vilka vilken alla djur kan kunde'.split(' ').map(plain),
  en: 'a an the in on of and or with from that which who what has had have is was were eat eats ate eating eater eaters lived live living found all animal can could'.split(' '),
};
/** As it sounds: "teresinosaurus" and "tyranosorus" are near the names they stand for. */
const sound = (s: string): string => s.replace(/au/g, 'o').replace(/ph/g, 'f').replace(/h/g, '').replace(/y/g, 'i').replace(/[cq]/g, 'k').replace(/z/g, 's').replace(/w/g, 'v').replace(/(.)\1+/g, '$1');

/** "Störst" is not written on a card: these words put the heaviest, or the lightest, first. */
const SIZES: readonly (readonly [1 | -1, Record<Lang, string>])[] = [
  [1, { sv: 'stor stora stort störst största större jättestor jättestora', en: 'big bigger biggest large larger largest huge giant' }],
  [-1, { sv: 'liten litet lilla små minst minsta mindre', en: 'small smaller smallest little tiny tiniest' }],
];
/** As many as "the big ones" can be before the word means nothing. */
const SIZED = 12;

/** The child's own cards first, the one won last at the very front; then the other open ones, and those still to win at the end. */
export function mineFirst(dinos: readonly Dino[], won: readonly string[], isOpen: (d: Dino) => boolean): Dino[] {
  const place = (d: Dino): number => (won.includes(d.id) ? -1 - won.indexOf(d.id) : isOpen(d) ? 0 : 1);
  return [...dinos].sort((a, b) => place(a) - place(b));
}

/** Letters to change, add or take away before `typed` is the beginning of `name`. */
function slips(typed: string, name: string): number {
  let row = Array.from({ length: name.length + 1 }, (_, i) => i);
  for (let i = 1; i <= typed.length; i++) {
    const next = [i];
    for (let j = 1; j <= name.length; j++) next[j] = Math.min(next[j - 1]! + 1, row[j]! + 1, row[j - 1]! + (typed[i - 1] === name[j - 1] ? 0 : 1));
    row = next;
  }
  return Math.min(...row);
}
/** One wrong letter in a short word, two in a long one. Under five letters nearly everything is near something. */
const near = (typed: string, name: string): boolean => [[typed, name], [sound(typed), sound(name)]].some(([a, b]) => a!.length > 4 && slips(a!, b!) <= (a!.length < 8 ? 1 : 2));

/** For a search that found nothing: the three animals whose names, or words, are least unlike what was typed. None when it is like nothing at all. */
export function nearest(dinos: readonly Dino[], q: string, lang: Lang): Dino[] {
  const typed = q.split(/[\s,-]+/).map(plain).filter((w) => !FILLER[lang].includes(w)).map(sound).filter((w) => w.length > 3);
  const off = (d: Dino): number => {
    const words = [d.name, ...d.name.split(' '), ...kinds(lang, d)].map((x) => sound(plain(x)));
    const named = Math.min(1, ...typed.flatMap((w) => d.name.split(' ').map((x) => slips(w, sound(plain(x))) / w.length))); // a name says more than the rest
    return Math.min(named, typed.reduce((sum, w) => sum + Math.min(1, ...words.map((x) => slips(w, x) / w.length)), 0) / typed.length);
  };
  return dinos.map((d) => ({ d, off: off(d) })).filter((x) => x.off <= 0.34).sort((a, b) => a.off - b.off).slice(0, 3).map((x) => x.d);
}

/**
 * The animals that pass every chosen filter. Without a search in catalogue order. With one, the best answers first:
 * the name itself, or its short form with the first word cut to a letter ("T. rex"); then names a slip or two away;
 * then animals where every word is in the name or begins a word for its kind, food, time or traits ("flygödla krita", "horn");
 * then those that also took such food. The cards' texts are never searched: they mention other animals, and what this one did not have.
 * Words nobody has are passed over when others are left. A word for size sorts what the other words find: "störst", "stor flygödla".
 */
export function filterDinos(dinos: readonly Dino[], f: Filter, favorites: readonly string[], lang: Lang): Dino[] {
  const all = f.q.split(/[\s,-]+/);
  const told = all.filter((w) => !FILLER[lang].includes(plain(w)));
  const words = told.some((w) => plain(w)) ? told : all;
  if (words.length < all.length) f = { ...f, q: words.join(' ') };
  const size = SIZES.find(([, own]) => words.some((w) => own[lang].split(' ').map(plain).includes(plain(w))));
  if (!size) return find(dinos, f, favorites, lang);
  const own = size[1][lang].split(' ').map(plain);
  const q = words.filter((w) => !own.includes(plain(w))).join(' ');
  return find(dinos, { ...f, q }, favorites, lang).sort((a, b) => size[0] * (b.weightKg - a.weightKg)).slice(0, SIZED);
}

function find(dinos: readonly Dino[], f: Filter, favorites: readonly string[], lang: Lang): Dino[] {
  const q = plain(f.q);
  const typed = f.q.split(/[\s,-]+/).map(plain).filter(Boolean);
  // Two letters are a name being typed, not a word yet.
  const isKind = (d: Dino, w: string): boolean => w.length > 2 && kinds(lang, d).some((x) => x.startsWith(w));
  const inMeaning = new Set(typed.filter((w) => !dinos.some((d) => plain(d.name).includes(w) || isKind(d, w)) && dinos.some((d) => named(lang, d, w))));
  const begins = (d: Dino, w: string): boolean => isKind(d, w) || (inMeaning.has(w) && named(lang, d, w));
  const known = new Set(typed.filter((w) => dinos.some((d) => plain(d.name).includes(w) || begins(d, w))));
  // A word nobody has, near one that somebody has ("fjädar"), stands for that one.
  const vocabulary = (): string[] => [...new Set(dinos.flatMap((d) => kinds(lang, d)))].filter((x) => x.length > 4);
  const meant = new Map(typed.filter((w) => w.length > 4 && !known.has(w)).map((w) => [w, vocabulary().filter((x) => near(w, x)).sort((a, b) => slips(w, a) - slips(w, b))[0]]));
  // What it ate is looked up as well: "fisk" is the fish-eaters, and then the others that took fish. Not a name or a trait: "långhals" is not the one that ate them.
  const noFood = new Set(typed.filter((w) => dinos.some((d) => plain(d.name).includes(w) || traitWords(lang, d.id).some((x) => plain(x).startsWith(w)))));
  const ate = (d: Dino, w: string): boolean => w.length > 2 && !noFood.has(w) && mealOf(d)[lang].split(' ').some((x) => plain(x).startsWith(w));
  const left = typed.filter((w) => known.has(w) || meant.get(w) || w.length < 3);
  const rank = (d: Dino): number => {
    const name = plain(d.name);
    if (name.includes(q) || plain(d.name.replace(/^(\p{L})\p{L}+ /u, '$1 ')).includes(q)) return 0;
    if (typed.some((w) => !known.has(w)) && near(q, name)) return 1 + slips(q, name) / 10;
    if (!typed.length) return Infinity;
    if (typed.every((w) => name.includes(w) || begins(d, w))) return 2;
    return typed.every((w) => name.includes(w) || begins(d, meant.get(w) ?? w) || ate(d, w)) ? 3 : left.length && left.length < typed.length && left.every((w) => name.includes(w) || begins(d, meant.get(w) ?? w)) ? 4 : Infinity;
  };
  return dinos
    .filter(
      (d) =>
        (!f.fav || favorites.includes(d.id)) &&
        (!f.period || d.period === f.period) &&
        (!f.diet || d.diet === f.diet) &&
        (!f.group || d.group === f.group),
    )
    .map((d) => ({ d, rank: rank(d) }))
    .filter((x) => x.rank < Infinity)
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.d);
}
