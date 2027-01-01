import type { Dino, L } from './dinos.ts';
import type { Food } from './feed.ts';

// What an animal ate, as pictures with a few words. The words say what the card's own texts say, nothing more.

const svg = (art: string): string => `<svg viewBox="0 0 60 50">${art}</svg>`;
const DRAWN = {
  beetle: svg('<path d="M20 14L10 6M40 14l10-8M15 26H4M45 26h11M18 38L8 46M42 38l10 8" stroke="#2e2a20" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M26 7c-2-4-5-5-8-5M34 7c2-4 5-5 8-5" stroke="#2e2a20" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="30" cy="11" r="7" fill="#2e2a20"/><ellipse cx="30" cy="29" rx="16" ry="18" fill="#2f7d4a"/><path d="M30 12v35" stroke="#1d4f2f" stroke-width="2"/><path d="M21 20c-2 4-3 9-2 14" stroke="#8fc79f" stroke-width="2.5" stroke-linecap="round" fill="none"/>'),
  fly: svg('<path d="M28 20C20 4 6 4 5 13c-1 8 11 12 22 10zM33 20C41 4 54 4 55 13c1 8-11 12-22 10z" fill="#cfe3e6" stroke="#5d7f86" stroke-width="1.5"/><path d="M12 12c5 1 10 4 14 9M48 12c-5 1-10 4-14 9" stroke="#5d7f86" fill="none"/><path d="M24 28l-9 5-3 8M25 33l-6 6v8M36 28l9 5 3 8M35 33l6 6v8" stroke="#2e2a20" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="30" cy="31" rx="7" ry="13" fill="#4f5a63"/><path d="M23.5 28h13M23 33h14M24.5 38h11" stroke="#2e2a20" stroke-width="1.5"/><circle cx="30" cy="15" r="6" fill="#4f5a63"/><circle cx="26" cy="13" r="3.6" fill="#c2412d"/><circle cx="34" cy="13" r="3.6" fill="#c2412d"/>'),
  grub: svg('<path d="M12 37C4 27 9 12 22 9c12-3 24 2 28 12" fill="none" stroke="#b98a4e" stroke-width="16" stroke-linecap="round"/><path d="M12 37C4 27 9 12 22 9c12-3 24 2 28 12" fill="none" stroke="#f2dcae" stroke-width="13" stroke-linecap="round"/><path d="M5 30l11-4M8 17l10 6M19 4l4 11M32 3l-2 11M43 8l-6 9" stroke="#b98a4e" stroke-width="1.8" stroke-linecap="round"/><circle cx="50" cy="23" r="7.5" fill="#a8561a"/><circle cx="48" cy="22" r="1.6" fill="#2e2a20"/><path d="M51 29l-2 4M55 28l1 4" stroke="#2e2a20" stroke-width="1.8" stroke-linecap="round"/>'),
  shrimp: svg('<path d="M10 16C2 10 2 5 4 2M11 14C8 8 11 3 15 1" stroke="#a8432a" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M20 27l-3 9M26 29l-2 10M32 30v10M38 29l3 9" stroke="#c75f3d" stroke-width="2.2" stroke-linecap="round"/><path d="M8 19C15 9 32 7 43 14c10 7 10 20 2 27l-6-5c4-4 3-8-2-9-9 0-20 2-29-3-2-1-2-3 0-5z" fill="#ef8f68" stroke="#a8432a" stroke-width="1.5" stroke-linejoin="round"/><path d="M24 10c-2 5-2 11 0 17M33 10c-2 5-1 11 1 16M42 14c-3 4-5 8-5 13M49 22l-9 6M50 32l-9-1" stroke="#a8432a" stroke-width="1.4" fill="none"/><path d="M45 41l-9 7-2-6 5-6z" fill="#e0724b" stroke="#a8432a" stroke-width="1.5" stroke-linejoin="round"/><circle cx="14" cy="18" r="2" fill="#2e2a20"/>'),
  shell: svg('<path d="M30 45C12 42 2 28 6 16c3-6 9-5 10-4 2-6 8-7 10-4 2-4 6-4 8 0 2-3 8-2 10 4 1-1 7-2 10 4 4 12-6 26-24 29z" fill="#f0c9a0" stroke="#9a5b32" stroke-width="2" stroke-linejoin="round"/><path d="M30 42V8M27 41L16 12M33 41l11-29M24 40L7 20M36 40l17-20" stroke="#c98a5b" stroke-width="2" stroke-linecap="round"/><path d="M22 42h16l3 5H19z" fill="#d9a06e" stroke="#9a5b32" stroke-width="2" stroke-linejoin="round"/>'),
  squid: svg('<path d="M36 20c8-2 14-8 21-7M37 24c8 0 13-3 20 1M37 27c8 2 12 2 19 9M35 30c6 4 10 6 13 14M33 32c3 5 4 9 3 15" stroke="#b5527a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M4 12c-2 8 2 14 8 16M16 4C8 2 4 6 4 12" fill="#c9688f"/><path d="M3 5c10-2 24 3 34 13 4 5 2 13-5 15C20 34 7 22 3 5z" fill="#dd86a8" stroke="#99406a" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 5c6-3 14-3 20 1zM3 5c-2 7-1 14 4 19z" fill="#c9688f" stroke="#99406a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="32" cy="24" r="4" fill="#fff"/><circle cx="33" cy="24" r="2.2" fill="#2e2a20"/>'),
  turtle: svg('<path d="M17 30c-4 8-9 12-13 12 0-6 4-12 9-16zM41 32c2 6 6 10 11 11 0-5-2-10-6-14z" fill="#6f8f5a" stroke="#3f5a33" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="9" cy="21" rx="8" ry="6.5" fill="#86a86c" stroke="#3f5a33" stroke-width="1.5"/><path d="M12 28C14 13 24 7 33 8c12 1 20 10 23 21-13 6-32 6-44-1z" fill="#a8742c" stroke="#5f3d12" stroke-width="2" stroke-linejoin="round"/><path d="M25 10l-3 8 7 7 10-1 4-8-6-7M22 18l-8 4M29 25l-2 8M39 24l4 8M43 16l9 4" stroke="#5f3d12" stroke-width="1.6" fill="none"/><circle cx="6.5" cy="20" r="1.5" fill="#2e2a20"/>'),
  lizard: svg('<path d="M20 27l-7 9M25 21l-4-10M37 31l3 11M39 23l7-9" stroke="#4d7a3c" stroke-width="3.5" stroke-linecap="round"/><path d="M2 20c3-5 9-6 14-3 8 1 18 1 25 5 7 5 10 11 16 9-3 7-12 5-17 1-6-3-16-3-24-5-6 2-13-1-14-7z" fill="#6fa04f" stroke="#3b5f2c" stroke-width="1.5" stroke-linejoin="round"/><path d="M19 20l3 1M25 21l3 1M31 23l3 1M37 26l3 2" stroke="#3b5f2c" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="19" r="1.8" fill="#2e2a20"/>'),
} as const;
type Pic = Food | keyof typeof DRAWN;
interface Meal extends L { pics: readonly Pic[] }

/** Cards that say more than "meat", "plants" or "fish". */
const SAID: Record<string, Meal> = {
  'tyrannosaurus-rex': { pics: ['meat'], sv: 'Kött, och ben som den krossade', en: 'Meat, and bones it crushed' },
  triceratops: { pics: ['plants'], sv: 'Sega växter', en: 'Tough plants' },
  stegosaurus: { pics: ['plants'], sv: 'Växter nära marken', en: 'Plants near the ground' },
  brachiosaurus: { pics: ['plants'], sv: 'Blad högt uppe i träden', en: 'Leaves high up in the trees' },
  diplodocus: { pics: ['plants'], sv: 'Blad från grenar', en: 'Leaves from branches' },
  ankylosaurus: { pics: ['plants'], sv: 'Växter nära marken', en: 'Plants near the ground' },
  pteranodon: { pics: ['fish'], sv: 'Fisk från havet', en: 'Fish from the sea' },
  spinosaurus: { pics: ['fish'], sv: 'Fisk från floder', en: 'Fish from rivers' },
  allosaurus: { pics: ['meat'], sv: 'Kött, bland annat från Stegosaurus', en: 'Meat, from Stegosaurus among others' },
  compsognathus: { pics: ['lizard', 'beetle'], sv: 'Ödlor och insekter', en: 'Lizards and insects' },
  archaeopteryx: { pics: ['lizard'], sv: 'Kött', en: 'Meat' },
  microraptor: { pics: ['fish', 'lizard'], sv: 'Fiskar, fåglar och ödlor', en: 'Fish, birds and lizards' },
  plateosaurus: { pics: ['plants'], sv: 'Växter högt upp', en: 'Plants high up' },
  mosasaurus: { pics: ['fish', 'turtle'], sv: 'Fiskar, sköldpaddor och andra havsdjur', en: 'Fish, turtles and other sea animals' },
  plesiosaurus: { pics: ['fish', 'squid'], sv: 'Fisk och bläckfisk', en: 'Fish and squid' },
  coelophysis: { pics: ['beetle', 'lizard'], sv: 'Insekter och små kräldjur', en: 'Insects and small reptiles' },
  ceratosaurus: { pics: ['meat'], sv: 'Kött, också från döda djur', en: 'Meat, also from dead animals' },
  ichthyosaurus: { pics: ['fish', 'squid'], sv: 'Fiskar och djur som liknade bläckfiskar', en: 'Fish and squid-like animals' },
  baryonyx: { pics: ['fish', 'meat'], sv: 'Fisk, och unga dinosaurier', en: 'Fish, and young dinosaurs' },
  styracosaurus: { pics: ['plants'], sv: 'Låga växter', en: 'Low plants' },
  quetzalcoatlus: { pics: ['lizard'], sv: 'Små djur på marken', en: 'Small animals on the ground' },
  shonisaurus: { pics: ['fish'], sv: 'Andra djur i havet', en: 'Other sea animals' },
  anurognathus: { pics: ['fly', 'beetle'], sv: 'Insekter', en: 'Insects' },
  liopleurodon: { pics: ['fish', 'squid'], sv: 'Fiskar och djur som liknade bläckfiskar', en: 'Fish and squid-like animals' },
  deinocheirus: { pics: ['plants', 'lizard', 'fish'], sv: 'Växter, smådjur och fisk', en: 'Plants, small animals and fish' },
  borealopelta: { pics: ['plants'], sv: 'Ormbunkar', en: 'Ferns' },
  tanystropheus: { pics: ['fish'], sv: 'Fisk från grunt vatten', en: 'Fish from shallow water' },
  cartorhynchus: { pics: ['shell', 'shrimp'], sv: 'Små djur med hårda skal', en: 'Small animals with hard shells' },
  heterodontosaurus: { pics: ['plants'], sv: 'Mest växter', en: 'Mostly plants' },
  scelidosaurus: { pics: ['plants'], sv: 'Låga växter', en: 'Low plants' },
  shunosaurus: { pics: ['plants'], sv: 'Växter nära marken', en: 'Plants near the ground' },
  epidexipteryx: { pics: ['grub'], sv: 'Kanske larver i träden', en: 'Maybe grubs in the trees' },
  kunpengopterus: { pics: ['lizard'], sv: 'Kött', en: 'Meat' },
  archelon: { pics: ['fish', 'squid'], sv: 'Andra djur i havet', en: 'Other sea animals' },
  pterodaustro: { pics: ['shrimp', 'shrimp', 'shrimp'], sv: 'Små djur i vattnet', en: 'Small animals in the water' },
  mononykus: { pics: ['beetle', 'grub'], sv: 'Insekter', en: 'Insects' },
  hesperornis: { pics: ['fish'], sv: 'Hal fisk', en: 'Slippery fish' },
  jakapil: { pics: ['plants'], sv: 'Sega växter', en: 'Tough plants' },
};
const PLAIN: Record<Dino['diet'], Meal> = {
  carnivore: { pics: ['meat'], sv: 'Kött', en: 'Meat' },
  herbivore: { pics: ['plants'], sv: 'Växter', en: 'Plants' },
  piscivore: { pics: ['fish'], sv: 'Fisk', en: 'Fish' },
  omnivore: { pics: ['plants', 'lizard', 'beetle'], sv: 'Växter och smådjur', en: 'Plants and small animals' },
};

export const mealOf = (d: Pick<Dino, 'id' | 'diet'>): Meal => SAID[d.id] ?? PLAIN[d.diet];
export const drawMeal = ({ pics }: Meal): string => pics.map((p) => (p in DRAWN ? DRAWN[p as keyof typeof DRAWN] : `<img src="img/food/${p}.webp" alt="">`)).join('');
