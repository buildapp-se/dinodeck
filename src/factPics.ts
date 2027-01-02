import { onMap } from './places.ts';
import { PAINTED_FACTS } from './painted.ts';

// One small picture for every "Did you know?", so a child who cannot read gets those facts too. Painted
// (tools/make-pictures.py), except where the place is the point: those are maps, drawn here because they have to be exact.
// shortcut: no test sees that a painting still fits a fact that is rewritten, look at public/img/fact/<id>-<n>.webp then.

const HOT = '#c2412d';
const pic = (art: string): string => `<svg viewBox="0 0 140 100">${art}</svg>`;
const arrow = (d: string, head: string): string => `<path d="${d}" fill="none" stroke="${HOT}" stroke-width="4" stroke-linecap="round"/><path d="${head}" fill="none" stroke="${HOT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A piece of the world map around a place, `wide` % of the world across, with a dot on each find. */
const mapOf = (wide: number, lat: number, lon: number, ...dots: readonly (readonly [number, number])[]): string => {
  const [w, h] = [14000 / wide, (14000 / wide) * (174 / 295)];
  const c = onMap(lat, lon);
  const [x, y] = [70 - (c.x / 100) * w, Math.max(100 - h, 50 - (c.y / 100) * h)];
  return `<rect width="140" height="100" fill="#bcd9dc"/><image href="img/world.svg" x="${x}" y="${y}" width="${w}" height="${h}"/>${dots.map(([a, o]) => { const p = onMap(a, o); return `<circle cx="${x + (p.x / 100) * w}" cy="${Math.min(91, y + (p.y / 100) * h)}" r="6" fill="${HOT}" stroke="#fff" stroke-width="2.500"/>`; }).join('')}`;
};

/** The facts shown on a map. The word has to be in the Swedish fact (text.test.ts). */
export const FACT_MAPS: readonly (readonly [id: string, fact: number, word: string, art: string])[] = [
  ['pteranodon', 2, 'USA', pic(mapOf(38, 40, -98, [38.9, -100.5]))],
  ['plateosaurus', 1, 'Nordsjön', pic(mapOf(18, 57, 6, [61, 2]))],
  ['edmontosaurus', 1, 'Alaska', pic(mapOf(46, 54, -120, [40, -105], [69, -150]))],
  ['quetzalcoatlus', 2, 'Texas', pic(mapOf(34, 34, -98, [29.3, -103.2]))],
  ['cryolophosaurus', 1, 'Antarktis', pic(mapOf(60, -70, 120, [-84, 165]))],
  ['ouranosaurus', 2, 'Venedig', pic(mapOf(30, 30, 10, [13.5, 2.1], [45.4, 12.3]))],
  ['archelon', 1, 'Wien', pic(mapOf(18, 48, 14, [48.2, 16.4]))],
  ['dilophosaurus', 2, 'Arizona', pic(mapOf(38, 40, -98, [35.8, -111.3]))],
  ['shonisaurus', 2, 'Nevada', pic(mapOf(38, 40, -98, [38.9, -117.6]))],
  ['deinocheirus', 2, 'Mongoliet', pic(`${mapOf(44, 46, 55, [45, 104], [49, 8])}${arrow('M34 34C52 12 88 14 103 38', 'M92 35l12 5 2-13')}`)],
  ['jakapil', 1, 'Sydamerika', pic(mapOf(50, -22, -60, [-39.6, -68.5]))],
];

/** The picture beside fact 0, 1 or 2. */
export const factPic = (id: string, fact: number): string => (PAINTED_FACTS.has(`${id}-${fact}`) ? `<img class="fact-pic" src="img/fact/${id}-${fact}.webp" width="560" height="400" alt="">` : FACT_MAPS.find((p) => p[0] === id && p[1] === fact)![3]);
