import type { L } from './dinos.ts';

/**
 * What a body tells about the food, for a child who does not know the answer: something to reason from, never the answer itself.
 * Every line is taken from the animal's own card (its sources are there), or can be seen in the picture. An animal without one, or one that
 * ate insects and the like, where "meat" and "small animals" would both be right, gets no question about its food.
 */
export const FOOD_SIGNS: Record<string, L> = {
  'tyrannosaurus-rex': { sv: 'Tänderna var långa som bananer, och bettet kunde krossa ben.', en: 'Its teeth were as long as bananas, and its bite could crush bone.' },
  velociraptor: { sv: 'Den var snabb och hade en stor, böjd klo på varje fot.', en: 'It was fast and had a big, curved claw on each foot.' },
  allosaurus: { sv: 'Den hade tre fingrar med kraftiga klor på varje hand.', en: 'It had three fingers with strong claws on each hand.' },
  giganotosaurus: { sv: 'Tänderna var tunna och vassa som knivar.', en: 'Its teeth were thin and sharp as knives.' },
  ceratosaurus: { sv: 'Tänderna var långa, nästan som knivblad.', en: 'Its teeth were long, almost like knife blades.' },
  herrerasaurus: { sv: 'Händerna var stora, med vassa klor.', en: 'Its hands were big, with sharp claws.' },
  liopleurodon: { sv: 'Den hade ett jättestort huvud och kunde kasta sig framåt fort i vattnet.', en: 'It had a huge head and could lunge forward fast in the water.' },
  spinosaurus: { sv: 'Nosen var lång och smal som på en krokodil, med raka tänder.', en: 'Its snout was long and narrow like a crocodile’s, with straight teeth.' },
  baryonyx: { sv: 'Nosen var lång och smal som på en krokodil, med många spetsiga tänder.', en: 'Its snout was long and narrow like a crocodile’s, with many pointed teeth.' },
  pteranodon: { sv: 'Den flög över havet och hade en lång näbb.', en: 'It flew over the sea and had a long beak.' },
  nyctosaurus: { sv: 'Den flög över havet och hade en lång, spetsig näbb.', en: 'It flew over the sea and had a long, pointed beak.' },
  plesiosaurus: { sv: 'Den bodde i havet och hade lång hals och vassa tänder.', en: 'It lived in the sea and had a long neck and sharp teeth.' },
  ichthyosaurus: { sv: 'Den bodde i havet och hade en lång nos med vassa tänder.', en: 'It lived in the sea and had a long snout with sharp teeth.' },
  hesperornis: { sv: 'Den dök i havet och hade spetsiga käkar med tänder.', en: 'It dived in the sea and had pointed jaws with teeth.' },
  eoraptor: { sv: 'Den hade två sorters tänder: böjda med sågkant, och några som såg ut som blad.', en: 'It had two kinds of teeth: curved ones with a saw edge, and some shaped like leaves.' },
  deinocheirus: { sv: 'Den hade en bred näbb för växter, men i magen låg också fiskben.', en: 'It had a broad beak for plants, but its stomach held fish bones too.' },
  triceratops: { sv: 'Den hade en näbb som en papegoja och hundratals tänder som klippte som en sax.', en: 'It had a beak like a parrot and hundreds of teeth that cut like scissors.' },
  stegosaurus: { sv: 'Den bar sitt lilla huvud lågt, nära marken.', en: 'It carried its small head low, near the ground.' },
  brachiosaurus: { sv: 'Med sin långa hals nådde den upp till trädtopparna.', en: 'Its long neck reached up to the treetops.' },
  diplodocus: { sv: 'Den hade jättelång hals, och tänderna såg ut som pennor.', en: 'It had a very long neck, and its teeth looked like pencils.' },
  ankylosaurus: { sv: 'Den gick på fyra korta ben med huvudet nära marken.', en: 'It walked on four short legs with its head near the ground.' },
  therizinosaurus: { sv: 'De långa klorna kunde dra ner grenar.', en: 'Its long claws could pull down branches.' },
  plateosaurus: { sv: 'Den hade en lång hals och nådde högt upp.', en: 'It had a long neck and could reach high up.' },
  parasaurolophus: { sv: 'Den hade hundratals tänder som malde maten.', en: 'It had hundreds of teeth that ground its food.' },
  edmontosaurus: { sv: 'Den hade en bred, platt näbb och hundratals tänder som malde.', en: 'It had a broad, flat beak and hundreds of grinding teeth.' },
  corythosaurus: { sv: 'Den hade en näbb längst fram och tänder längre bak.', en: 'It had a beak in front and teeth further back.' },
  ouranosaurus: { sv: 'Den hade en bred näbb och tänder som malde.', en: 'It had a broad beak and grinding teeth.' },
  protoceratops: { sv: 'Den hade en näbb som en papegoja.', en: 'It had a beak like a parrot.' },
  styracosaurus: { sv: 'Den hade en näbb som en papegoja och gick med huvudet lågt.', en: 'It had a beak like a parrot and kept its head low.' },
  psittacosaurus: { sv: 'Den hade en kort, stark näbb och stenar i magen som malde maten.', en: 'It had a short, strong beak and stones in its stomach that ground its food.' },
  kosmoceratops: { sv: 'Den hade en näbb längst fram och tätt packade tänder längre bak.', en: 'It had a beak in front and tightly packed teeth further back.' },
  einiosaurus: { sv: 'Den hade en näbb längst fram och täta rader av tänder.', en: 'It had a beak in front and close rows of teeth.' },
  shunosaurus: { sv: 'Käkarna klippte som en trädgårdssax.', en: 'Its jaws cut like garden shears.' },
  miragaia: { sv: 'Den hade en lång hals och en näbb utan tänder längst fram.', en: 'It had a long neck and a toothless beak in front.' },
};

/**
 * Where in its painting (fractions of the width and height) an animal shows that it is no dinosaur.
 * A flying reptile: the one long finger, from the hand over the bend to the tip. A sea reptile: the middle of the front flipper.
 * Wings of skin on one long finger, close relatives of the dinosaurs: https://en.wikipedia.org/wiki/Pterosaur
 * Paddles, and air to breathe: https://ucmp.berkeley.edu/diapsids/ichthyosauria.html, for the others their own cards' sources.
 * Left out: Tanystropheus (feet, no flippers) and the flying reptiles painted with folded wings.
 */
export const SHOWS: Record<string, readonly (readonly [number, number])[]> = {
  pteranodon: [[0.63, 0.22], [0.8, 0.08], [0.99, 0.01]],
  anurognathus: [[0.63, 0.24], [0.86, 0.24], [0.99, 0.47]],
  kunpengopterus: [[0.57, 0.27], [0.75, 0.09], [0.98, 0.01]],
  nyctosaurus: [[0.63, 0.48], [0.77, 0.27], [0.98, 0.17]],
  mosasaurus: [[0.5, 0.77]],
  plesiosaurus: [[0.63, 0.8]],
  ichthyosaurus: [[0.47, 0.8]],
  shonisaurus: [[0.58, 0.72]],
  liopleurodon: [[0.58, 0.78]],
  cartorhynchus: [[0.47, 0.76]],
  archelon: [[0.55, 0.74]],
};
