import type { Lang } from './dinos.ts';

/**
 * What a child can search for instead of a name: something the animal had or did. Set by hand, and only where both the card and the
 * painting agree: a card's text may name a horn or a long neck that belongs to another animal. Words with common misspellings; one wrong
 * letter in a word of five or more is forgiven anyway (src/collection.ts). A new animal is added to each row it belongs in.
 */
const FLYING = 'pteranodon quetzalcoatlus anurognathus kunpengopterus pterodaustro nyctosaurus';
const FLIPPERS = 'mosasaurus plesiosaurus ichthyosaurus shonisaurus liopleurodon cartorhynchus archelon';
const HORNED = 'triceratops styracosaurus pachyrhinosaurus einiosaurus kosmoceratops';
const PLATED = 'stegosaurus kentrosaurus miragaia';
const ARMOUR = 'ankylosaurus borealopelta scelidosaurus jakapil';

const ROWS: readonly (readonly [sv: string, en: string, ids: string])[] = [
  ['långhals långhalsar långhalsad långhalsade lång hals halsar', 'longneck longnecks longnecked long neck necks', 'plateosaurus shunosaurus diplodocus apatosaurus amargasaurus brachiosaurus argentinosaurus miragaia plesiosaurus tanystropheus'],
  ['fjäder fjädrar fjädern fjädrarna fjäderdräkt befjädrad fjun fjuniga fjeder fjedrar dun', 'feathers feathered feathery fethers fluffy', 'velociraptor deinonychus microraptor archaeopteryx hesperornis oviraptor caudipteryx epidexipteryx yi-qi mononykus gallimimus deinocheirus therizinosaurus'],
  ['horn hornen noshorn hårn', 'horns horned hornes', `${HORNED} carnotaurus ceratosaurus allosaurus scelidosaurus`],
  // Names children know for an animal of another name: T. rex as it is said, and the nearest relative of Brontosaurus.
  ['tyrex tirex', 'tyrex tirex', 'tyrannosaurus-rex'],
  ['brontosaurus brontosaurie', 'brontosaurus', 'apatosaurus'],
  ['tre trehorning', 'three', 'triceratops'],
  ['krage kragar halskrage nackkrage', 'frills collar', `${HORNED} protoceratops`],
  ['pansar bepansrad pansardinosaurie pansardinosaurier rustning sköld sköldar', 'armoured armored armour armor shield shields', ARMOUR],
  ['plattor platta plattorna', 'plates plated', `${PLATED} ${ARMOUR}`],
  ['ryggplattor ryggplatta', 'backplates', PLATED],
  ['taggar tagg taggig taggiga taggarna spikar spik piggar pigg', 'spikes spiky spikey spines spine thorns', `${PLATED} borealopelta styracosaurus einiosaurus amargasaurus iguanodon shunosaurus pachycephalosaurus`],
  ['segel seglet ryggsegel rygg', 'sails sailback', 'spinosaurus ouranosaurus'],
  ['puckel puckeln', 'humps humpback', 'deinocheirus'],
  ['kam kammar kammen tupp tuppkam', 'crests crested', 'parasaurolophus corythosaurus dilophosaurus cryolophosaurus monolophosaurus oviraptor pteranodon nyctosaurus quetzalcoatlus'],
  ['kupol kupolen hjälm skalle hårt huvud', 'domes helmet hard head', 'pachycephalosaurus'],
  ['hjälm', 'helmet', 'corythosaurus'],
  ['vingar vinge vingarna', 'wings winged', `${FLYING} archaeopteryx microraptor yi-qi`],
  ['glida glider glidflyga glidflyger sväva svävar', 'glide glides gliding', 'microraptor yi-qi nyctosaurus'],
  ['simma simmar simmade simmande dyka dyker bada vatten', 'swim swims swimming swimmer dive dives water', `${FLIPPERS} tanystropheus hesperornis`],
  ['hav havet haven', 'sea ocean', `${FLIPPERS} tanystropheus hesperornis`],
  ['fena fenor fenorna simfenor simfena', 'flippers fins', FLIPPERS],
  ['klo klor klorna klon', 'claws clawed', 'velociraptor deinonychus therizinosaurus baryonyx mononykus deinocheirus allosaurus herrerasaurus plateosaurus gallimimus archaeopteryx heterodontosaurus'],
  ['klubba klubban svansklubba klubbsvans svans', 'clubs clubtail tail', 'ankylosaurus shunosaurus'],
  ['långsvans lång svans', 'long tail', 'diplodocus apatosaurus gallimimus archaeopteryx cartorhynchus scelidosaurus kunpengopterus'],
  ['näbb näbbar näbben papegoja', 'beaks beaked bill parrot', `${HORNED} protoceratops psittacosaurus oviraptor gallimimus deinocheirus edmontosaurus corythosaurus ouranosaurus heterodontosaurus miragaia pteranodon nyctosaurus quetzalcoatlus hesperornis archelon`],
  ['anknäbb anknäbbar anka', 'duckbills duckbilled duck', 'parasaurolophus corythosaurus maiasaura edmontosaurus deinocheirus'],
  ['tänder tand tänderna vassa huggtänder betar bita', 'teeth tooth sharp fangs bite tusks', 'tyrannosaurus-rex giganotosaurus spinosaurus baryonyx ceratosaurus mosasaurus liopleurodon ichthyosaurus plesiosaurus pterodaustro heterodontosaurus anurognathus'],
  ['krokodil krokodiler', 'crocodiles crocodile', 'spinosaurus baryonyx'],
  ['armar arm korta', 'arms short', 'tyrannosaurus-rex carnotaurus mononykus'],
  ['snabb snabba snabbast snabbaste fort springa springer', 'fast faster fastest quick runner running', 'velociraptor deinonychus compsognathus coelophysis herrerasaurus gallimimus carnotaurus'],
  ['ägg äggen bon boet', 'eggs nests', 'maiasaura oviraptor kunpengopterus pterodaustro'],
  ['raptor raptorer', 'raptors', 'velociraptor deinonychus microraptor'],
  ['fågel fåglar', 'birds', 'archaeopteryx hesperornis'],
  ['sköldpadda sköldpaddor skal', 'turtles tortoise shell', 'archelon'],
];

/** Every row's animals, for the test. */
export const TRAITS: readonly (readonly string[])[] = ROWS.map(([, , ids]) => ids.split(' '));
export const traitWords = (lang: Lang, id: string): string[] =>
  ROWS.flatMap(([sv, en, ids]) => (ids.split(' ').includes(id) ? (lang === 'sv' ? sv : en).split(' ') : []));
