import { FACES } from './faces.ts';

// How an animal may have sounded, as one small picture: its own head (or tail) out of its own picture, and in red where the sound comes out, goes in or is made.
// The frame is 140 x 100. Everything is placed from the mouth or the eye (faces.ts), sideways only: how high a picture is differs between animals.

const HOT = '#c2412d';
/** Red on a light edge, so it shows on a red animal as well. */
const lines = (d: string): string => [['#fffaf0', 8], [HOT, 4]].map(([c, w]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
/** Sound going out from a point, as three arcs to the left. Turned 180: to the right. */
const waves = (x: number, y: number, turn = 0): string => `<g transform="translate(${x} ${y}) rotate(${turn})">${lines('M-4-6a9 9 0 0 0 0 12M-11-11a17 17 0 0 0 0 22M-18-16a25 25 0 0 0 0 32')}</g>`;

/** What is held still in the frame, and where, how many units there are between the mouth and the eye, and what is drawn on top. */
interface Look { at: 'mouth' | 'eye' | 'tail'; x: number; y: number; face: number; art: string }
const KINDS = {
  /** A rumble, a call, a hiss: out of the mouth. */
  mouth: { at: 'mouth', x: 38, y: 58, face: 40, art: waves(32, 58) },
  /** What it heard: in from behind the eye, where the ear is. */
  ear: { at: 'eye', x: 48, y: 46, face: 34, art: waves(84, 46, 180) },
  /** A hollow crest on top of the head. */
  crest: { at: 'eye', x: 60, y: 64, face: 36, art: waves(64, 30, 80) },
  /** The voice box, where the neck begins. */
  throat: { at: 'eye', x: 48, y: 34, face: 34, art: `<circle cx="74" cy="62" r="7" fill="${HOT}" stroke="#fff" stroke-width="2"/>${waves(88, 68, 205)}` },
  nose: { at: 'mouth', x: 38, y: 62, face: 40, art: lines('M32 48c-8-5-12 3-22-2M31 57c-8-2-12 4-21 1') },
  beak: { at: 'mouth', x: 30, y: 62, face: 62, art: lines('M26 50l-5-10M17 54L8 46M15 63H4M17 72l-9 8M26 76l-4 10') },
  water: { at: 'mouth', x: 44, y: 58, face: 40, art: `${waves(38, 58)}<g fill="none" stroke="#fff" stroke-width="2.4"><circle cx="36" cy="28" r="5"/><circle cx="48" cy="16" r="3.5"/></g>` },
  /** A little one that calls, and the grown-up that hears it. */
  baby: { at: 'eye', x: 108, y: 30, face: 26, art: waves(50, 52, 130) },
  tail: { at: 'tail', x: 122, y: 50, face: 0, art: lines('M70 16c22-6 40-2 52 10M64 92c22 4 42 0 56-12') },
} as const satisfies Record<string, Look>;
type Kind = keyof typeof KINDS;

/** The tip of the tail in % of the picture, the painting and then the cute one, for those whose sound came from there. */
const TAILS: Record<string, readonly [number, number, number, number]> = {
  diplodocus: [100, 30, 100, 30],
  apatosaurus: [100, 33, 100, 37],
  kentrosaurus: [100, 11, 100, 15],
  shunosaurus: [100, 12, 100, 41],
  miragaia: [100, 38, 100, 39],
  epidexipteryx: [100, 26, 100, 26],
};

/** `little` is the picture of its baby, or an egg. */
export function soundPic(id: string, src: string, cute: boolean, little: string): string {
  const kind = SOUND_KIND[id]!;
  const look: Look = KINDS[kind];
  const [mx, my, ex, ey] = FACES[id]!.slice(cute ? 4 : 0) as [number, number, number, number];
  const [x, y] = look.at === 'mouth' ? [mx, my] : look.at === 'eye' ? [ex, ey] : TAILS[id]!.slice(cute ? 2 : 0) as [number, number];
  const wide = look.face ? (look.face / (ex - mx)) * 100 : 280;
  const pct = (n: number): string => `${Math.round(n * 10) / 10}%`;
  return `<span class="sound-pic own" data-kind="${kind}" aria-hidden="true"><img src="${src}" alt="" style="width:${pct(wide / 1.4)};left:${pct(look.x / 1.4)};top:${look.y}%;translate:-${x}% -${y}%">${kind === 'baby' ? `<img class="little" src="${little}" alt="">` : ''}<svg viewBox="0 0 140 100">${look.art}</svg></span>`;
}

export const SOUND_KIND: Record<string, Kind> = {
  'tyrannosaurus-rex': 'mouth',
  triceratops: 'ear',
  stegosaurus: 'mouth',
  brachiosaurus: 'ear',
  velociraptor: 'ear',
  diplodocus: 'tail',
  ankylosaurus: 'throat',
  pteranodon: 'mouth',
  spinosaurus: 'ear',
  allosaurus: 'ear',
  giganotosaurus: 'mouth',
  carnotaurus: 'ear',
  dilophosaurus: 'mouth',
  deinonychus: 'throat',
  compsognathus: 'throat',
  gallimimus: 'mouth',
  oviraptor: 'ear',
  therizinosaurus: 'ear',
  archaeopteryx: 'ear',
  microraptor: 'mouth',
  argentinosaurus: 'ear',
  apatosaurus: 'tail',
  iguanodon: 'mouth',
  parasaurolophus: 'crest',
  maiasaura: 'baby',
  pachycephalosaurus: 'nose',
  protoceratops: 'ear',
  plateosaurus: 'mouth',
  mosasaurus: 'throat',
  plesiosaurus: 'water',
  coelophysis: 'baby',
  herrerasaurus: 'baby',
  eoraptor: 'baby',
  ceratosaurus: 'ear',
  kentrosaurus: 'tail',
  ichthyosaurus: 'ear',
  baryonyx: 'ear',
  styracosaurus: 'nose',
  edmontosaurus: 'nose',
  quetzalcoatlus: 'beak',
  shonisaurus: 'water',
  cryolophosaurus: 'mouth',
  anurognathus: 'mouth',
  liopleurodon: 'water',
  amargasaurus: 'ear',
  ouranosaurus: 'nose',
  deinocheirus: 'throat',
  psittacosaurus: 'ear',
  borealopelta: 'ear',
  corythosaurus: 'crest',
  tanystropheus: 'throat',
  cartorhynchus: 'water',
  heterodontosaurus: 'throat',
  scelidosaurus: 'nose',
  shunosaurus: 'tail',
  miragaia: 'tail',
  monolophosaurus: 'crest',
  'yi-qi': 'throat',
  epidexipteryx: 'tail',
  kunpengopterus: 'mouth',
  pachyrhinosaurus: 'baby',
  archelon: 'baby',
  einiosaurus: 'nose',
  kosmoceratops: 'ear',
  pterodaustro: 'baby',
  nyctosaurus: 'mouth',
  caudipteryx: 'throat',
  mononykus: 'ear',
  hesperornis: 'throat',
  jakapil: 'throat',
};
