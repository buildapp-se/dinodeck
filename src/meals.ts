import type { Dino, L } from './dinos.ts';
import type { Food } from './feed.ts';
import { sideSrc } from './side.ts';

// What an animal ate, as pictures with a few words.

/** Painted by tools/make-pictures.py; the three in `Food` are the scene's own. */
type Painted = 'beetle' | 'fly' | 'grub' | 'shrimp' | 'shell' | 'squid' | 'turtle' | 'lizard' | 'conifer' | 'cone' | 'leaves' | 'fern' | 'palm' | 'horsetail' | 'nuts' | 'fruit' | 'ammonite';
type Pic = Food | Painted | `side:${string}`;
interface Meal extends L { pics: readonly Pic[] }

/** One line per animal, the pictures chosen for the same words. 'side:<id>' is that animal's shape from the size picture, as prey. Sources: src/sources.ts. */
export const MEALS: Record<string, Meal> = {
  'tyrannosaurus-rex': { pics: ['meat', 'side:triceratops'], sv: 'Stora växtätare, som Triceratops och Edmontosaurus', en: 'Big plant-eaters, such as Triceratops and Edmontosaurus' },
  triceratops: { pics: ['palm', 'fern'], sv: 'Sega palmblad och andra låga växter', en: 'Tough palm leaves and other low plants' },
  stegosaurus: { pics: ['fern', 'horsetail'], sv: 'Kanske ormbunkar, mossa och fräken, en växt som liknar en hästsvans', en: 'Maybe ferns, moss and horsetails, plants shaped like a horse\'s tail' },
  brachiosaurus: { pics: ['conifer', 'fern'], sv: 'Barr från höga träd, och trädormbunkar', en: 'Needles from tall conifers, and tree ferns' },
  velociraptor: { pics: ['lizard', 'meat'], sv: 'Smådjur, och ibland större djur som låg döda', en: 'Small animals, and sometimes bigger ones it found dead' },
  diplodocus: { pics: ['fern', 'leaves'], sv: 'Mjuka växter, både låga och höga', en: 'Soft plants, both low and high' },
  ankylosaurus: { pics: ['fern', 'fruit'], sv: 'Ormbunkar, buskar och frukt', en: 'Ferns, shrubs and fruit' },
  pteranodon: { pics: ['fish'], sv: 'Fisk, som den kanske fångade när den låg på vattnet', en: 'Fish, maybe caught while it floated on the water' },
  spinosaurus: { pics: ['fish', 'meat'], sv: 'Mest fisk, och kanske andra dinosaurier', en: 'Mostly fish, and maybe other dinosaurs' },
  allosaurus: { pics: ['meat', 'side:diplodocus'], sv: 'Stora växtätare, kanske också Diplodocus', en: 'Big plant-eaters, maybe Diplodocus too' },
  giganotosaurus: { pics: ['meat', 'side:argentinosaurus'], sv: 'Kanske långhalsar, eller djur som redan var döda', en: 'Maybe long-necks, or animals that were already dead' },
  carnotaurus: { pics: ['meat', 'side:argentinosaurus'], sv: 'Kanske stora långhalsar', en: 'Maybe big long-necked dinosaurs' },
  dilophosaurus: { pics: ['lizard', 'fish'], sv: 'Mindre djur, och kanske fisk', en: 'Smaller animals, and maybe fish' },
  deinonychus: { pics: ['meat', 'side:iguanodon'], sv: 'Växtätande dinosaurier och däggdjur', en: 'Plant-eating dinosaurs and mammals' },
  compsognathus: { pics: ['lizard'], sv: 'Ödlor och andra små djur', en: 'Lizards and other small animals' },
  gallimimus: { pics: ['leaves', 'beetle', 'lizard'], sv: 'Växter, insekter och andra smådjur', en: 'Plants, insects and other small animals' },
  oviraptor: { pics: ['fruit', 'shell'], sv: 'Hårda frukter, och kanske skaldjur', en: 'Hard fruits, and maybe shellfish' },
  therizinosaurus: { pics: ['leaves'], sv: 'Blad från höga träd', en: 'Leaves from tall trees' },
  archaeopteryx: { pics: ['beetle', 'lizard'], sv: 'Insekter, små kräldjur och däggdjur', en: 'Insects, small reptiles and mammals' },
  microraptor: { pics: ['fish', 'lizard'], sv: 'Fiskar, fåglar och ödlor', en: 'Fish, birds and lizards' },
  argentinosaurus: { pics: ['conifer', 'leaves'], sv: 'Sega växter som den drog av från grenar', en: 'Tough plants that it stripped from branches' },
  apatosaurus: { pics: ['fern', 'horsetail'], sv: 'Kanske ormbunkar, alger och fräken, som ser ut som en hästsvans', en: 'Maybe ferns, algae and horsetails, which look like a horse\'s tail' },
  iguanodon: { pics: ['horsetail', 'conifer'], sv: 'Kanske barr och fräken, som liknar hästsvansar', en: 'Maybe conifers and horsetails, which look like horses\' tails' },
  parasaurolophus: { pics: ['conifer', 'leaves'], sv: 'Barr, kvistar och blad', en: 'Conifer needles, twigs and leaves' },
  maiasaura: { pics: ['leaves', 'conifer'], sv: 'Blad, bark och till och med ruttet trä', en: 'Leaves, bark and even rotting wood' },
  pachycephalosaurus: { pics: ['leaves', 'fruit', 'nuts'], sv: 'Blad, frön och frukt', en: 'Leaves, seeds and fruit' },
  protoceratops: { pics: ['fern', 'fruit'], sv: 'Låga växter, kanske också frukt', en: 'Low plants, maybe fruit too' },
  plateosaurus: { pics: ['leaves', 'lizard'], sv: 'Mest växter, och kanske några smådjur', en: 'Mostly plants, and maybe a few small animals' },
  mosasaurus: { pics: ['fish', 'turtle'], sv: 'Fiskar, sköldpaddor och andra havsdjur', en: 'Fish, turtles and other sea animals' },
  plesiosaurus: { pics: ['fish', 'squid'], sv: 'Fisk och djur som liknade bläckfiskar', en: 'Fish and squid-like animals' },
  coelophysis: { pics: ['beetle', 'lizard'], sv: 'Insekter och små kräldjur', en: 'Insects and small reptiles' },
  herrerasaurus: { pics: ['lizard', 'meat'], sv: 'Kanske mest små djur som den svalde hela', en: 'Maybe mostly small animals that it swallowed whole' },
  eoraptor: { pics: ['leaves', 'lizard', 'beetle'], sv: 'Växter och smådjur', en: 'Plants and small animals' },
  ceratosaurus: { pics: ['meat', 'fish'], sv: 'Växtätande dinosaurier, och kanske fiskar', en: 'Plant-eating dinosaurs, and maybe fish' },
  kentrosaurus: { pics: ['fern', 'fruit'], sv: 'Blad och frukt nära marken', en: 'Leaves and fruit near the ground' },
  ichthyosaurus: { pics: ['fish', 'squid'], sv: 'Fiskar och djur som liknade bläckfiskar', en: 'Fish and squid-like animals' },
  baryonyx: { pics: ['fish', 'side:iguanodon'], sv: 'Fiskar, och kanske unga dinosaurier', en: 'Fish, and maybe young dinosaurs' },
  styracosaurus: { pics: ['fern', 'leaves'], sv: 'Låga växter som den klippte i bitar', en: 'Low plants that it sliced into pieces' },
  edmontosaurus: { pics: ['conifer', 'cone'], sv: 'Sega barr, kottar och kvistar', en: 'Tough conifer needles, cones and twigs' },
  quetzalcoatlus: { pics: ['lizard'], sv: 'Små djur på marken', en: 'Small animals on the ground' },
  shonisaurus: { pics: ['ammonite', 'fish'], sv: 'Bläckfiskar med skal, och kanske stora byten', en: 'Squid-like animals with shells, and maybe big prey' },
  cryolophosaurus: { pics: ['meat'], sv: 'Andra djur, men ingen vet säkert vilka', en: 'Other animals, but nobody knows for sure which' },
  anurognathus: { pics: ['fly', 'beetle'], sv: 'Flygande insekter', en: 'Flying insects' },
  liopleurodon: { pics: ['fish', 'squid', 'side:ichthyosaurus'], sv: 'Fiskar, bläckfiskar och andra havsreptiler', en: 'Fish, squid and other sea reptiles' },
  amargasaurus: { pics: ['fern', 'leaves'], sv: 'Sega växter, som mest 2,7 meter över marken', en: 'Tough plants, at most 2.7 metres above the ground' },
  ouranosaurus: { pics: ['leaves', 'fruit', 'nuts'], sv: 'Blad, frukt och frön', en: 'Leaves, fruit and seeds' },
  deinocheirus: { pics: ['fern', 'fish'], sv: 'Mjuka växter och fisk', en: 'Soft plants and fish' },
  psittacosaurus: { pics: ['nuts'], sv: 'Kanske nötter och frön', en: 'Maybe nuts and seeds' },
  borealopelta: { pics: ['fern'], sv: 'Mest ormbunkar', en: 'Mostly ferns' },
  corythosaurus: { pics: ['conifer', 'nuts', 'fruit'], sv: 'Barr, kvistar, frön och frukt', en: 'Conifer needles, twigs, seeds and fruit' },
  tanystropheus: { pics: ['fish', 'squid'], sv: 'Fisk och bläckfisk', en: 'Fish and squid' },
  cartorhynchus: { pics: ['shell', 'shrimp'], sv: 'Små djur med hårda skal', en: 'Small animals with hard shells' },
  heterodontosaurus: { pics: ['leaves', 'lizard'], sv: 'Sega växter, och kanske smådjur', en: 'Tough plants, and maybe small animals' },
  scelidosaurus: { pics: ['fern', 'conifer'], sv: 'Ormbunkar och barr, högst en meter över marken', en: 'Ferns and conifers, at most a metre above the ground' },
  shunosaurus: { pics: ['fern', 'horsetail'], sv: 'Växter nära marken', en: 'Plants near the ground' },
  miragaia: { pics: ['leaves'], sv: 'Kanske blad som släktingarna inte nådde', en: 'Maybe leaves its relatives could not reach' },
  monolophosaurus: { pics: ['meat'], sv: 'Kött, men vilka djur den åt är osäkert', en: 'Meat, but which animals it ate is uncertain' },
  'yi-qi': { pics: ['leaves', 'beetle', 'lizard'], sv: 'Kanske både växter och smådjur', en: 'Maybe both plants and small animals' },
  epidexipteryx: { pics: ['grub'], sv: 'Kanske larver som den petade fram', en: 'Maybe grubs that it picked out' },
  kunpengopterus: { pics: ['fish'], sv: 'Kanske fisk: en uppkräkt fisk låg bredvid fossilet', en: 'Maybe fish: a coughed-up fish lay by the fossil' },
  pachyrhinosaurus: { pics: ['fern', 'leaves'], sv: 'Hårda, trådiga växter', en: 'Hard, stringy plants' },
  archelon: { pics: ['squid', 'shrimp', 'shell'], sv: 'Kanske bläckfiskar, kräftdjur och snäckor', en: 'Maybe squid, crustaceans and shellfish' },
  einiosaurus: { pics: ['fern'], sv: 'Växter som var lägre än en meter', en: 'Plants less than a metre tall' },
  kosmoceratops: { pics: ['leaves'], sv: 'Kanske blad och kvistar från buskar', en: 'Maybe leaves and twigs from bushes' },
  pterodaustro: { pics: ['shrimp', 'shrimp', 'shrimp'], sv: 'Små kräftdjur och andra smådjur', en: 'Tiny crustaceans and other small creatures' },
  nyctosaurus: { pics: ['fish'], sv: 'Troligen fisk från havet', en: 'Probably fish from the sea' },
  caudipteryx: { pics: ['beetle', 'leaves'], sv: 'Insekter, och kanske växter', en: 'Insects, and maybe plants' },
  mononykus: { pics: ['beetle', 'grub'], sv: 'Termiter och andra insekter', en: 'Termites and other insects' },
  hesperornis: { pics: ['fish'], sv: 'Fisk som den dök efter', en: 'Fish that it dived for' },
  jakapil: { pics: ['fern', 'leaves'], sv: 'Sega växter', en: 'Tough plants' },
};

/** Filed as meat-eaters, but "meat" would mislead: they ate insects, shrimps or fish. */
export const NOT_MEAT: ReadonlySet<string> = new Set(['anurognathus', 'mononykus', 'kunpengopterus', 'epidexipteryx', 'pterodaustro']);

export const mealOf = (d: Pick<Dino, 'id'>): Meal => MEALS[d.id]!;
const SCENE_FOOD: ReadonlySet<string> = new Set<Food>(['meat', 'fish', 'plants']);
const draw = (p: Pic): string => `<img src="${p.startsWith('side:') ? sideSrc(p.slice(5)) : SCENE_FOOD.has(p) ? `img/food/${p}.webp` : `img/thing/food-${p}.webp`}" alt="">`;
export const drawMeal = ({ pics }: Pick<Meal, 'pics'>): string => pics.map(draw).join('');
