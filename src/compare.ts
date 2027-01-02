import type { Lang } from './dinos.ts';

// An animal's length and weight as a row of things a child knows.

interface Thing {
  /** Metres for a length, kilos for a weight. */
  size: number;
  name: Record<Lang, readonly [one: string, many: string]>;
  /** Width and height of the drawing. For a length, width : height is the real thing's, but for the pencil: a true one is a hairline beside a child. */
  box: readonly [number, number];
  art: string;
}

/** A painting (tools/make-pictures.py), cut out to its edges: the box is as high as the thing was painted. */
const painted = (name: string, w: number, share: number): Pick<Thing, 'box' | 'art'> => ({ box: [w, w * share], art: `<image href="img/thing/${name}.webp" width="${w}" height="${w * share}" preserveAspectRatio="none"/>` });
/** The child beside every animal and a grown-up, 100 high and centred in 30. */
export const PERSON = '<image href="img/thing/child.webp" width="30" height="100"/>';
export const GROWN_UP = '<image href="img/thing/grown-up.webp" x="-2.5" width="35" height="100"/>';
const CAR: Omit<Thing, 'size'> = { name: { sv: ['en bil', 'bilar'], en: ['a car', 'cars'] }, ...painted('car', 45, 0.442) };

/** Longest first. A bus is a city bus, a bike a grown-up's, a ruler the long one at school. */
export const LONG: readonly Thing[] = [
  { size: 12, name: { sv: ['en buss', 'bussar'], en: ['a bus', 'buses'] }, ...painted('bus', 120, 0.289) },
  { size: 7.5, name: { sv: ['en brandbil', 'brandbilar'], en: ['a fire engine', 'fire engines'] }, ...painted('fire-engine', 75, 0.397) },
  { size: 6.6, name: { sv: ['en husbil', 'husbilar'], en: ['a motorhome', 'motorhomes'] }, ...painted('motorhome', 66, 0.462) },
  { size: 4.5, ...CAR },
  { size: 2, name: { sv: ['en säng', 'sängar'], en: ['a bed', 'beds'] }, ...painted('bed', 20, 0.325) },
  { size: 1.8, name: { sv: ['en cykel', 'cyklar'], en: ['a bike', 'bikes'] }, ...painted('bike', 18, 0.595) },
  { size: 1.4, name: { sv: ['en kvast', 'kvastar'], en: ['a broom', 'brooms'] }, ...painted('broom', 14, 0.288) },
  { size: 0.68, name: { sv: ['ett tennisracket', 'tennisracketar'], en: ['a tennis racket', 'tennis rackets'] }, ...painted('tennis-racket', 68, 0.383) },
  { size: 0.5, name: { sv: ['en kudde', 'kuddar'], en: ['a pillow', 'pillows'] }, ...painted('pillow', 50, 0.284) },
  { size: 0.3, name: { sv: ['en linjal', 'linjaler'], en: ['a ruler', 'rulers'] }, ...painted('ruler', 60, 0.137) },
  { size: 0.225, name: { sv: ['en bilderbok', 'bilderböcker'], en: ['a picture book', 'picture books'] }, ...painted('picture-book', 22, 0.663) },
  { size: 0.2, name: { sv: ['en banan', 'bananer'], en: ['a banana', 'bananas'] }, ...painted('banana', 20, 0.38) },
  { size: 0.175, name: { sv: ['en blyertspenna', 'blyertspennor'], en: ['a pencil', 'pencils'] }, ...painted('pencil', 35, 0.172) },
];

/** Heaviest first: a big African elephant (the same seven tonnes as in the cards' own texts), a car, a riding horse, a grown-up, a child of eight, a cat, a carton of milk, an egg, a mouse. */
export const HEAVY: readonly Thing[] = [
  { size: 7000, name: { sv: ['en elefant', 'elefanter'], en: ['an elephant', 'elephants'] }, ...painted('elephant', 66, 0.692) },
  { size: 1500, ...CAR },
  { size: 500, name: { sv: ['en häst', 'hästar'], en: ['a horse', 'horses'] }, ...painted('horse', 62, 0.815) },
  { size: 75, name: { sv: ['en vuxen', 'vuxna'], en: ['a grown-up', 'grown-ups'] }, ...painted('grown-up', 34.4, 2.911) },
  { size: 25, name: { sv: ['ett barn', 'barn'], en: ['a child', 'children'] }, ...painted('child', 28.2, 3.544) },
  { size: 4.5, name: { sv: ['en katt', 'katter'], en: ['a cat', 'cats'] }, ...painted('cat', 36.7, 1.363) },
  { size: 1, name: { sv: ['ett mjölkpaket', 'mjölkpaket'], en: ['a carton of milk', 'cartons of milk'] }, ...painted('milk-carton', 24.9, 2.011) },
  { size: 0.06, name: { sv: ['ett ägg', 'ägg'], en: ['an egg', 'eggs'] }, ...painted('egg', 35.7, 1.4) },
  { size: 0.02, name: { sv: ['en mus', 'möss'], en: ['a mouse', 'mice'] }, box: [60, 34], art: '<path d="M44 26c8 4 12-2 15-8" fill="none" stroke="#b58277" stroke-width="2.5" stroke-linecap="round"/><path d="M3 25C8 15 16 11 26 10c13-1 22 7 21 16 0 4-2 6-5 6H9c-4 0-7-3-6-7z" fill="#8b8175"/><circle cx="22" cy="11" r="7" fill="#b58277" stroke="#8b8175" stroke-width="2.5"/><circle cx="11" cy="21" r="1.7" fill="#2e2a20"/><circle cx="3" cy="26" r="2" fill="#b58277"/>' },
];

export interface Row {
  thing: Thing;
  count: number;
}

/** No two cars are equally long: this much longer or shorter than `size` is still one of them. */
const GIVE = 0.06;

/** A length as at most six things laid end to end that start and stop exactly where the animal does: the biggest that comes out whole when each is at most a little longer or shorter than usual. */
export function lengthRow(metres: number): Row {
  for (const thing of LONG) {
    const count = Math.round(metres / thing.size);
    if (count > 0 && count <= 6 && Math.abs((count * thing.size) / metres - 1) <= GIVE) return { thing, count };
  }
  throw new Error(`no row of things for ${metres} m`);
}

/** The biggest thing that gives a true row of at most `max`: within a tenth, or else the closest there is. */
export function rowOf(things: readonly Thing[], value: number, max: number): Row {
  const rows = things
    .map((thing) => ({ thing, count: Math.max(1, Math.round(value / thing.size)) }))
    .filter((r) => r.count <= max)
    .map((r) => ({ ...r, off: Math.abs(r.count * r.thing.size - value) / value }));
  return rows.find((r) => r.off <= 0.1 + 1e-9) ?? rows.reduce((a, b) => (b.off < a.off ? b : a));
}

/** "en buss", "3 bussar". */
export const rowName = (lang: Lang, { thing, count }: Row): string => (count === 1 ? thing.name[lang][0] : `${count}\u00a0${thing.name[lang][1]}`);

export const drawThing = ({ box: [w, h], art }: Thing): string => `<svg viewBox="0 0 ${w} ${h}">${art}</svg>`;
export const drawRow = ({ thing, count }: Row): string => drawThing(thing).repeat(count);
