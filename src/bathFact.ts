import type { Dino, Lang } from './dinos.ts';

/** Which of the card's own texts says something about what just came clean: skin, feathers, plates, claws.
 *  0 is the short text, 1 to 3 the facts, 4 the colour fact, and then which sentence of it when not all. Two cards (Maiasaura, Plateosaurus) say nothing of the kind. */
export const CLEAN: Readonly<Record<string, readonly [text: number, sentence?: number]>> = {
  'tyrannosaurus-rex': [4], triceratops: [0, 0], stegosaurus: [0], brachiosaurus: [2], velociraptor: [0, 0], diplodocus: [0], ankylosaurus: [0], pteranodon: [1], spinosaurus: [1], allosaurus: [2],
  giganotosaurus: [2], carnotaurus: [2], dilophosaurus: [0], deinonychus: [1], compsognathus: [4], gallimimus: [3], oviraptor: [0, 0], therizinosaurus: [1], archaeopteryx: [2], microraptor: [2],
  argentinosaurus: [2], apatosaurus: [0], iguanodon: [0], parasaurolophus: [1], maiasaura: [0], pachycephalosaurus: [1], protoceratops: [3], plateosaurus: [0, 0], mosasaurus: [4], plesiosaurus: [2],
  coelophysis: [2], herrerasaurus: [0, 1], eoraptor: [1], ceratosaurus: [0], kentrosaurus: [0], ichthyosaurus: [4], baryonyx: [1], styracosaurus: [0], edmontosaurus: [1], quetzalcoatlus: [2],
  shonisaurus: [2, 0], cryolophosaurus: [0], anurognathus: [2], liopleurodon: [2], amargasaurus: [1], ouranosaurus: [2], deinocheirus: [1, 0], psittacosaurus: [4], borealopelta: [4, 0], corythosaurus: [0, 0],
  tanystropheus: [1], cartorhynchus: [0, 0], heterodontosaurus: [2], scelidosaurus: [0, 0], shunosaurus: [0, 0], miragaia: [1], monolophosaurus: [0, 0], 'yi-qi': [3], epidexipteryx: [0], kunpengopterus: [0, 0],
  pachyrhinosaurus: [0], archelon: [2, 0], einiosaurus: [0], kosmoceratops: [0], pterodaustro: [1], nyctosaurus: [1], caudipteryx: [2], mononykus: [1], hesperornis: [1], jakapil: [0, 0],
};

/** Sentences of a text. "T. rex" is not the end of one. */
const sentences = (text: string): string[] => text.match(/.*?[^\s.]{2}[.!?](?=\s|$)/g)?.map((s) => s.trim()) ?? [text];

/** One true thing about the clean animal, word for word from its card. */
export function cleanFact(d: Dino, l: Lang): string {
  const [which, sentence] = CLEAN[d.id] ?? [0, 0];
  const text = [d.short, ...d.facts, d.colourFact][which]?.[l] ?? d.short[l];
  return sentence === undefined ? text : sentences(text)[sentence] ?? text;
}
