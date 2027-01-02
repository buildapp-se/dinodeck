import { factOf } from './bathFact.ts';
import type { Dino, L } from './dinos.ts';

/** What one card says that we know for sure, and what it says is a guess. `from`: which of the card's own sentences, as in bathFact.ts (6 is the one about its sound). */
type Claim = readonly [from: string, sv: string, en: string];

/**
 * For "do we know or do we guess?", checked by hand against the cards (2027-01-02): first something the fossils show, then something the card
 * itself calls uncertain. An animal whose card has not both is not here. src/know.test.ts holds the sentences as they were checked:
 * when a card's text changes, look at its row again.
 */
export const CLAIMS: Readonly<Record<string, readonly [known: Claim, guess: Claim]>> = {
  'tyrannosaurus-rex': [['3', 'Vad den svalde', 'What it swallowed'], ['5.4', 'Hur fort den sprang', 'How fast it ran']],
  triceratops: [['1', 'Vem som bet den', 'Who bit it'], ['5.2', 'Vad kragen var till', 'What its frill was for']],
  stegosaurus: [['3', 'Hur höga plattorna var', 'How tall its plates were'], ['5.5', 'Hur hårt den bet', 'How hard it bit']],
  velociraptor: [['3', 'Vad den hade i magen', 'What it had in its stomach'], ['5.2', 'Vad klon på foten var till', 'What the claw on its foot was for']],
  diplodocus: [['2', 'Hur många ben svansen hade', 'How many bones its tail had'], ['5.3', 'Vad svansen var till', 'What its tail was for']],
  ankylosaurus: [['5.2', 'Vad klubban var gjord av', 'What its club was made of'], ['5.1', 'Hur plattorna satt', 'How its plates were arranged']],
  pteranodon: [['1', 'Vem som bet den', 'Who bit it'], ['6.0', 'Hur tungan rörde sig', 'How its tongue moved']],
  spinosaurus: [['3', 'Hur svansen såg ut', 'What its tail looked like'], ['5.2', 'Hur mycket den simmade', 'How much it swam']],
  allosaurus: [['5.1', 'Hur många fingrar den hade', 'How many fingers it had'], ['5.4', 'Vem som bet den', 'Who bit it']],
  carnotaurus: [['5.0', 'Hur huvudet såg ut', 'What its head looked like'], ['2', 'Hur underbenen såg ut', 'What its lower legs looked like']],
  dilophosaurus: [['2.0', 'Vilka ben som var skadade', 'Which bones were damaged'], ['2.1', 'Hur länge den levde med skadorna', 'How long it lived with its injuries']],
  deinonychus: [['1', 'Hur lång klon på foten var', 'How long the claw on its foot was'], ['2', 'Hur den jagade', 'How it hunted']],
  gallimimus: [['5.0', 'Hur många fingrar den hade', 'How many fingers it had'], ['1', 'Hur fort den sprang', 'How fast it ran']],
  oviraptor: [['2', 'Hur många tänder den hade', 'How many teeth it had'], ['5.2', 'Vems ägg den låg på', 'Whose eggs it lay on']],
  therizinosaurus: [['5.1', 'Hur långa klorna var', 'How long its claws were'], ['3', 'Hur huvudet såg ut', 'What its head looked like']],
  microraptor: [['3', 'Hur den bytte vingfjädrar', 'How it changed its wing feathers'], ['5.1', 'Hur mycket den flaxade', 'How much it flapped']],
  argentinosaurus: [['1.0', 'Hur långt lårbenet var', 'How long its thigh bone was'], ['6.1', 'Vilka ljud den hörde', 'What sounds it heard']],
  apatosaurus: [['5.1', 'Hur många klor den hade', 'How many claws it had'], ['3', 'När den var fullvuxen', 'When it was fully grown']],
  iguanodon: [['0', 'Vad den hade på tummen', 'What it had on its thumb'], ['5.4', 'Vad tumtaggen var till', 'What its thumb spike was for']],
  maiasaura: [['5.0', 'Vad den hittades tillsammans med', 'What it was found together with'], ['5.2', 'Hur starka ungarnas ben var', 'How strong the babies\' legs were']],
  pachycephalosaurus: [['5.0', 'Hur tjockt skalltaket var', 'How thick its skull roof was'], ['5.2', 'Hur de slogs', 'How they fought']],
  plateosaurus: [['3', 'Hur många skelett man har hittat', 'How many skeletons have been found'], ['5.3', 'Vad klorna var till', 'What its claws were for']],
  plesiosaurus: [['1.0', 'Hur många ben halsen hade', 'How many bones its neck had'], ['3', 'Hur ungarna föddes', 'How its young were born']],
  ichthyosaurus: [['5.3', 'Hur ungarna föddes', 'How its young were born'], ['6.1', 'Hur bra den hörde', 'How well it heard']],
  coelophysis: [['5.3', 'Vad den hade i magen', 'What it had in its belly'], ['5.4', 'När på dygnet den jagade', 'What time of day it hunted']],
  herrerasaurus: [['5.0', 'Hur händerna såg ut', 'What its hands looked like'], ['3', 'Vem som bet den', 'Who bit it']],
  eoraptor: [['5.1', 'Hur tänderna såg ut', 'What its teeth looked like'], ['5.3', 'Vilka den var närmast släkt med', 'What its closest relatives were']],
  ceratosaurus: [['1', 'Hur många fingrar den hade', 'How many fingers it had'], ['5.1', 'Vad hornet var till', 'What its horn was for']],
  kentrosaurus: [['2', 'Hur många ben man har hittat', 'How many bones have been found'], ['5.3', 'Hur fort svansen for fram', 'How fast its tail moved']],
  baryonyx: [['5.2', 'Vad den hade i magen', 'What it had in its stomach'], ['5.1', 'Hur den fångade byten', 'How it caught prey']],
  edmontosaurus: [['3', 'Vad den hade på fötterna', 'What it had on its feet'], ['1', 'Vem som bet den i svansen', 'Who bit its tail']],
  shonisaurus: [['1.0', 'Hur långt huvudet var', 'How long its head was'], ['2.1', 'Varför många samlades på samma plats', 'Why many gathered in one place']],
  cryolophosaurus: [['5.2', 'Hur tjock kammen var', 'How thick its crest was'], ['5.3', 'Vad kammen var till', 'What its crest was for']],
  anurognathus: [['1', 'Hur brett huvudet var', 'How wide its head was'], ['3.0', 'Vad den hade runt munnen', 'What it had around its mouth']],
  liopleurodon: [['2', 'Hur stort huvudet var', 'How big its head was'], ['5.1', 'Hur den jagade', 'How it hunted']],
  amargasaurus: [['1', 'Hur långa taggarna var', 'How long its spines were'], ['5.2', 'Hur taggarna såg ut utanpå', 'What its spines looked like on the outside']],
  ouranosaurus: [['1', 'Hur höga ryggbenen var', 'How tall the bones on its back were'], ['5.2', 'Hur huden på ryggen såg ut', 'What the skin on its back looked like']],
  deinocheirus: [['5.3', 'Vad den åt', 'What it ate'], ['1', 'Vad stenarna i magen var till', 'What the stones in its belly were for']],
  psittacosaurus: [['1', 'Vad den hade på svansen', 'What it had on its tail'], ['2', 'Vem som började slåss', 'Who started the fight']],
  borealopelta: [['1.0', 'Vad den hade i magen', 'What it had in its belly'], ['4.2', 'Vad de ljusa taggarna var till', 'What its pale spikes were for']],
  tanystropheus: [['1.0', 'Hur många ben halsen hade', 'How many bones its neck had'], ['5.3', 'Hur stel halsen var', 'How stiff its neck was']],
  cartorhynchus: [['5.2', 'Hur tänderna såg ut', 'What its teeth looked like'], ['5.3', 'Vad den kunde göra med fenorna', 'What it could do with its flippers']],
  heterodontosaurus: [['1', 'Hur många fingrar den hade', 'How many fingers it had'], ['5.4', 'Vad betarna var till', 'What its tusks were for']],
  shunosaurus: [['1', 'Hur stora tänderna var', 'How big its teeth were'], ['5.2', 'Vad den gjorde med svansen', 'What it did with its tail']],
  monolophosaurus: [['1.0', 'Hur långt huvudet var', 'How long its head was'], ['5.1', 'Hur benen såg ut', 'What its legs looked like']],
  'yi-qi': [['3', 'Hur fjädrarna såg ut', 'What its feathers looked like'], ['5.2', 'Hur utspända vingar såg ut', 'What its spread wings looked like']],
  epidexipteryx: [['5.2', 'Hur framtänderna såg ut', 'What its front teeth looked like'], ['2', 'Vad den hade för vingar', 'What kind of wings it had']],
  pachyrhinosaurus: [['3.0', 'Hur bred knölen på nosen var', 'How wide the lump on its nose was'], ['5.2', 'Vilka den levde med', 'Who it lived with']],
  einiosaurus: [['5.0', 'Hur hornen böjde sig', 'How their horns curved'], ['5.3', 'Hur de dog', 'How they died']],
  kosmoceratops: [['2.0', 'Hur många horn och krokar den hade', 'How many horns and hooks it had'], ['5.3', 'Vad horn och krage var till', 'What its horns and frill were for']],
  pterodaustro: [['2', 'Hur många tänder den hade', 'How many teeth it had'], ['3', 'Vad stenarna i magen var till', 'What the stones in its belly were for']],
  nyctosaurus: [['2', 'Hur lång kammen var', 'How long its crest was'], ['1', 'När på dygnet den var vaken', 'What time of day it was awake']],
  caudipteryx: [['2', 'Hur långa armfjädrarna var', 'How long the feathers on its arms were'], ['3', 'Hur den sprang', 'How it ran']],
  mononykus: [['1', 'Hur många klor den hade', 'How many claws it had'], ['5.1', 'Vad armarna var till', 'What its arms were for']],
  hesperornis: [['5.0', 'Hur stora vingarna var', 'How big its wings were'], ['3.0', 'Vem som bet den', 'Who bit it']],
  jakapil: [['1', 'Hur många pansarbitar man har hittat', 'How many pieces of armour have been found'], ['5.4', 'Vilka den var närmast släkt med', 'What its closest relatives were']],
};

/** The claim in words, and the card's own sentence that settles it. */
export const claim = (d: Dino, which: 0 | 1): { text: L; clue: L } => {
  const [from, sv, en] = CLAIMS[d.id]![which];
  const facts = { [d.id]: from };
  return { text: { sv, en }, clue: { sv: factOf(facts, d, 'sv', 0), en: factOf(facts, d, 'en', 0) } };
};
