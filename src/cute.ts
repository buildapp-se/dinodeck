// The cute style, switched on in parent mode: toy-figure art and squeaky roars for every card.
// cute.test.ts fails if an animal in the catalogue is missing either file.

/** The card image. The size comparison keeps the painting: it shows the real shape. */
export const artSrc = (id: string, cute: boolean): string => (cute ? `img/cute/${id}.webp` : `img/${id}.webp`);

/** The hatched baby beside the adult and in the hatching. The egg stays the same in both styles. */
export const babySrc = (id: string, cute: boolean): string => (cute ? `img/cute/baby/${id}.webp` : `img/baby/${id}.webp`);

// ponytail: cute roars come from ElevenLabs' free plan, paused until it refills 2026-11-06 (Patrik). Until then
// these play their film roar. Make them with `tools/try-elevenlabs.py --cute` and empty this list.
export const CUTE_ROAR_LATER: ReadonlySet<string> = new Set([
  'tanystropheus', 'cartorhynchus', 'heterodontosaurus', 'scelidosaurus', 'shunosaurus', 'miragaia', 'monolophosaurus', 'yi-qi', 'epidexipteryx', 'kunpengopterus', 'pachyrhinosaurus', 'archelon', 'einiosaurus', 'kosmoceratops', 'pterodaustro', 'nyctosaurus', 'caudipteryx', 'mononykus', 'hesperornis', 'jakapil',
]);

export const roarSrc = (id: string, cute: boolean): string =>
  cute && !CUTE_ROAR_LATER.has(id) ? `audio/cute/${id}-roar.mp3` : `audio/${id}-roar.mp3`;
