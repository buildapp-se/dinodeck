import { FACES } from './faces.ts';

// The cute style, switched on in parent mode: toy-figure art and squeaky roars for every card.
// cute.test.ts fails if an animal in the catalogue is missing either file.

/** The card image. The size comparison keeps the painting: it shows the real shape. */
export const artSrc = (id: string, cute: boolean): string => (cute ? `img/cute/${id}.webp` : `img/${id}.webp`);

/** The hatched baby beside the adult and in the hatching. The egg stays the same in both styles. */
export const babySrc = (id: string, cute: boolean): string => (cute ? `img/cute/baby/${id}.webp` : `img/baby/${id}.webp`);

/** One small part of a locked animal, for its clue: cut from the painting beforehand, or in the cute style its face, cut here around the eye (src/faces.ts). */
export function clueHtml(id: string, cute: boolean): string {
  if (!cute) return `<img src="img/close/${id}.webp" alt="">`;
  const [mx, , x, y] = FACES[id]!.slice(4) as [number, number, number, number];
  const half = Math.min(18, Math.max(10, (x - mx) * 0.8)); // half the cut's side, in % of the picture's width
  return `<span class="peek"><img src="${artSrc(id, true)}" alt="" style="width:${Math.round(5000 / half)}%;transform:translate(${-Math.round(x - half / 4)}%,${-y}%)"></span>`;
}

// ponytail: cute roars come from ElevenLabs' free plan, paused until it refills 2026-11-06 (Patrik). Until then
// these play their film roar. Make them with `tools/try-elevenlabs.py --cute` and empty this list.
export const CUTE_ROAR_LATER: ReadonlySet<string> = new Set([
  'tanystropheus', 'cartorhynchus', 'heterodontosaurus', 'scelidosaurus', 'shunosaurus', 'miragaia', 'monolophosaurus', 'yi-qi', 'epidexipteryx', 'kunpengopterus', 'pachyrhinosaurus', 'archelon', 'einiosaurus', 'kosmoceratops', 'pterodaustro', 'nyctosaurus', 'caudipteryx', 'mononykus', 'hesperornis', 'jakapil',
]);

export const roarSrc = (id: string, cute: boolean): string =>
  cute && !CUTE_ROAR_LATER.has(id) ? `audio/cute/${id}-roar.mp3` : `audio/${id}-roar.mp3`;
