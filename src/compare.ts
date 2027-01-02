import type { Lang } from './dinos.ts';

// An animal's length and weight as a row of things a child knows. Drawn here as small SVGs, the long ones to scale.

interface Thing {
  /** Metres for a length, kilos for a weight. */
  size: number;
  name: Record<Lang, readonly [one: string, many: string]>;
  /** Width and height of the drawing. For a length, width : height is the real thing's, but for the pencil: a true one is a hairline beside a child. */
  box: readonly [number, number];
  /** Empty strip at each end of the drawing, left out so that the thing is as long as its place in the row. */
  edge?: number;
  art: string;
}

const wheel = (x: number, y: number, r: number): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2e2a20"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#d8cdb4"/>`;
export const PERSON = '<circle cx="15" cy="11" r="10"/><path d="M8 24h14l6 30-5 2-3-14v20l3 36h-7l-1-30-1 30H7l3-36V42L7 56l-5-2z"/>';
const CAR: Omit<Thing, 'size'> = {
  name: { sv: ['en bil', 'bilar'], en: ['a car', 'cars'] },
  box: [45, 16],
  edge: 1,
  art: `<path d="M1 12c0-4 2-5 8-6 4-4 7-5.5 13-5.5 7 0 10 2 14 5.5 6 .5 8 2 8 6 0 1-.5 1.5-1.5 1.5H2.5C1.5 13.5 1 13 1 12z" fill="#c2412d"/><path d="M12 6c3-3 5-3.7 9-3.7V6zM23 2.3c4 0 7 1 10 3.7H23z" fill="#dcecee"/>${wheel(10, 12.5, 3.3)}${wheel(35, 12.5, 3.3)}`,
};

/** Longest first. A bus is a city bus, a bike a grown-up's, a ruler the long one at school. */
export const LONG: readonly Thing[] = [
  { size: 12, name: { sv: ['en buss', 'bussar'], en: ['a bus', 'buses'] }, box: [120, 33], edge: 1, art: `<rect x="1" y="1" width="118" height="27" rx="4" fill="#2d6ca8"/><path d="M6 5h15v10H6zM24 5h15v10H24zM42 5h15v10H42zM60 5h15v10H60zM78 5h15v10H78zM97 5h17v19H97z" fill="#dcecee"/><path d="M1 19h94v3H1z" fill="#e3a43c"/>${wheel(26, 27, 5.5)}${wheel(88, 27, 5.5)}` },
  { size: 7.5, name: { sv: ['en brandbil', 'brandbilar'], en: ['a fire engine', 'fire engines'] }, box: [75, 28], edge: 1, art: `<path d="M1 6h48v17H1z" fill="#c2412d"/><path d="M50 4h16c5 0 7 5 8 11v8H50z" fill="#c2412d"/><path d="M54 7h11c3 0 4 3 5 7H54z" fill="#dcecee"/><path d="M4 9h12v9H4zM19 9h12v9H19zM34 9h12v9H34z" fill="#a33423"/><path d="M1 20h73v2.5H1z" fill="#f6eedc"/><path d="M3 1.5h44M3 4.5h44M7 1.5v3M14 1.5v3M21 1.5v3M28 1.5v3M35 1.5v3M42 1.5v3" stroke="#8a8f96" stroke-width="1.2"/><rect x="57" y="1" width="6" height="3" rx="1.2" fill="#2d6ca8"/>${wheel(14, 23, 4.5)}${wheel(62, 23, 4.5)}` },
  { size: 6.6, name: { sv: ['en husbil', 'husbilar'], en: ['a motorhome', 'motorhomes'] }, box: [66, 29], edge: 1, art: `<path d="M1 3c0-1.5 1-2.5 2.5-2.500H50c3 0 5 2 5 5v2l3 1 5 6c1.5.5 2 2 2 4v5H1z" fill="#f6eedc" stroke="#b9ab8c"/><path d="M1 16h64v4H1z" fill="#2f7d4a"/><path d="M5 5h10v7H5zM29 5h10v7H29zM48 8.500h8l4 6H48z" fill="#9cc3cf"/><path d="M19 5h7v17h-7z" fill="#dccfae" stroke="#b9ab8c" stroke-width=".8"/>${wheel(13, 24, 4.5)}${wheel(54, 24, 4.5)}` },
  { size: 4.5, ...CAR },
  { size: 2, name: { sv: ['en säng', 'sängar'], en: ['a bed', 'beds'] }, box: [20, 7], edge: 0.5, art: '<g transform="translate(0 -2)"><path d="M.5 1.5h1.5v7.5H.5zM18 3h1.5v6H18z" fill="#8a5a12"/><path d="M2 5h16v2.5H2z" fill="#a8742c"/><rect x="2.3" y="2.6" width="4.5" height="2.4" rx="1.1" fill="#fff" stroke="#b9ab8c" stroke-width=".3"/><path d="M6.5 3.4h11.5V5.5H6.5z" fill="#c2412d"/></g>' },
  { size: 1.8, name: { sv: ['en cykel', 'cyklar'], en: ['a bike', 'bikes'] }, box: [18, 11], art: '<g fill="none" stroke="#2e2a20" stroke-width=".8"><circle cx="3.6" cy="7.4" r="3.1"/><circle cx="14.4" cy="7.4" r="3.1"/></g><path d="M3.6 7.4L6 3.2h6.4l-4 4.2zM6 3.2l2.4 4.2M14.4 7.4L12 1.5h-1.6M5 2h2.4" fill="none" stroke="#c2412d" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>' },
  { size: 1.4, name: { sv: ['en kvast', 'kvastar'], en: ['a broom', 'brooms'] }, box: [14, 3], edge: 0.3, art: '<path d="M.3 1h10v1H.3z" fill="#a8742c"/><path d="M10 .9L13.7 0v3L10 2.1z" fill="#e3a43c"/><path d="M10 .8h.8v1.4H10z" fill="#c2412d"/>' },
  { size: 0.68, name: { sv: ['ett tennisracket', 'tennisracketar'], en: ['a tennis racket', 'tennis rackets'] }, box: [68, 26], edge: 1, art: '<path d="M12 4v18M16 2v22M20 2v22M24 3v20M28 5v16M5 9h26M3 13h30M5 17h26" stroke="#b9ab8c" stroke-width=".7"/><ellipse cx="18" cy="13" rx="15.5" ry="11.5" fill="none" stroke="#c2412d" stroke-width="3"/><path d="M32 8l13 4v2l-13 4" fill="none" stroke="#c2412d" stroke-width="2.5"/><path d="M44 11h23v4H44z" fill="#2e2a20"/>' },
  { size: 0.5, name: { sv: ['en kudde', 'kuddar'], en: ['a pillow', 'pillows'] }, box: [50, 16], art: '<path d="M2 3c8-2 38-2 46 0 1 3 1 8 0 11-8 2-38 2-46 0-1-3-1-8 0-11z" fill="#8fb7d6" stroke="#2d6ca8" stroke-width="1.5"/>' },
  { size: 0.3, name: { sv: ['en linjal', 'linjaler'], en: ['a ruler', 'rulers'] }, box: [60, 9], art: '<rect x="1" y=".6" width="58" height="7.8" rx="1.5" fill="#c2412d" stroke="#7a2417" stroke-width="1.2"/><path d="M5 1.2v3.8M10 1.2v2.2M15 1.2v2.2M20 1.2v3.8M25 1.2v2.2M30 1.2v3.8M35 1.2v2.2M40 1.2v3.8M45 1.2v2.2M50 1.2v2.2M55 1.2v3.8" stroke="#fff" stroke-width="1"/>' },
  { size: 0.225, name: { sv: ['en bilderbok', 'bilderböcker'], en: ['a picture book', 'picture books'] }, box: [22, 15], art: '<rect x=".3" y=".3" width="21.4" height="14.4" rx="1" fill="#2d6ca8"/><path d="M.3 1.300c0-.6.4-1 1-1H3v14.400H1.300c-.6 0-1-.4-1-1z" fill="#1e4c78"/><circle cx="12.5" cy="6" r="3.6" fill="#e9b62f"/><path d="M5 12h15" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>' },
  { size: 0.2, name: { sv: ['en banan', 'bananer'], en: ['a banana', 'bananas'] }, box: [20, 7], art: '<path d="M1 1.5c3 3 13 3.5 17-.8l1.5.6C17 7.5 4.5 8 .5 2.8z" fill="#e9b62f" stroke="#8a5a12" stroke-width=".5"/>' },
  { size: 0.175, name: { sv: ['en blyertspenna', 'blyertspennor'], en: ['a pencil', 'pencils'] }, box: [35, 7], art: '<rect x=".3" y=".4" width="5" height="6.2" rx="1.5" fill="#e08a8a" stroke="#7a4a12" stroke-width=".6"/><path d="M5 .4h2v6.200H5z" fill="#8a8f96"/><path d="M7 .4h19v6.200H7z" fill="#e9b62f" stroke="#7a4a12" stroke-width=".6"/><path d="M7 2.500h19v2H7z" fill="#c98a1e"/><path d="M26 .4l9 3.100-9 3.100z" fill="#f0d3a0" stroke="#7a4a12" stroke-width=".6" stroke-linejoin="round"/><path d="M31.500 2.300l3.500 1.200-3.500 1.200z" fill="#2e2a20"/>' },
];

/** Heaviest first: a big African elephant (the same seven tonnes as in the cards' own texts), a car, a riding horse, a grown-up, a child of eight, a cat, a carton of milk, an egg, a mouse. */
export const HEAVY: readonly Thing[] = [
  { size: 7000, name: { sv: ['en elefant', 'elefanter'], en: ['an elephant', 'elephants'] }, box: [66, 50], art: '<path d="M60 18c4 5 4 11 3 16" fill="none" stroke="#6f7680" stroke-width="2"/><path d="M24 30h9v19h-9zM50 28h9v21h-9z" fill="#6f7680"/><ellipse cx="40" cy="20" rx="22" ry="16" fill="#8d949d"/><path d="M31 30h9v19h-9zM44 30h9v19h-9z" fill="#8d949d"/><path d="M8 20c-3 10-4 18-1 25" fill="none" stroke="#8d949d" stroke-width="6" stroke-linecap="round"/><circle cx="16" cy="17" r="11.5" fill="#8d949d"/><path d="M10 26c0 4-3 6-7 6 3-2 3-4 3-7z" fill="#fffaf0" stroke="#6f7680" stroke-width=".6"/><path d="M19 7c9-4 14 3 12 12-1 7-6 11-10 8-4-4-5-15-2-20z" fill="#6f7680"/><circle cx="11" cy="15" r="1.5" fill="#2e2a20"/>' },
  { size: 1500, ...CAR },
  { size: 500, name: { sv: ['en häst', 'hästar'], en: ['a horse', 'horses'] }, box: [62, 54], art: '<path d="M54 21c6 2 7 12 5 20-4-4-6-10-7-16z" fill="#4b2c14"/><path d="M25 32l-2 21M30 32l1 21M46 30l4 11-2 12M51 28l5 12-1 13" stroke="#7a4a22" stroke-width="4.2" fill="none"/><path d="M11 5l3-4 2 4c6 4 9 9 13 12 8 1 15-1 22 1 6 2 6 12 1 16-9 3-20 3-28 0-5-3-6-10-9-17-2 2-5 4-9 5-3 0-4-3-3-5z" fill="#9a602e"/><path d="M15 4c8 2 12 7 15 14-6-2-9-5-12-10z" fill="#4b2c14"/><circle cx="12" cy="9" r="1.2" fill="#2e2a20"/>' },
  { size: 75, name: { sv: ['en vuxen', 'vuxna'], en: ['a grown-up', 'grown-ups'] }, box: [30, 100], art: `<g fill="#2d6ca8">${PERSON}</g>` },
  { size: 25, name: { sv: ['ett barn', 'barn'], en: ['a child', 'children'] }, box: [30, 100], art: `<g fill="#2f5a3c">${PERSON}</g>` },
  { size: 4.5, name: { sv: ['en katt', 'katter'], en: ['a cat', 'cats'] }, box: [44, 50], art: '<path d="M33 44c9 0 10-8 6-14" fill="none" stroke="#c87a2e" stroke-width="4" stroke-linecap="round"/><path d="M21 20c10 0 16 14 15 24 0 3-2 5-5 5H11c-3 0-5-2-5-5C5 34 11 20 21 20z" fill="#e09a4a"/><path d="M9 3l7 5h10l7-5 1 13c0 8-6 12-13 12S8 24 8 16z" fill="#e09a4a"/><path d="M21 8v5M17 8.5l1 4M25 8.5l-1 4" stroke="#a8561a" stroke-width="1.6" stroke-linecap="round"/><circle cx="15.5" cy="17" r="1.8" fill="#2e2a20"/><circle cx="26.5" cy="17" r="1.8" fill="#2e2a20"/><path d="M19.5 20.5h3L21 22.5z" fill="#a8561a"/><path d="M14 48v-6M28 48v-6" stroke="#c87a2e" stroke-width="1.6" stroke-linecap="round"/>' },
  { size: 1, name: { sv: ['ett mjölkpaket', 'mjölkpaket'], en: ['a carton of milk', 'cartons of milk'] }, box: [28, 50], art: '<path d="M2 14L8 4h12l6 10v35H2z" fill="#fff" stroke="#665b47" stroke-width="1.5"/><path d="M8 1h12v4H8zM2 24h24v14H2z" fill="#2d6ca8"/><path d="M2 14h24" stroke="#665b47"/><circle cx="14" cy="31" r="4" fill="#fff"/>' },
  { size: 0.06, name: { sv: ['ett ägg', 'ägg'], en: ['an egg', 'eggs'] }, box: [38, 50], art: '<path d="M19 2c9 0 17 17 17 28 0 11-7 18-17 18S2 41 2 30C2 19 10 2 19 2z" fill="#f4e3c8" stroke="#a8742c" stroke-width="1.8"/><path d="M11 22c1-5 3-8 5-10" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>' },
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

export const drawThing = ({ box: [w, h], edge = 0, art }: Thing): string => `<svg viewBox="${edge} 0 ${w - 2 * edge} ${h}">${art}</svg>`;
export const drawRow = ({ thing, count }: Row): string => drawThing(thing).repeat(count);
