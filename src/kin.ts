import type { Dino } from './dinos.ts';
import { PLACES } from './places.ts';

/**
 * Each animal's place in the family tree, widest group first. Only groups researchers broadly agree on: where they do not
 * (Heterodontosaurus) or where the catalogue has no relative, the animal stands alone and its page shows no relatives.
 * Two animals are shown as relatives when they share at least the first step.
 */
const TREE: Record<string, readonly string[]> = {
  'saurischians/longnecks': ['plateosaurus'],
  'saurischians/longnecks/sauropods': ['shunosaurus'],
  'saurischians/longnecks/sauropods/diplodocoids': ['diplodocus', 'apatosaurus', 'amargasaurus'],
  'saurischians/longnecks/sauropods/macronarians': ['brachiosaurus', 'argentinosaurus'],
  'marginocephalians/dome': ['pachycephalosaurus'],
  'marginocephalians/horned': ['psittacosaurus', 'protoceratops'],
  'marginocephalians/horned/ceratopsids': ['triceratops', 'kosmoceratops'],
  'marginocephalians/horned/ceratopsids/centrosaurines': ['styracosaurus', 'pachyrhinosaurus', 'einiosaurus'],
  armoured: ['scelidosaurus', 'jakapil'],
  'armoured/stegosaurs': ['stegosaurus', 'kentrosaurus', 'miragaia'],
  'armoured/ankylosaurs': ['ankylosaurus', 'borealopelta'],
  ornithopods: ['iguanodon', 'ouranosaurus'],
  'ornithopods/hadrosaurs/crestless': ['maiasaura', 'edmontosaurus'],
  'ornithopods/hadrosaurs/crested': ['parasaurolophus', 'corythosaurus'],
  'saurischians/theropods': ['herrerasaurus'],
  'saurischians/theropods/neotheropods': ['coelophysis', 'dilophosaurus', 'cryolophosaurus'],
  'saurischians/theropods/neotheropods/ceratosaurs': ['ceratosaurus', 'carnotaurus'],
  'saurischians/theropods/neotheropods/tetanurans': ['monolophosaurus'],
  'saurischians/theropods/neotheropods/tetanurans/spinosaurids': ['spinosaurus', 'baryonyx'],
  'saurischians/theropods/neotheropods/tetanurans/allosauroids': ['allosaurus', 'giganotosaurus'],
  'saurischians/theropods/neotheropods/tetanurans/coelurosaurs': ['tyrannosaurus-rex', 'compsognathus'],
  'saurischians/theropods/neotheropods/tetanurans/coelurosaurs/ostrich': ['gallimimus', 'deinocheirus'],
  'saurischians/theropods/neotheropods/tetanurans/coelurosaurs/maniraptorans': ['therizinosaurus', 'mononykus'],
  'saurischians/theropods/neotheropods/tetanurans/coelurosaurs/maniraptorans/oviraptorosaurs': ['oviraptor', 'caudipteryx'],
  'saurischians/theropods/neotheropods/tetanurans/coelurosaurs/maniraptorans/scansoriopterygids': ['yi-qi', 'epidexipteryx'],
  'saurischians/theropods/neotheropods/tetanurans/coelurosaurs/maniraptorans/paravians/dromaeosaurs': ['velociraptor', 'deinonychus', 'microraptor'],
  'saurischians/theropods/neotheropods/tetanurans/coelurosaurs/maniraptorans/paravians/birds': ['archaeopteryx', 'hesperornis'],
  pterosaurs: ['anurognathus', 'kunpengopterus'],
  'pterosaurs/pterodactyloids': ['quetzalcoatlus', 'pterodaustro'],
  'pterosaurs/pterodactyloids/pteranodontians': ['pteranodon', 'nyctosaurus'],
  ichthyosaurs: ['ichthyosaurus', 'shonisaurus', 'cartorhynchus'],
  plesiosaurs: ['plesiosaurus', 'liopleurodon'],
  saurischians: ['eoraptor'],
  heterodontosaurs: ['heterodontosaurus'],
  mosasaurs: ['mosasaurus'],
  turtles: ['archelon'],
  tanystropheids: ['tanystropheus'],
};
export const LINE: Record<string, readonly string[]> = Object.fromEntries(Object.entries(TREE).flatMap(([line, ids]) => ids.map((id) => [id, line.split('/')])));

/** How many steps down the tree two animals share. Ties go to the one nearest the fork, then to the one nearest in size. */
const shared = (a: Dino, b: Dino): number => {
  const [x, y] = [LINE[a.id] ?? [], LINE[b.id] ?? []];
  const split = x.findIndex((step, i) => step !== y[i]);
  return split < 0 ? x.length : split;
};
/** Years two animals have in common, in millions; under 0 when one was gone before the other came. */
export const overlap = (a: Dino, b: Dino): number => Math.min(a.fromMya, b.fromMya) - Math.max(a.toMya, b.toMya);
/** The overlap as a share of both animals' time: T. rex and Triceratops, not one that was there long before as well. */
const together = (a: Dino, b: Dino): number => (overlap(a, b) + 1) / (Math.max(a.fromMya, b.fromMya) - Math.min(a.toMya, b.toMya) + 1);
const sameLand = (a: Dino, b: Dino): boolean => !!PLACES[a.id]?.some(([c]) => PLACES[b.id]?.some(([k]) => k === c));
const sizeGap = (a: Dino, b: Dino): number => Math.abs(Math.log(a.lengthM / b.lengthM));

export interface Related {
  kin: Dino[];
  /** True when nobody is related and `kin` holds other sea reptiles instead. */
  seaOnly: boolean;
  sameTime: Dino[];
}

/** Two to four animals to go on to: up to two relatives, and others from the same period whose years overlap: found in the same country first, then sea with sea and flyer with flyer, then the closest in time. */
export function related(d: Dino, dinos: readonly Dino[]): Related {
  const others = dinos.filter((o) => o.id !== d.id);
  const near = others.filter((o) => shared(d, o) > 0).sort((a, b) => shared(d, b) - shared(d, a) || LINE[a.id]!.length - LINE[b.id]!.length || sizeGap(d, a) - sizeGap(d, b));
  let kin = near.slice(0, 2);
  const sameTime = others
    .filter((o) => !kin.includes(o) && o.period === d.period && overlap(d, o) >= 0)
    .sort((a, b) => Number(sameLand(d, b)) - Number(sameLand(d, a)) || Number(d.group !== 'dinosaur' && b.group === d.group) - Number(d.group !== 'dinosaur' && a.group === d.group) || together(d, b) - together(d, a) || sizeGap(d, a) - sizeGap(d, b))
    .slice(0, 4 - kin.length);
  // Few lived at the same time: more relatives fill the row.
  kin = near.filter((o) => !sameTime.includes(o)).slice(0, 4 - sameTime.length);
  const seaOnly = !kin.length && d.group === 'marine';
  if (seaOnly) {
    kin = others.filter((o) => o.group === 'marine' && !sameTime.includes(o)).sort((a, b) => sizeGap(d, a) - sizeGap(d, b)).slice(0, 2);
    sameTime.splice(2);
  }
  return { kin, seaOnly, sameTime };
}
