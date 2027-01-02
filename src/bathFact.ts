import type { Dino, Lang } from './dinos.ts';

/** Which of the card's own texts says something about what just came clean: skin, feathers, plates, claws.
 *  0 is the short text, 1 to 3 the facts, 4 the colour text, 5 the long text, and then which sentence of it when not all. Never one about the colour in the picture: the washed animal may be a toy or painted by the child. */
export const CLEAN: Readonly<Record<string, readonly [text: number, sentence?: number]>> = {
  'tyrannosaurus-rex': [4], triceratops: [5, 2], stegosaurus: [3], brachiosaurus: [2], velociraptor: [5, 0], diplodocus: [2], ankylosaurus: [5, 0], pteranodon: [5, 0], spinosaurus: [1], allosaurus: [5, 1],
  giganotosaurus: [5, 1], carnotaurus: [4], dilophosaurus: [0], deinonychus: [1], compsognathus: [5, 1], gallimimus: [5, 0], oviraptor: [2], therizinosaurus: [5, 1], archaeopteryx: [1], microraptor: [5, 0],
  argentinosaurus: [5, 1], apatosaurus: [5, 1], iguanodon: [5, 4], parasaurolophus: [1], maiasaura: [0], pachycephalosaurus: [5, 0], protoceratops: [0], plateosaurus: [5, 3], mosasaurus: [5, 0], plesiosaurus: [5, 0],
  coelophysis: [3], herrerasaurus: [5, 0], eoraptor: [4], ceratosaurus: [3, 0], kentrosaurus: [5, 1], ichthyosaurus: [5, 1], baryonyx: [1], styracosaurus: [5, 1], edmontosaurus: [3], quetzalcoatlus: [5, 0],
  shonisaurus: [5, 0], cryolophosaurus: [5, 2], anurognathus: [5, 1], liopleurodon: [4, 0], amargasaurus: [1], ouranosaurus: [5, 2], deinocheirus: [2, 0], psittacosaurus: [1, 0], borealopelta: [4, 1], corythosaurus: [5, 3],
  tanystropheus: [5, 5], cartorhynchus: [5, 3], heterodontosaurus: [5, 2], scelidosaurus: [5, 1], shunosaurus: [5, 2], miragaia: [5, 0], monolophosaurus: [0], 'yi-qi': [3], epidexipteryx: [5, 1], kunpengopterus: [5, 0],
  pachyrhinosaurus: [5, 0], archelon: [5, 2], einiosaurus: [5, 1], kosmoceratops: [5, 0], pterodaustro: [2], nyctosaurus: [5, 1], caudipteryx: [2], mononykus: [1], hesperornis: [5, 0], jakapil: [1],
};

/** Sentences of a text. "T. rex" is not the end of one. */
const sentences = (text: string): string[] => text.match(/.*?[^\s.]{2}[.!?](?=\s|$)/g)?.map((s) => s.trim()) ?? [text];

/** One true thing about the clean animal, word for word from its card. */
export function cleanFact(d: Dino, l: Lang): string {
  const [which, sentence] = CLEAN[d.id] ?? [0, 0];
  const text = [d.short, ...d.facts, d.colourText, d.long][which]?.[l] ?? d.short[l];
  return sentence === undefined ? text : sentences(text)[sentence] ?? text;
}
