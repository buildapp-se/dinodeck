import type { Diet, Dino, Group, Lang, Period } from './dinos.ts';
import { LINE } from './kin.ts';
import { mealOf } from './meals.ts';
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

/** Letters and digits only, lower case, without dots and rings: "T. rex", "t-rex" and "trex" are the same search, and so are "flygödla" and "flygodla". */
const plain = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '');

/** Everyday words for a branch of the family tree (src/kin.ts), where the cards' own words differ. */
const FAMILY: Record<string, Record<Lang, string>> = {
  longnecks: { sv: 'långhals långhalsar', en: 'longneck long-necks' },
  dromaeosaurs: { sv: 'raptor raptorer', en: 'raptors' },
  hadrosaurs: { sv: 'anknäbb anknäbbar', en: 'duckbills duck-billed' },
  armoured: { sv: 'pansardinosaurie pansar', en: 'armoured armored armour armor' },
  stegosaurs: { sv: 'ryggplattor', en: 'plated' },
  birds: { sv: 'fågel fåglar', en: 'birds' },
  turtles: { sv: 'sköldpadda sköldpaddor', en: 'turtles tortoise' },
};
const kinds = (lang: Lang, d: Dino): string[] =>
  [...searchWords(lang, d), ...(LINE[d.id] ?? []).flatMap((step) => FAMILY[step]?.[lang].split(' ') ?? [])].map(plain);

/** "Störst" is not written on a card: these words put the heaviest, or the lightest, first. */
const SIZES: readonly (readonly [1 | -1, Record<Lang, string>])[] = [
  [1, { sv: 'stor stora stort störst största större jättestor jättestora', en: 'big bigger biggest large larger largest huge giant' }],
  [-1, { sv: 'liten litet lilla små minst minsta mindre', en: 'small smaller smallest little tiny tiniest' }],
];
/** As many as "the big ones" can be before the word means nothing. */
const SIZED = 12;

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
const near = (typed: string, name: string): boolean => typed.length > 4 && slips(typed, name) <= (typed.length < 8 ? 1 : 2);

/** The card's texts as one string, with a space before each word. */
const texts = (lang: Lang, d: Dino): string => ['', ...[d.meaning, d.short, d.long, ...d.facts].map((x) => x[lang])].join(' ').split(/\s+/).map(plain).join(' ');
/** Three letters have to begin a word ("ägg" is not "lägg"), longer ones may sit inside one ("horn" in "noshorn"). */
const says = (own: string, w: string): boolean => own.includes(w.length < 4 ? ` ${w}` : w);
/** "fjäder" is also "fjädrar", "segel" is also "seglet". */
const forms = (w: string): string[] => [w, ...(/[^aeiouy]e[lnr]$/.test(w) ? [w.slice(0, -2) + w.slice(-1)] : [])];

/**
 * The animals that pass every chosen filter. Without a search in catalogue order. With one, the best answers first:
 * the name itself, or its short form with the first word cut to a letter ("T. rex"); then names a slip or two away;
 * then animals where every word is in the name or begins a word for its kind, food or time ("flygödla krita");
 * then those whose own texts have the words ("horn"). A word that is part of a name or stands for a kind is never looked up in the texts:
 * "rex" is not every card that mentions T. rex, nor "flyg" the birds that could not.
 * A word for size sorts what the other words find: "störst", "stor flygödla".
 */
export function filterDinos(dinos: readonly Dino[], f: Filter, favorites: readonly string[], lang: Lang): Dino[] {
  const words = f.q.split(/[\s,-]+/);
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
  const begins = (d: Dino, w: string): boolean => w.length > 2 && kinds(lang, d).some((x) => x.startsWith(w));
  const known = new Set(typed.filter((w) => dinos.some((d) => plain(d.name).includes(w) || begins(d, w))));
  // What it ate is always looked up: "fisk" is the fish-eaters, and then the others that took fish as well.
  const ate = (d: Dino, w: string): boolean => w.length > 2 && mealOf(d)[lang].split(' ').some((x) => plain(x).startsWith(w));
  const rank = (d: Dino): number => {
    const name = plain(d.name);
    if (name.includes(q) || plain(d.name.replace(/^(\p{L})\p{L}+ /u, '$1 ')).includes(q)) return 0;
    if (typed.some((w) => !known.has(w)) && near(q, name)) return 1 + slips(q, name) / 10;
    if (!typed.length) return Infinity;
    if (typed.every((w) => name.includes(w) || begins(d, w))) return 2;
    const own = texts(lang, d);
    return typed.every((w) => name.includes(w) || begins(d, w) || ate(d, w) || (w.length > 2 && !known.has(w) && forms(w).some((x) => says(own, x)))) ? 3 : Infinity;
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
