import type { Dino, Lang } from './dinos.ts';

/** Which of the card's own texts says something, best first: 0 is the short text, 1 to 3 the facts, 4 the colour text, 5 the long text,
 *  and after the point which sentence of it when not all. They take turns, so the same one never comes twice in a row. */
type Facts = Readonly<Record<string, string>>;

/** About what just came clean: skin, feathers, plates, claws. Never about the colour in the picture: the washed animal may be a toy or painted by the child. */
export const CLEAN: Facts = {
  'tyrannosaurus-rex': '4 5.2 1', triceratops: '5.2 5.0 2.0', stegosaurus: '3 5.1 0', brachiosaurus: '2 5.0', velociraptor: '5.0 5.2 0.0', diplodocus: '2 5.1 0', ankylosaurus: '5.0 5.2 2',
  pteranodon: '5.0 5.1', spinosaurus: '1 3 5.1', allosaurus: '5.1 3', giganotosaurus: '5.1 1', carnotaurus: '4 0 5.1', dilophosaurus: '0 5.4 1', deinonychus: '1 3', compsognathus: '5.1 0.0',
  gallimimus: '5.0 3 0', oviraptor: '2 0.0', therizinosaurus: '5.1 2.0 0', archaeopteryx: '1 0.0', microraptor: '5.0 3 0.0', argentinosaurus: '5.1 1', apatosaurus: '5.1 0',
  iguanodon: '5.4 0', parasaurolophus: '1 5.0 0', maiasaura: '0 2', pachycephalosaurus: '5.0 0', protoceratops: '0 1', plateosaurus: '5.3 5.1', mosasaurus: '5.0 1',
  plesiosaurus: '5.0 1 0.0', coelophysis: '3 5.0', herrerasaurus: '5.0 5.1', eoraptor: '4 5.1 0.1', ceratosaurus: '3.0 1 5.2', kentrosaurus: '5.1 0.0 5.4', ichthyosaurus: '5.1 0.0',
  baryonyx: '1 0 5.4', styracosaurus: '5.1 0 1', edmontosaurus: '3 5.0 0.0', quetzalcoatlus: '5.0 1', shonisaurus: '5.0 1', cryolophosaurus: '5.2 0', anurognathus: '5.1 1 5.0',
  liopleurodon: '4.0 0.0 2', amargasaurus: '1 0.0', ouranosaurus: '5.2 5.3 0.0', deinocheirus: '2.0 0', psittacosaurus: '1.0 5.3 0', borealopelta: '4.1 5.1 0.0', corythosaurus: '5.3 0 5.1',
  tanystropheus: '5.5 3 0.0', cartorhynchus: '5.3 5.0', heterodontosaurus: '5.2 1 0.0', scelidosaurus: '5.1 2 0.0', shunosaurus: '5.2 0 5.1', miragaia: '5.0 5.1 0', monolophosaurus: '0 5.2',
  'yi-qi': '3 0', epidexipteryx: '5.1 0 5.2', kunpengopterus: '5.0 5.1', pachyrhinosaurus: '5.0 3.0 5.1', archelon: '5.2 5.1 3', einiosaurus: '5.1 0', kosmoceratops: '5.0 5.2 0',
  pterodaustro: '2 5.0', nyctosaurus: '5.1 2', caudipteryx: '2 0', mononykus: '1 5.0 0', hesperornis: '5.0 5.1', jakapil: '1 5.2',
};

/** About how it moved: legs, speed, wings, tail. Where the card says nothing about that, the first thing to know about the animal. None for the sea, which has no run. */
export const MOVES: Facts = {
  'tyrannosaurus-rex': '5.4 5.1', triceratops: '0.0', stegosaurus: '5.0', brachiosaurus: '5.0', velociraptor: '0.0 5.3', diplodocus: '1.0', ankylosaurus: '3', pteranodon: '5.0',
  spinosaurus: '3 5.2', allosaurus: '0', giganotosaurus: '0', carnotaurus: '1 5.2', dilophosaurus: '0', deinonychus: '3', compsognathus: '5.1', gallimimus: '1 0', oviraptor: '0.0',
  therizinosaurus: '0', archaeopteryx: '0.0', microraptor: '5.1', argentinosaurus: '2.1', apatosaurus: '5.1', iguanodon: '5.3', parasaurolophus: '5.3', maiasaura: '3',
  pachycephalosaurus: '0', protoceratops: '1', plateosaurus: '5.1', coelophysis: '0', herrerasaurus: '0.1', eoraptor: '0.1 5.4', ceratosaurus: '0.0', kentrosaurus: '1 5.2', baryonyx: '5.1',
  styracosaurus: '5.2', edmontosaurus: '5.4', quetzalcoatlus: '5.1 5.3', cryolophosaurus: '0', anurognathus: '5.2 5.1', amargasaurus: '0.1', ouranosaurus: '5.3', deinocheirus: '5.2',
  psittacosaurus: '5.1 3', borealopelta: '0.0', corythosaurus: '0', heterodontosaurus: '0.1', scelidosaurus: '0.1 5.3', shunosaurus: '5.2', miragaia: '0', monolophosaurus: '0', 'yi-qi': '0',
  epidexipteryx: '5.1', kunpengopterus: '0.0 5.0', pachyrhinosaurus: '0.0', einiosaurus: '0', kosmoceratops: '0', pterodaustro: '0.0', nyctosaurus: '5.2 5.1', caudipteryx: '3 5.0',
  mononykus: '0', hesperornis: '1.0 2', jakapil: '5.2 0.1',
};

/** Sentences of a text. "T. rex" is not the end of one. */
const sentences = (text: string): string[] => text.match(/.*?[^\s.]{2}[.!?](?=\s|$)/g)?.map((s) => s.trim()) ?? [text];

/** One true thing about the animal, word for word from its card: number `turn`, over and over. */
export function factOf(from: Facts, d: Dino, l: Lang, turn: number): string {
  const all = (from[d.id] ?? '0').split(' ');
  const [which, sentence] = all[turn % all.length]!.split('.').map(Number) as [number, number?];
  const text = [d.short, ...d.facts, d.colourText, d.long][which]?.[l] ?? d.short[l];
  return sentence === undefined ? text : sentences(text)[sentence] ?? text;
}

const turns = new Map<string, number>();
/** The next one for this animal since the app was opened. Most cards say one thing about how it moved: after that come those about its body. */
export function nextFact(kind: 'clean' | 'moves', d: Dino, l: Lang): string {
  const key = `${kind} ${d.id}`;
  const turn = turns.get(key) ?? 0;
  turns.set(key, turn + 1);
  const all = new Set([...(kind === 'moves' ? (MOVES[d.id] ?? '0').split(' ') : []), ...(CLEAN[d.id] ?? '0').split(' ')]);
  return factOf({ [d.id]: [...all].join(' ') }, d, l, turn);
}
