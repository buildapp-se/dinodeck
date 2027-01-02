import { onMap } from './places.ts';
import { drawMeal } from './meals.ts';
import { HEAVY, LONG, PERSON } from './compare.ts';
import { SIDES, sideSrc } from './side.ts';

// One small picture for the first "Did you know?" on each page, and on most pages one more, so a child who cannot read gets those facts too.
// Lengths set side by side in a picture are to scale with each other.

const INK = '#4a4438';
const HOT = '#c2412d';
const BONE = '#f6ead0';
const LINE = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const LEAF = '#5f8f48';
const SKIN = '#b9c9a6';

const pic = (art: string): string => `<svg viewBox="0 0 140 100">${art}</svg>`;
/** A piece moved to x, y, made s times as big and turned. */
const at = (x: number, y: number, art: string, s = 1, turn = 0): string => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${art}</g>`;
/** A thing from the size pictures, w wide, standing at x, y. */
function thing(name: string, x: number, y: number, w: number): string {
  const found = [...LONG, ...HEAVY].find((t) => t.name.sv[0] === name);
  if (!found) throw new Error(`no such thing: ${name}`);
  const s = w / found.box[0];
  return at(x, y - found.box[1] * s, found.art, s);
}
const person = (x: number, floor: number, h: number, fill = '#2f5a3c'): string => at(x, floor - h, `<g fill="${fill}">${PERSON}</g>`, h / 100);
/** An animal's own shape, w wide, standing at x, y. */
const side = (id: string, x: number, y: number, w: number): string => `<image href="${sideSrc(id)}" x="${x}" y="${y - w * SIDES[id]!.h}" width="${w}" height="${w * SIDES[id]!.h}"/>`;
const floor = (y: number): string => `<path d="M4 ${y}h132" stroke="#c9b98f" stroke-width="2.5" stroke-linecap="round"/>`;
const many = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join('');

/** A bone lying down, w long. */
const bone = (w: number, fill = BONE): string => `<path d="M10 5c-3-6-12-4-10 2-4 1-4 7 0 8-2 6 7 8 10 2h${w - 20}c3 6 12 4 10-2 4-1 4-7 0-8 2-6-7-8-10-2z" fill="${fill}" ${LINE}/>`;
/** A tooth or a claw, point down and a little bent, 20 wide and 60 high. */
const tooth = `<path d="M1 3c6-4 13-4 19 0 1 20-3 40-15 57C2 42 0 22 1 3z" fill="${BONE}" ${LINE}/>`;
/** A claw lying down, 80 long, the point to the right. */
const claw = `<path d="M2 6C-2 14 0 26 8 30 34 20 60 24 80 38 70 10 36-6 2 6z" fill="#6d6253" ${LINE}/>`;
const egg = (fill: string): string => `<path d="M17 2c9 0 16 15 16 26s-7 17-16 17S1 39 1 28 8 2 17 2z" fill="${fill}" ${LINE}/>`;
const bite = `<path d="M0 0l3 7M7-2l3 7M14-1l2 7" stroke="${HOT}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
/** A ruler of n lengths, each w long. */
const rulers = (n: number, x: number, y: number, w: number): string => many(n, (i) => thing('en linjal', x + i * w, y, w));
const slab = (art: string): string => `<path d="M14 12l46-8 56 6 14 34-8 44-52 8-54-8L6 44z" fill="#d9c7a0" stroke="#a78f5f" stroke-width="2.5" stroke-linejoin="round"/>${art}`;
const query = (x: number, y: number, size = 34): string => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${HOT}" text-anchor="middle">?</text>`;
const stars = [[12, 14], [40, 8], [126, 18], [104, 8], [20, 62], [130, 66], [70, 20], [14, 88], [122, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('');
const space = `<rect width="140" height="100" rx="8" fill="#24304a"/>${stars}`;
const sheep = `<path d="M18 40v12M26 42v10M48 42v10M56 40v12" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M14 38c-9 0-11-12-3-15-2-9 9-13 14-7 5-7 15-6 18 0 7-4 15 1 14 8 9 1 9 14 0 15-8 5-34 5-43-1z" fill="#fffaf0" ${LINE}/><path d="M56 16c6-4 14 0 15 8 0 5-3 9-8 8-6-1-9-8-7-16z" fill="${INK}"/><circle cx="65" cy="22" r="1.6" fill="#fff"/>`;
const goat = `<path d="M18 38v16M24 38v16M48 38v16M54 38v16" stroke="#a8988a" stroke-width="4" stroke-linecap="round"/><path d="M12 22c8-4 30-3 40-2l10-10 12 6-2 6-9 2c-2 8-4 16-10 17H18c-7 0-9-12-6-19z" fill="#f2ece2" ${LINE}/><path d="M62 10C58 4 52 2 46 3M65 10C63 3 58-1 52-2" fill="none" stroke="#8a6a3c" stroke-width="3" stroke-linecap="round"/><path d="M68 22l-1 8" ${LINE}/><circle cx="66" cy="14" r="1.6" fill="${INK}"/><path d="M12 22l-6-5" stroke="#f2ece2" stroke-width="5" stroke-linecap="round"/>`;
/** A chain of neck bones along an arc, and the same for an animal or a person with seven. */
const neck = (n: number, r: number, x0: number, x1: number, y: number, h: number, fill = BONE): string =>
  many(n, (i) => {
    const t = n === 1 ? 0 : i / (n - 1);
    return `<rect x="${x0 + (x1 - x0) * t - r}" y="${y - Math.sin(t * Math.PI) * h - r}" width="${r * 2}" height="${r * 2}" rx="${r * 0.5}" fill="${fill}" stroke="${INK}" stroke-width="1.4"/>`;
  });
const arrow = (d: string, head: string): string => `<path d="${d}" fill="none" stroke="${HOT}" stroke-width="4" stroke-linecap="round"/><path d="${head}" fill="none" stroke="${HOT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
const bedOf = (x: number, y: number, w: number): string => thing('en säng', x, y, w);

export const FACT_PICS: Record<string, string> = {
  'tyrannosaurus-rex': pic(`${at(20, 26, `<path d="M0 6C20-4 60-6 100 14 66 26 24 28 2 24-2 18-3 11 0 6z" fill="${BONE}" ${LINE}/>`)}${thing('en banan', 20, 96, 100)}`),
  triceratops: pic(`${at(12, 34, bone(116), 1)}${at(50, 41, bite)}${at(78, 43, bite)}`),
  stegosaurus: pic(`<path d="M12 62c-6-10 2-24 14-24 4-9 20-10 26-2 10-1 16 10 12 18-2 8-10 12-18 11-12 6-28 5-34-3z" fill="#e6a9a0" ${LINE}/><path d="M26 40c2 6 8 8 14 6M40 62c-2-6 4-10 10-8" fill="none" ${LINE}/><path d="M78 52c4-14 36-16 46-2 4 1 7 2 8 4-1 2-4 3-8 4-10 12-40 11-46-6z" fill="#8cb54a" ${LINE}/>`),
  brachiosaurus: pic(`${floor(94)}${person(28, 94, 72, '#2d6ca8')}${at(98, 94, bone(83), 1, -90)}`),
  velociraptor: pic(`${floor(82)}${side('velociraptor', 2, 82, 72)}<g transform="translate(140 0) scale(-1 1)">${side('protoceratops', 2, 82, 64)}</g>${at(62, 26, `<path d="M8 0v12M-4 4l6 9M20 4l-6 9" stroke="${HOT}" stroke-width="4" stroke-linecap="round"/>`)}`),
  diplodocus: pic(`<path d="M2 20c40 6 80 6 130-6-44 20-90 24-130 22z" fill="${SKIN}" ${LINE}/><path d="M62 44h34M74 52h30" stroke="${HOT}" stroke-width="3.5" stroke-linecap="round"/>${thing('en bil', 50, 92, 78)}<path d="M8 72h30M16 82h24" stroke="${HOT}" stroke-width="3.5" stroke-linecap="round"/>`),
  ankylosaurus: pic(many(6, (i) => at(8 + (i % 3) * 44, 6 + Math.floor(i / 3) * 48, `<path d="M4 12C6-4 30-4 32 12" fill="none" ${LINE}/><path d="M2 12h32l-5 28H7z" fill="#5d93b8" ${LINE}/><ellipse cx="18" cy="12" rx="16" ry="4" fill="#cfe3ee" ${LINE}/>`))),
  pteranodon: pic(`${at(10, 44, bone(120))}${at(66, 12, `<path d="M0 0h26L14 36z" fill="#dfe5e6" ${LINE}/><path d="M4 8l4 2M7 16l3 2M22 8l-4 2M19 16l-3 2" ${LINE}/>`)}`),
  spinosaurus: pic(`${floor(94)}${person(36, 94, 80, '#2d6ca8')}<path d="M84 94c-3-4-2-8 2-10 3-22 2-46 5-66 1-3 5-3 6 0 3 20 2 44 5 66 4 2 5 6 2 10z" fill="${BONE}" ${LINE}/>`),
  allosaurus: pic(`${side('allosaurus', 2, 76, 136)}${[[14, 38], [24, 42], [36, 44], [46, 48], [52, 42], [58, 50], [64, 44], [70, 40], [76, 48], [82, 42], [60, 60], [66, 66], [90, 44], [98, 42], [108, 42], [118, 42], [46, 56], [72, 58], [30, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${HOT}" stroke="#fff" stroke-width=".8"/>`).join('')}`),
  giganotosaurus: pic(`${at(16, 6, `<path d="M2 32C14 20 44 12 74 4c12-4 26-2 32 8 4 10 0 24-4 32l-14-2-6 8-22-6L6 46C0 42-2 36 2 32z" fill="${BONE}" ${LINE}/><path d="M10 46l2 6 3-5 3 6 3-5 3 6 3-5 3 6 3-5 3 6 3-5 3 5" fill="#fff" ${LINE}/><ellipse cx="50" cy="26" rx="12" ry="7" fill="${INK}" transform="rotate(-16 50 26)"/><circle cx="82" cy="18" r="7" fill="${INK}"/>`)}${at(16, 90, at(0, 0, `<g fill="#2d6ca8">${PERSON}</g>`, 1.08, -90))}`),
  carnotaurus: pic(`${side('carnotaurus', 2, 82, 136)}<path d="M62 43c16-5 36-3 54 0-16 6-30 10-46 15-6-4-9-9-8-15z" fill="${HOT}" opacity=".9"/>`),
  dilophosaurus: pic(`<path d="M20 18c30-14 74-12 98 4 14 16 10 46-6 58-28 12-66 12-92 0C6 64 6 34 20 18z" fill="${BONE}" ${LINE}/>${[[38, 34, 14, 10], [70, 28, 14, 9], [100, 38, 13, 11], [34, 62, 12, 11], [64, 58, 15, 13], [96, 66, 14, 10]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#cfe3ee" ${LINE}/>`).join('')}`),
  deinonychus: pic(`${at(6, 14, `<path d="M4 2C30-6 60 8 62 60 48 36 28 24 6 28-2 22-2 8 4 2z" fill="#6d6253" ${LINE}/>`)}${at(80, 14, `<path d="M8 70c-4-14-10-22-8-30 2-4 7-2 9 6l1-32c1-6 7-6 8 0l1 20 2-26c1-6 7-6 8 0v26l4-22c2-5 7-4 7 1l-2 24 5-14c2-5 7-3 6 2l-7 32c-2 8-4 10-6 15z" fill="#e8b98f" ${LINE}/>`)}`),
  compsognathus: pic(`${side('compsognathus', 4, 46, 104)}${side('compsognathus', 32, 94, 104)}`),
  gallimimus: pic(`${floor(88)}${side('gallimimus', 2, 88, 84)}${thing('en häst', 88, 88, 48)}<path d="M84 20h34M96 28h30" stroke="${HOT}" stroke-width="3.5" stroke-linecap="round"/>`),
  oviraptor: pic(`<path d="M8 70c10 26 114 26 124 0-20-10-104-10-124 0z" fill="#b08a56" ${LINE}/>${[[24, 30, -20], [54, 24, 0], [88, 32, 16]].map(([x, y, r]) => at(x!, y!, egg('#5fa39b'), 1, r)).join('')}<path d="M10 74c30 12 90 12 120 0M20 84c26 8 74 8 100 0" fill="none" stroke="#7a5a30" stroke-width="2.5"/>`),
  therizinosaurus: pic(`${at(4, 4, claw, 0.9)}${query(104, 36)}${at(40, 46, `<path d="M8 40c-4-24 14-38 34-38s38 14 36 38z" fill="#6f8f5a" ${LINE}/><path d="M28 8l-6 30M54 7l8 31M8 26h70" fill="none" stroke="#3f5a33" stroke-width="2"/><path d="M78 34c10-10 20-6 18 2-2 6-10 8-18 5zM14 40l-4 10h12l2-10M58 40l2 10h12l-2-10" fill="#8fab78" ${LINE}/>`)}`),
  archaeopteryx: pic(slab(at(36, 78, `<path d="M0 0C10-30 40-56 74-60 74-36 46-6 8 2z" fill="#8a744a" opacity=".85"/><path d="M-8 8C14-16 40-40 72-58" fill="none" stroke="#5d4c2a" stroke-width="2.5" stroke-linecap="round"/><path d="M12-10l4-18M24-20l6-18M38-32l8-14M16-12l20 0M30-24l20-2M44-36l16-4" stroke="#5d4c2a" stroke-width="1.5"/>`))),
  microraptor: pic(`<path d="M6 22h48c-4 12 14 14 12 26-1 10-14 8-12 30H6z" fill="#4b5c78" ${LINE}/>${at(12, 64, `<path d="M0 0C8-18 20-28 36-32 34-16 20-2 4 4z" fill="#8fa3c4"/>`)}<path d="M70 22h62v56H70c-2-22 11-20 12-30 2-12-16-14-12-26z" fill="#a8743c" ${LINE}/>${at(92, 32, `<path d="M0 8c10-12 24-10 32 0-6 2-10 4-12 10l4 14M16 20l-6 12" fill="none" stroke="#f2dcae" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`)}`),
  argentinosaurus: pic(`<path d="M6 4h128v90H6z" fill="#efe3c6"/><path d="M6 4h128" stroke="${INK}" stroke-width="4"/>${floor(94)}${person(24, 94, 43)}${at(84, 94, bone(89), 1, -90)}`),
  apatosaurus: pic(`${side('apatosaurus', 2, 78, 136)}<circle cx="14" cy="44" r="13" fill="none" stroke="${HOT}" stroke-width="4"/>${query(40, 34, 30)}`),
  iguanodon: pic(`${side('iguanodon', 2, 92, 136)}<path d="M44 66h44M50 66v10M82 66v10" stroke="#f2dcae" stroke-width="4" stroke-linecap="round"/>${[46, 58, 70, 80].map((x) => `<circle cx="${x + 2}" cy="52" r="3.6" fill="#fff"/><path d="M${x - 2} 64c0-9 8-9 8 0z" fill="#fff"/>`).join('')}`),
  parasaurolophus: pic(`${at(0, 8, `<path d="M100 88C92 66 84 58 66 58L40 62c-14 2-26 0-32-6 2-10 16-16 30-22C50 26 60 22 72 20 92 14 112 8 128 2c8-1 8 6 2 10C112 24 98 32 92 40c8 14 20 30 34 48z" fill="${SKIN}" ${LINE}/><path d="M72 20C92 14 112 8 128 2c8-1 8 6 2 10C112 24 98 32 90 38z" fill="${HOT}"/><circle cx="62" cy="36" r="4" fill="${INK}"/>`)}`),
  maiasaura: pic(`${space}${at(74, 26, `<path d="M0 34C0 14 10 2 18-4c8 6 18 18 18 38z" fill="#f2efe6" ${LINE}/><circle cx="18" cy="16" r="5.5" fill="#5d93b8" ${LINE}/><path d="M0 24l-10 16 10-2zM36 24l10 16-10-2z" fill="${HOT}" ${LINE}/><path d="M10 36h16l-8 22z" fill="#f0a63a"/>`)}${at(14, 52, bone(48), 0.9, -24)}`),
  pachycephalosaurus: pic(`${at(20, 10, `<path d="M2 4c8-4 22-4 30 0 2 8 0 16-4 22l-4-3-3 8-4-5-4 5-3-8-4 3C2 20 0 12 2 4z" fill="${BONE}" ${LINE}/>`)}${at(88, 6, tooth, 0.8)}${at(14, 92, `<path d="M0 0C6-24 24-34 46-32 44-12 26 2 0 0z" fill="${LEAF}" ${LINE}/><path d="M0 0C14-10 26-20 42-30" fill="none" stroke="#3f5a33" stroke-width="2"/>`)}${at(78, 62, `<path d="M4 8C12-6 40-6 46 8c4 12-8 22-22 22S-2 20 4 8z" fill="#b5423a" ${LINE}/><ellipse cx="32" cy="12" rx="8" ry="6" fill="${BONE}" ${LINE}/>`)}`),
  protoceratops: pic(`${floor(88)}${side('protoceratops', 2, 88, 68)}${at(74, 34, sheep, 0.92)}`),
  plateosaurus: pic(`${side('plateosaurus', 4, 92, 130)}${side('plateosaurus', 4, 36, 65)}`),
  mosasaurus: pic(`<path d="M4 46C20 10 70 2 134 18c4 4 4 10 0 12-44 2-72 8-90 24z" fill="#7f97a3" ${LINE}/><path d="M44 54c18-16 46-22 90-24l-2 4c-38 4-62 12-78 24z" fill="#e2a29a" ${LINE}/><path d="M44 62c26 10 54 20 82 22 4-2 4-6 0-8-30-6-52-12-74-20z" fill="#7f97a3" ${LINE}/>${[[72, 42], [84, 38], [96, 35], [108, 33], [120, 32]].map(([x, y]) => `<path d="M${x} ${y}l4 12 4-13z" fill="#fff" ${LINE}/>`).join('')}${[[66, 51], [76, 47], [86, 44]].map(([x, y]) => `<path d="M${x} ${y}l2 9 5-10z" fill="${HOT}"/>`).join('')}<circle cx="34" cy="28" r="4" fill="${INK}"/>`),
  plesiosaurus: pic(`${neck(31, 2.6, 8, 132, 56, 40)}${neck(7, 2.6, 56, 84, 90, 0, '#e8b98f')}${person(92, 98, 24)}`),
  coelophysis: pic(`${space}${at(30, 30, `<path d="M4 30C20 8 52 4 84 20c6 4 6 8 0 10H74l6 14H56L40 32H10z" fill="#f2efe6" ${LINE}/><path d="M8 30l-8-16h12l12 10z" fill="#5d93b8" ${LINE}/><path d="M74 20l8 4" ${LINE}/><path d="M2 30l-22 4 22 4z" fill="#f0a63a"/>`)}${at(44, 72, `<path d="M0 10C8 2 24-2 40 2c6 2 8 8 4 14l-8-2-34 2c-3-1-4-4-2-6z" fill="${BONE}" ${LINE}/><circle cx="33" cy="7" r="3.5" fill="${INK}"/><circle cx="20" cy="7" r="3" fill="${INK}"/>`)}`),
  herrerasaurus: pic(`${floor(90)}${person(8, 90, 76, '#2d6ca8')}${at(36, 36, goat, 0.96)}${at(108, 78, bone(26), 0.9)}`),
  eoraptor: pic(`${floor(88)}${side('herrerasaurus', 2, 88, 110)}${side('eoraptor', 114, 88, 24)}`),
  ceratosaurus: pic(`<g transform="translate(14 14) scale(.86)"><path d="M6 84c-2-20 6-34 22-38C30 30 30 16 38 6c5-4 9 0 8 6l-4 26 20-28c4-5 10-2 8 4L58 42l28-18c6-3 10 3 5 7L66 52c10-2 18-4 24-3 6 2 4 8-1 9-10 2-20 4-26 10-8 12-20 20-36 24z" fill="${SKIN}" ${LINE}/>${[[40, 8, -14], [66, 10, 28], [88, 24, 54]].map(([x, y, r]) => at(x!, y!, `<path d="M-5 2C-4-8 2-16 10-20 8-10 8-2 5 4z" fill="#4a4438"/>`, 1, r)).join('')}</g>`),
  kentrosaurus: pic(`${side('kentrosaurus', 22, 84, 100)}${arrow('M14 40C26 8 104 2 128 30', 'M116 28l13 4 1-13')}`),
  ichthyosaurus: pic(`${floor(92)}${person(12, 92, 62)}${at(46, 54, `<path d="M2 30C20 22 40 16 56 6 66 0 80 2 86 14c4 10 0 20-4 24H8c-6 0-10-4-6-8z" fill="${BONE}" ${LINE}/><path d="M8 32h54" ${LINE} stroke-dasharray="2 5"/><circle cx="66" cy="16" r="8" fill="${INK}"/>`)}`),
  baryonyx: pic(`${at(8, 12, `<path d="M4 2C44-10 96 2 120 42 84 22 44 20 8 32-2 26-4 10 4 2z" fill="#6d6253" ${LINE}/>`)}${rulers(1, 8, 88, 112)}`),
  styracosaurus: pic(`${at(8, 8, `<path d="M2 20C10 8 20 4 30 10c34 10 66 18 94 20-30 8-66 14-94 18C14 50-2 40 2 20z" fill="${BONE}" ${LINE}/>`)}${rulers(2, 8, 90, 62)}`),
  edmontosaurus: pic(`${side('edmontosaurus', 2, 76, 136)}${at(110, 34, bite, 1.3)}`),
  quetzalcoatlus: pic(`${floor(96)}${at(38, 96, `<path d="M34-58C30-40 20-30 8-24L2 0M34-58c6 6 8 14 6 26L36 0M16-30L10 0M34-36L26 0" fill="none" stroke="#6b5f4d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M36-60C22-52 8-42 6-26l20 0c8-6 14-18 14-30z" fill="#6b5f4d"/><path d="M34-56L26-84" stroke="#6b5f4d" stroke-width="5" stroke-linecap="round"/><path d="M30-88c-4-4-10-4-12 0L-16-76l34-4c6 0 12-2 12-8z" fill="#6b5f4d"/><path d="M20-90l8-5 2 7z" fill="${HOT}"/>`)}${person(8, 96, 24)}${at(88, 96, `<path d="M10-44L8 0M16-42V0M34-42V0M40-44L42 0" stroke="#c89a4c" stroke-width="4" stroke-linecap="round"/><path d="M6-54c0-4 4-6 8-6L10-84l-10 3c-3-1-3-5 0-6l10-6c5-1 7 1 8 5l8 26 14 4c6 2 6 12 2 18H10c-4-2-4-8-4-14z" fill="#e5bd6c" ${LINE}/><path d="M14-56l6 4-4 5M28-54l6 5-6 4M16-74l3 6" fill="none" stroke="#9a6a2c" stroke-width="3.5" stroke-linecap="round"/><path d="M12-93v-5" stroke="#9a6a2c" stroke-width="3" stroke-linecap="round"/>`)}`),
  shonisaurus: pic(`${at(4, 8, `<path d="M2 32C30 28 60 24 86 12c16-8 36-6 44 8 4 12 0 20-4 22H10c-8 0-12-8-8-10z" fill="${BONE}" ${LINE}/><path d="M10 37h80" ${LINE} stroke-dasharray="2 5"/><circle cx="104" cy="22" r="10" fill="${INK}"/>`)}${bedOf(4, 94, 91)}`),
  cryolophosaurus: pic(`<circle cx="70" cy="50" r="46" fill="#9cc9d8" ${LINE}/><path d="M28 70c12-8 26-4 40-8 16-4 34 0 44 8-10 18-26 26-42 26S38 88 28 70z" fill="#fff"/><path d="M52 10c10-4 24 0 26 8s-8 10-10 18-16 6-18-4-6-18 2-22z" fill="#8fae74"/><path d="M70 96V76" stroke="${INK}" stroke-width="2.5"/><path d="M70 76l12 4-12 5z" fill="#2d6ca8"/><circle cx="84" cy="74" r="5" fill="${HOT}" stroke="#fff" stroke-width="2"/>`),
  anurognathus: pic(`<path d="M18 34C34 12 106 12 122 34c6 12-6 30-52 30S12 46 18 34z" fill="#b08a62" ${LINE}/><path d="M26 46c20 14 68 14 88 0" fill="none" ${LINE}/><circle cx="34" cy="32" r="10" fill="#fff" ${LINE}/><circle cx="106" cy="32" r="10" fill="#fff" ${LINE}/><circle cx="33" cy="32" r="5" fill="${INK}"/><circle cx="107" cy="32" r="5" fill="${INK}"/>${arrow('M22 84h96', 'M30 76l-9 8 9 8M110 76l9 8-9 8')}`),
  liopleurodon: pic(`${at(50, 4, tooth, 1.5)}${query(112, 64, 44)}`),
  amargasaurus: pic(`${at(8, 16, `<path d="M2 10C40 0 90 6 124 16 90 26 40 32 4 30-4 24-4 14 2 10z" fill="${BONE}" ${LINE}/>`)}${rulers(2, 8, 84, 62)}`),
  ouranosaurus: pic(`${[34, 48, 60, 68, 70, 68, 60, 50, 38].map((h, i) => `<rect x="${12 + i * 13}" y="${80 - h}" width="8" height="${h}" rx="3" fill="${BONE}" ${LINE}/>`).join('')}${many(9, (i) => `<rect x="${10 + i * 13}" y="78" width="12" height="13" rx="4" fill="${BONE}" ${LINE}/>`)}`),
  deinocheirus: pic(`${side('deinocheirus', 2, 86, 136)}${many(20, (i) => `<ellipse cx="${50 + (i % 5) * 4.600 + (Math.floor(i / 5) % 2) * 2}" cy="${44 + Math.floor(i / 5) * 4.400}" rx="2.300" ry="1.900" fill="${['#f2dcae', '#d9c7a0', '#fff'][i % 3]}"/>`)}`),
  psittacosaurus: pic(`<path d="M2 54c40-2 90 6 134 28-46 8-96 6-134-2z" fill="#a88a5c" ${LINE}/>${many(16, (i) => `<path d="M${10 + i * 5} ${55 + i * 0.7}C${14 + i * 5} 34 ${24 + i * 5} 18 ${40 + i * 5} ${10 + i * 1.2}" fill="none" stroke="#6b4f2a" stroke-width="2.2" stroke-linecap="round"/>`)}`),
  borealopelta: pic(`${floor(92)}<path d="M26 92c4-26 2-40-4-58M30 60L14 46M32 50l16-14M96 92c0-30 4-46 2-66M98 54l18-14M98 64L84 52" fill="none" stroke="#332c25" stroke-width="6" stroke-linecap="round"/>${at(44, 92, `<path d="M14 0C12-14 4-20-4-22M14 0c0-16 2-22 4-30M14 0c4-12 12-18 20-20" fill="none" stroke="${LEAF}" stroke-width="4" stroke-linecap="round"/>`)}${at(66, 92, `<path d="M6 0C4-8 0-12-4-14M6 0c2-10 6-14 12-16" fill="none" stroke="${LEAF}" stroke-width="4" stroke-linecap="round"/>`)}`),
  corythosaurus: pic(`${at(36, 6, `<path d="M6 40C2 8 62-2 74 26c-2-22-26-30-44-24C14 4 0 18-4 42z" fill="${HOT}" ${LINE}/><path d="M10 84C6 62 4 40 14 28c12-14 42-12 50 6 4 14 2 34 6 50H52L48 62l-8-2-4 24z" fill="#c99a3c" ${LINE}/><path d="M34 46h-20M36 60V44" fill="none" ${LINE}/><path d="M16 46c4-6 14-6 18 0-4 5-14 5-18 0z" fill="${INK}"/>`)}`),
  tanystropheus: pic(`${many(13, (i) => `<rect x="${6 + i * 9.9}" y="${30 - i * 0.9}" width="9" height="7" rx="2.500" fill="${BONE}" stroke="${INK}" stroke-width="1.5"/>`)}${neck(7, 3.5, 46, 88, 78, 0, '#e8b98f')}${person(98, 94, 34)}`),
  cartorhynchus: pic(`<path d="M8 44h124c0 26-20 44-46 44H54C28 88 8 70 8 44z" fill="#fff" ${LINE}/><ellipse cx="70" cy="44" rx="62" ry="13" fill="#cfe3ee" ${LINE}/>${side('cartorhynchus', 30, 58, 76)}<path d="M70 32V14c0-8 18-8 18 2v4" fill="none" stroke="#8b979c" stroke-width="6" stroke-linecap="round"/>`),
  heterodontosaurus: pic(`<path d="M8 84c0-22 8-34 22-38l4-34c1-6 8-6 9 0l1 28 10-34c2-6 9-4 8 2l-6 38 18-28c4-5 10-1 7 5L64 56l16-4c5 0 6 6 1 8l-16 5 9 2c4 2 3 7-2 7l-16-1c-8 10-22 16-34 18z" fill="${SKIN}" ${LINE}/>${[[80, 56], [76, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${HOT}" stroke-width="3.5"/>`).join('')}`),
  scelidosaurus: pic(`${at(22, 4, `<path d="M0 30C10 18 40 10 66 4 84 0 96 8 96 22c0 14-8 20-20 22H12C2 44-4 36 0 30z" fill="${SKIN}" ${LINE}/><path d="M4 38h46" fill="none" ${LINE}/><circle cx="64" cy="18" r="4" fill="${INK}"/><path d="M84 4l14-4-8 10" fill="${BONE}" ${LINE}/>`)}${thing('en banan', 22, 96, 98)}`),
  shunosaurus: pic(`${at(24, 8, `<path d="M6 2c10-6 22-2 24 8 2 24-4 46-8 76H6C2 56-4 20 6 2z" fill="${BONE}" ${LINE}/>`)}${at(84, 8, `<path d="M2 86V14C2-4 26-4 26 14v72z" fill="#e8b98f" ${LINE}/><path d="M7 14c0-10 14-10 14 0v8H7z" fill="#f8dfca" ${LINE}/><path d="M6 48h16M6 54h16" ${LINE}/>`)}`),
  miragaia: pic(`${neck(17, 3.6, 10, 126, 46, 22)}${neck(7, 6.500, 20, 98, 86, 0, '#e5bd6c')}`),
  monolophosaurus: pic(`${at(8, 6, `<path d="M0 34C6 26 16 24 22 10 44 2 76 2 96 12c10 8 10 26 4 36H12C0 48-4 42 0 34z" fill="${SKIN}" ${LINE}/><path d="M22 10C44 2 70 2 88 8L84 16C62 12 40 14 20 22z" fill="${HOT}"/><path d="M6 40h56" fill="none" ${LINE}/><circle cx="78" cy="26" r="4" fill="${INK}"/>`)}${at(8, 60, `<path d="M28 6h46c10 0 12 6 24 8 6 2 6 10 0 11l-24 1H30z" fill="#5d93b8" ${LINE}/><path d="M52 10l16-6M52 22l14 8" stroke="#e8b98f" stroke-width="7" stroke-linecap="round"/><circle cx="14" cy="16" r="14" fill="#e8b98f" ${LINE}/><path d="M12 10v.1M12 22v.1" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`)}`),
  'yi-qi': pic(['Y', 'i', 'q', 'i'].map((c, i) => `<rect x="${6 + i * 33 + (i > 1 ? 2 : 0)}" y="30" width="28" height="40" rx="5" fill="#fffaf0" ${LINE}/><text x="${20 + i * 33 + (i > 1 ? 2 : 0)}" y="60" font-size="28" font-weight="700" fill="${INK}" text-anchor="middle">${c}</text>`).join('')),
  epidexipteryx: pic(`${[[-34, '#8a744a'], [-12, '#5d4c2a'], [10, '#5d4c2a'], [32, '#8a744a']].map(([r, c]) => at(70, 92, `<path d="M0 0C-9-24-9-56 0-82 9-56 9-24 0 0z" fill="${c}" ${LINE}/><path d="M0 4v-78" stroke="#f2dcae" stroke-width="2"/>`, 1, Number(r))).join('')}`),
  kunpengopterus: pic(`${at(14, 24, `<path d="M20 2c12 2 20 18 20 32 0 12-10 18-22 18-10 0-18-8-16-18 1-6 8-6 8-12C10 14 12 2 20 2z" fill="#efe3c6" ${LINE}/><path d="M8 26c6 0 8 4 6 10" fill="none" ${LINE}/>`)}${at(50, 46, `<path d="M26 0L4 2" stroke="${HOT}" stroke-width="4" stroke-linecap="round"/><path d="M12-6L3 2l10 6" fill="none" stroke="${HOT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`)}${at(92, 26, egg('#fff'), 1.1)}<path d="M102 46l8 8-6 8 8 8" fill="none" ${LINE}/>`),
  pachyrhinosaurus: pic(`<path d="M8 52h124v10H8z" fill="#a8743c" ${LINE}/><path d="M18 62v32M122 62v32" stroke="#a8743c" stroke-width="7" stroke-linecap="round"/>${[[14, 34, 44, -6], [52, 36, 50, 8], [92, 32, 36, -14], [26, 20, 46, 14], [66, 18, 44, -10], [46, 8, 40, 4]].map(([x, y, w, r]) => at(x!, y!, bone(w!), 0.85, r)).join('')}`),
  archelon: pic(`<path d="M58 20C40 6 20 6 4 22c16 0 34 6 50 16zM82 20c18-14 38-14 54 2-16 0-34 6-50 16zM58 44l-14 10 18-2zM82 44l14 10-18-2z" fill="#8fab78" ${LINE}/><path d="M62 12c0-12 16-12 16 0z" fill="#8fab78" ${LINE}/><ellipse cx="70" cy="31" rx="21" ry="23" fill="#6f8f5a" ${LINE}/><path d="M70 9v44M52 22h36M50 36h40" fill="none" stroke="#3f5a33" stroke-width="2"/>${[5, 71].map((x) => at(x, 60, `<path d="M12 14L18 2h28l6 12" fill="#d7eaf0" ${LINE}/><path d="M2 20c0-4 4-6 8-6h44c4 0 8 2 8 6v10H2z" fill="${HOT}" ${LINE}/><path d="M5 30h10v7H5zM49 30h10v7H49z" fill="${INK}"/><circle cx="11" cy="21" r="3.5" fill="#fff3c4"/><circle cx="53" cy="21" r="3.5" fill="#fff3c4"/>`)).join('')}`),
  einiosaurus: pic(`${floor(90)}${side('einiosaurus', 2, 90, 84)}${side('einiosaurus', 88, 90, 50).replace('<image', '<image style="clip-path:polygon(7.5% 42%,15% 44%,13% 16%,19% 18%,23% 31%,100% 25%,100% 100%,7.5% 100%)"')}`), // the young one without the big horn and the spikes
  kosmoceratops: pic(`<rect width="140" height="100" rx="8" fill="#9cc9d8"/><path d="M14 70c-8-14 6-22 16-30C40 22 70 14 96 22c20 4 34 16 30 32 0 18-18 28-40 32-28 6-62 4-72-16z" fill="#a9c186" stroke="#e5d6a8" stroke-width="4"/>${side('kosmoceratops', 36, 76, 68)}<path d="M6 12c4-4 8-4 12 0s8 4 12 0M108 92c4-4 8-4 12 0s8 4 12 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
  pterodaustro: pic(`${at(34, 2, `<path d="M36 2c20 0 36 30 36 54S56 94 36 94 0 80 0 56 16 2 36 2z" fill="#f8efd9" ${LINE}/><path d="M50 74C30 86 12 72 16 52c4-16 22-20 30-8 6 10-4 20-12 14" fill="none" stroke="#a88a5c" stroke-width="9" stroke-linecap="round"/><path d="M46 44C48 32 42 24 30 20" fill="none" stroke="#a88a5c" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="42" r="2.500" fill="${INK}"/><path d="M26 74c8 2 16-2 20-10" fill="none" stroke="#6b4f2a" stroke-width="3" stroke-linecap="round"/>`)}`),
  nyctosaurus: pic(`<rect width="140" height="100" rx="8" fill="#24304a"/>${stars}<path d="M34 14a22 22 0 1 0 20 32 18 18 0 0 1-20-32z" fill="#f6e3a8"/><circle cx="92" cy="52" r="30" fill="#4d5f86"/>${side('nyctosaurus', 62, 74, 60)}${query(126, 36, 32)}`),
  caudipteryx: pic(`${floor(92)}${at(16, 18, `<path d="M14 54v18M32 54v18" stroke="#8b979c" stroke-width="5" stroke-linecap="round"/><rect x="6" y="24" width="36" height="32" rx="6" fill="#b9c4c8" ${LINE}/><rect x="28" y="0" width="26" height="18" rx="5" fill="#b9c4c8" ${LINE}/><path d="M36 18v8" stroke="#8b979c" stroke-width="5"/><circle cx="44" cy="8" r="3.500" fill="${HOT}"/><path d="M54 9l10 3-10 3z" fill="#c99a3c" ${LINE}/><path d="M38 34l24 10-4 2 3 5-6-1-1 6-8-5z" fill="#4b5c78" ${LINE}/><path d="M6 34L-10 20l2 12-8 2 10 8z" fill="#4b5c78" ${LINE}/>`)}${at(94, 52, `<path d="M4 26C10 16 26 14 38 18c4 2 4 6 0 7-10 4-24 5-34 1z" fill="${LEAF}" ${LINE}/><path d="M14 24L6 6l-6 30M28 26l4 10M20 27l-2 9" fill="none" ${LINE}/><path d="M36 18l8-10" ${LINE}/><circle cx="36" cy="20" r="1.800" fill="${INK}"/>`)}${arrow('M104 46c6-14 14-20 26-22', 'M122 17l9 6-7 8')}`),
  mononykus: pic(`${at(20, 10, `<path d="M4 30C-2 14 8 0 20 2c10 4 14 20 14 34 0 20-4 32-10 46C20 62 16 48 4 30z" fill="#6d6253" ${LINE}/>`)}${at(84, 10, `<path d="M2 84V14C2-4 26-4 26 14v70z" fill="#e8b98f" ${LINE}/><path d="M7 14c0-10 14-10 14 0v8H7z" fill="#f8dfca" ${LINE}/><path d="M6 46h16M6 52h16" ${LINE}/>`)}`),
  hesperornis: pic(`<rect width="140" height="100" rx="8" fill="#bcd9de"/>${side('hesperornis', 4, 54, 112)}${at(84, 46, `<path d="M0 0l8 20" stroke="#c99a3c" stroke-width="5" stroke-linecap="round"/><path d="M8 18l-10 20 12-3 8 8 2-12 12-1z" fill="#e5a93c" ${LINE}/>`)}${arrow('M70 82c-14 6-28 4-36-4', 'M44 74l-11 3 2 11')}`),
  jakapil: pic(many(42, (i) => at(5 + (i % 7) * 19, 6 + Math.floor(i / 7) * 15.5, `<path d="M8 0c5 1 8 5 8 7 0 3-4 5-8 5S0 10 0 7c0-2 3-6 8-7z" fill="${['#b98a5a', '#a87848', '#c79c6c'][i % 3]}" stroke="${INK}" stroke-width="1.400"/><path d="M8 1v9" stroke="${INK}" stroke-width="1"/>`))),
};

/** Part of an animal's shape, from `a` to `b` of its length, w wide with its top left corner at x, y. `deep`: only that share of its height, for a head. */
const part = (id: string, a: number, b: number, x: number, y: number, w: number, deep = 1, faint = false): string => {
  const [full, h] = [w / (b - a), (w / (b - a)) * SIDES[id]!.h];
  return `<svg x="${x}" y="${y}" width="${w}" height="${h * deep}"${faint ? ' opacity=".22"' : ''}><image href="${sideSrc(id)}" x="${-a * full}" width="${full}" height="${h}"/></svg>`;
};
const grid = (id: string, n: number, cols: number): string => {
  const w = 136 / cols;
  return many(n, (i) => side(id, 2 + (i % cols) * w, (Math.floor(i / cols) + 1) * (96 / Math.ceil(n / cols)), w * 0.9));
};
/** Something it ate or met, out of the meals. */
const food = (name: Parameters<typeof drawMeal>[0]['pics'][number], x: number, y: number, w: number): string => drawMeal({ pics: [name] }).replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${(w * 50) / 60}" `);
/** A piece of the world map around a place, `wide` % of the world across, with a dot on each find. */
const mapOf = (wide: number, lat: number, lon: number, ...dots: readonly (readonly [number, number])[]): string => {
  const [w, h] = [14000 / wide, (14000 / wide) * (174 / 295)];
  const c = onMap(lat, lon);
  const [x, y] = [70 - (c.x / 100) * w, Math.max(100 - h, 50 - (c.y / 100) * h)];
  return `<rect width="140" height="100" fill="#bcd9dc"/><image href="img/world.svg" x="${x}" y="${y}" width="${w}" height="${h}"/>${dots.map(([a, o]) => { const p = onMap(a, o); return `<circle cx="${x + (p.x / 100) * w}" cy="${Math.min(91, y + (p.y / 100) * h)}" r="6" fill="${HOT}" stroke="#fff" stroke-width="2.500"/>`; }).join('')}`;
};
const feather = (fill: string, h = 60): string => `<path d="M0 0C-8-${h * 0.3}-8-${h * 0.7} 0-${h} 8-${h * 0.7} 8-${h * 0.3} 0 0z" fill="${fill}" ${LINE}/><path d="M0 6V-${h * 0.9}" stroke="#f2dcae" stroke-width="1.800"/>`;
const ring = (x: number, y: number, r: number): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${HOT}" stroke-width="4"/>`;
const skeletons = (...art: string[]): string => slab(art.join(''));

/**
 * A second picture, for fact two (1) or three (2), where one can be put together from what is here already and shows just that.
 * The word has to be in the Swedish fact (text.test.ts): a fact that is rewritten or moved must not keep the wrong picture.
 */
export const MORE_PICS: Record<string, readonly [fact: 1 | 2, word: string, art: string]> = {
  'tyrannosaurus-rex': [1, 'Stegosaurus', pic(`${side('stegosaurus', 0, 56, 40)}${side('tyrannosaurus-rex', 56, 56, 48)}${person(122, 56, 40)}<path d="M20 66v12M79 66v12M126 66v12" stroke="${INK}" stroke-width="3"/><path d="M20 72h59" stroke="#c9b98f" stroke-width="5"/><path d="M79 72h47" stroke="${HOT}" stroke-width="5"/>`)],
  triceratops: [1, 'två meter', pic(`${side('triceratops', 2, 74, 136)}<path d="M3 84V78h34v6" fill="none" stroke="${HOT}" stroke-width="3.500" stroke-linecap="round"/>${bedOf(5, 98, 30)}`)],
  stegosaurus: [2, 'halv meter', pic(`<path d="M70 2c16 14 30 30 26 44-4 10-16 14-20 18H64c-4-4-16-8-20-18C40 32 54 16 70 2z" fill="#c7541a" ${LINE}/>${thing('en kudde', 40, 94, 60)}`)],
  brachiosaurus: [2, 'tugga', pic(`${side('brachiosaurus', 24, 96, 114)}${food('leaves', -2, 30, 32)}${arrow('M24 30C40 34 44 48 62 62', 'M50 62l13 1-2-12')}`)],
  velociraptor: [1, 'öken', pic(`<image href="img/bg-desert.webp" width="140" height="100" preserveAspectRatio="xMidYMid slice"/>${side('velociraptor', 20, 92, 100)}`)],
  diplodocus: [1, '80 ben', pic(many(80, (i) => { const r = 4.5 - i * 0.045; const row = Math.floor(i / 20); const c = row % 2 ? 19 - (i % 20) : i % 20; return `<rect x="${8 + c * 6.4 - r / 2}" y="${18 + row * 21 - r}" width="${r * 1.2}" height="${r * 2}" rx="1.500" fill="${BONE}" stroke="${INK}" stroke-width="1.200"/>`; }))],
  ankylosaurus: [2, 'ett barn', pic(`<path d="M16 62h108M70 62v28M50 92h40" stroke="#8a5a2c" stroke-width="5" stroke-linecap="round"/>${person(22, 60, 54)}<path d="M84 44c-2-16 12-24 24-20 14-6 26 6 24 18 2 12-10 20-22 16-12 4-24-2-26-14z" fill="#a87848" ${LINE}/>`)],
  pteranodon: [2, 'USA', pic(mapOf(38, 40, -98, [38.9, -100.5]))],
  spinosaurus: [2, 'Svansen', pic(`${side('spinosaurus', 2, 82, 136)}${arrow('M116 92V76', 'M109 82l7-8 7 8')}`)],
  allosaurus: [1, 'över 40', pic(grid('allosaurus', 42, 6))],
  giganotosaurus: [2, '70 procent', pic(many(10, (i) => at(8 + (i % 5) * 26, i < 5 ? 48 : 96, bone(38, i < 7 ? HOT : BONE), 1, -90)))],
  carnotaurus: [1, 'underbenen', pic(`${side('carnotaurus', 2, 88, 136)}<rect x="30" y="64" width="66" height="28" rx="8" fill="#f6eedc"/>${query(70, 90, 30)}`)],
  dilophosaurus: [1, 'åtta ben', pic(many(8, (i) => `${at(6 + (i % 2) * 68, 6 + Math.floor(i / 2) * 24, bone(60))}${at(30 + (i % 2) * 68, 8 + Math.floor(i / 2) * 24, bite, 0.8)}`))],
  deinonychus: [2, 'balans', pic(`${side('deinonychus', 2, 78, 136)}<path d="M70 74l16 22H54z" fill="#c9b98f"/><path d="M76 34l62 6" stroke="${HOT}" stroke-width="4" stroke-linecap="round"/>`)],
  compsognathus: [2, 'Archaeopteryx', pic(`${side('compsognathus', 2, 46, 88)}${side('archaeopteryx', 2, 96, 88)}${query(116, 64, 44)}`)],
  gallimimus: [1, 'rygg', pic(`${floor(90)}<g transform="translate(0 92) scale(1 -1)">${side('gallimimus', 4, 66, 132)}</g>`)],
  oviraptor: [2, 'två ägg', pic(`${at(6, 30, egg('#5fa39b'))}${at(42, 30, egg('#5fa39b'))}<path d="M88 14v76" stroke="#c9b98f" stroke-width="3"/>${at(101, 42, egg('#fff'), 0.8)}`)],
  therizinosaurus: [2, 'huvud', pic(`${side('therizinosaurus', 4, 92, 134)}<circle cx="17" cy="27" r="15" fill="#f6eedc" stroke="${HOT}" stroke-width="4"/>${query(17, 36, 26)}`)],
  archaeopteryx: [2, 'ängel', pic(`${skeletons(side('archaeopteryx', 24, 84, 92))}<ellipse cx="36" cy="34" rx="15" ry="5" fill="none" stroke="#e3a43c" stroke-width="4"/>`)],
  microraptor: [2, 'vingfjädrar', pic(`${many(7, (i) => (i === 3 ? '' : at(16 + i * 18, 66, feather('#4b5c78'))))}${at(54, 92, feather('#8fa3c4', 54), 1, 70)}`)],
  argentinosaurus: [1, 'joggar', pic(`${floor(92)}${side('argentinosaurus', 30, 92, 108)}${person(4, 92, 20, '#2d6ca8')}<path d="M18 74h10M20 82h10" stroke="${HOT}" stroke-width="3" stroke-linecap="round"/>`)],
  iguanodon: [2, 'Över 30', pic(grid('iguanodon', 35, 7))],
  parasaurolophus: [2, 'hundratals', pic(many(112, (i) => `<path d="M${6 + (i % 14) * 9.4 + (Math.floor(i / 14) % 2) * 3} ${6 + Math.floor(i / 14) * 11.500}l3.500 5-3.500 6-3.500-6z" fill="#fff" stroke="${INK}" stroke-width="1.200"/>`))],
  maiasaura: [2, 'flock', pic(many(30, (i) => side('maiasaura', -12 + (i % 6) * 26 + (Math.floor(i / 6) % 2) * 10, 24 + Math.floor(i / 6) * 18, 24)))],
  protoceratops: [2, 'fotspår', pic(`${skeletons(side('protoceratops', 20, 62, 100))}<path d="M58 88c0-8 4-12 10-12s10 4 10 12zM58 76l-4-8M65 73l-2-9M72 73l2-9M79 76l5-7" fill="#a78f5f" stroke="#a78f5f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`)],
  plateosaurus: [1, 'Nordsjön', pic(mapOf(18, 57, 6, [61, 2]))],
  plesiosaurus: [2, 'ungar', pic(`<rect width="140" height="100" fill="#bcd9de"/>${side('plesiosaurus', 2, 54, 132)}${side('plesiosaurus', 52, 86, 44)}`)],
  coelophysis: [1, 'hundratals', pic(many(40, (i) => at(((i * 53) % 100) + 2, 22 + ((i * 29) % 66), side('coelophysis', 0, 10, 44), 1, ((i * 47) % 50) - 25)))],
  herrerasaurus: [2, 'bitmärken', pic(`${part('herrerasaurus', 0, 0.2, 14, 24, 112, 0.42)}${at(40, 32, bite, 1.3)}${at(64, 40, bite, 1.3)}`)],
  eoraptor: [1, 'sticka upp', pic(`${at(58, 84, bone(56), 1, -60)}<path d="M0 64c30-8 50 4 80 0s40-6 60-2v38H0z" fill="#c9a877"/>`)],
  ceratosaurus: [2, 'benknölar', pic(`${side('ceratosaurus', 2, 84, 136)}${[[38, 47], [46, 45], [54, 43], [62, 42], [70, 42], [78, 43], [86, 45], [94, 47], [102, 49], [110, 51], [118, 53]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${HOT}"/>`).join('')}`)],
  kentrosaurus: [1, '50 djur', pic(grid('kentrosaurus', 50, 7))],
  baryonyx: [2, 'Spetsen', pic(at(8, 24, `<path d="M4 2C34-5 66 0 92 16L80 30C56 21 32 23 8 32-2 26-4 10 4 2z" fill="#6d6253" ${LINE}/><path d="M92 16c12 7 22 16 28 26-12-6-26-10-40-12" fill="none" stroke="${HOT}" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round"/>`))],
  edmontosaurus: [1, 'Alaska', pic(mapOf(46, 54, -120, [40, -105], [69, -150]))],
  quetzalcoatlus: [2, 'Texas', pic(mapOf(34, 34, -98, [29.3, -103.2]))],
  shonisaurus: [1, 'ungar', pic(`<rect width="140" height="100" fill="#bcd9de"/>${side('shonisaurus', 4, 46, 130)}${many(3, (i) => side('shonisaurus', 22 + i * 32, 68 + (i % 2) * 18, 26))}`)],
  cryolophosaurus: [1, 'Antarktis', pic(mapOf(60, -70, 120, [-84, 165]))],
  liopleurodon: [1, 'fjärdedel', pic(`${side('liopleurodon', 2, 66, 136)}${many(4, (i) => `<rect x="${2 + i * 34}" y="76" width="34" height="14" fill="${i ? BONE : HOT}" ${LINE}/>`)}`)],
  ouranosaurus: [2, 'Venedig', pic(mapOf(30, 30, 10, [13.5, 2.1], [45.4, 12.3]))],
  deinocheirus: [1, 'taket', pic(`<path d="M6 4h128v90H6z" fill="#efe3c6"/><path d="M6 4h128" stroke="${INK}" stroke-width="4"/>${floor(94)}${person(24, 94, 45)}${at(82, 94, bone(60), 1, -90)}${[-10, 0, 10].map((x) => at(92 + x, 34, tooth, 0.45, 180)).join('')}`)],
  psittacosaurus: [2, 'Ungarna', pic(`${floor(92)}${side('psittacosaurus', 2, 92, 16)}${side('psittacosaurus', 20, 92, 36)}${side('psittacosaurus', 54, 92, 84)}`)],
  tanystropheus: [1, 'avbiten', pic(`${part('tanystropheus', 0, 0.3, 0, 46, 42)}<g transform="translate(6 6)">${part('tanystropheus', 0.3, 1, 42, 46, 92)}</g>${at(38, 34, bite, 1.1)}`)],
  cartorhynchus: [1, 'enda skelett', pic(skeletons(side('cartorhynchus', 22, 66, 96)))],
  shunosaurus: [1, 'flera hela', pic(`${side('shunosaurus', 2, 30, 100)}${side('shunosaurus', 20, 62, 100)}${side('shunosaurus', 38, 94, 100)}`)],
  miragaia: [1, 'främre halvan', pic(`${part('miragaia', 0, 0.5, 2, 28, 68)}${part('miragaia', 0.5, 1, 70, 28, 68, 1, true)}`)],
  'yi-qi': [2, 'penslar', pic(`${at(40, 88, feather('#8a744a', 76))}<path d="M92 92l4-46h8l4 46z" fill="#e3a43c" ${LINE}/><path d="M93 36h14v10H93z" fill="#b9c4c8" ${LINE}/><path d="M93 36c-2-12 4-18 7-28 3 10 9 16 7 28z" fill="#6b4f2a" ${LINE}/>`)],
  archelon: [1, 'Wien', pic(mapOf(18, 48, 14, [48.2, 16.4]))],
  einiosaurus: [2, 'framåt', pic(`${part('einiosaurus', 0, 0.3, 34, -38, 106, 0.8)}${arrow('M58 24C40 16 22 20 14 36', 'M9 24l4 13 12-5')}`)],
  kosmoceratops: [1, '15 horn', pic(many(15, (i) => at(8 + (i % 5) * 27, 6 + Math.floor(i / 5) * 31, tooth, 0.42)))],
  pterodaustro: [2, 'små stenar', pic([[24, 30], [58, 22], [96, 32], [40, 58], [78, 60], [114, 64], [58, 86], [22, 82], [96, 88]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${11 + (i % 3) * 2}" ry="${8 + (i % 2) * 2}" fill="${['#a8a29a', '#c4b8a4', '#8d8a86'][i % 3]}" ${LINE}/>`).join(''))],
  nyctosaurus: [1, 'tre gånger', pic(`${at(6, 22, bone(42, '#e5bd6c'))}${many(3, (i) => at(6 + i * 43, 62, bone(42)))}`)],
  caudipteryx: [1, 'penna', pic(`${at(8, 34, feather('#5d4c2a', 124), 1, 90)}${thing('en blyertspenna', 8, 82, 124)}`)],
  mononykus: [1, 'skalbagge', pic(food('beetle', 22, 8, 96))],
  hesperornis: [1, 'Benen', pic(`<path d="M0 84h140v16H0z" fill="#d9c7a0"/>${side('hesperornis', 4, 76, 130)}${ring(116, 68, 20)}`)],
};
