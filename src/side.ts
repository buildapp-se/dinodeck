import type { Dino, L } from './dinos.ts';

/**
 * Each animal from the side, as wide as it was long (a flyer: as wide as its wings), for every picture that compares sizes.
 * The shapes are img/side/<id>.svg, made by tools/make-sides.py from PhyloPic images marked CC0 or Public Domain Mark.
 */
export interface Side {
  /** Height of the shape as a share of its length. */
  h: number;
  /** Set when no free silhouette of the animal itself exists: the relative whose shape this is. */
  from?: string | L;
  /** The image on phylopic.org/images/<id>. Left out: the outline of our own painting, whose wings are spread. */
  image?: string;
}

/** Two are changed by hand, as no free shape was close enough: Pachycephalosaurus is a Hypsilophodon with a dome and knobs, Pachyrhinosaurus a Centrosaurus without the nose horn. */
export const SIDES: Record<string, Side> = {
  'tyrannosaurus-rex': { h: 0.301, image: '6a38b924-85c4-46b6-a04a-0e53f2f4d77f' },
  triceratops: { h: 0.427, image: 'c85d760c-f4ec-466b-906f-e9f43e7a1406' },
  stegosaurus: { h: 0.444, image: '429d71d8-2940-449b-838b-a5b7f1733eba' },
  brachiosaurus: { h: 0.606, image: '2431b273-7b21-482e-b971-70377686335d' },
  velociraptor: { h: 0.305, image: 'fc9271c1-c59d-41bf-941e-9c5a084169c7' },
  diplodocus: { h: 0.215, image: 'e3c44862-20f0-407c-9776-bcbbadf87229' },
  ankylosaurus: { h: 0.291, image: '8a8a2525-e97d-4505-8085-7958f8d36137' },
  pteranodon: { h: 0.458, image: '0b4b95c2-615a-45df-adaa-a63fbd039eb2' },
  spinosaurus: { h: 0.434, image: '0dd7eaf6-1caf-4579-9f42-340fa9f34c48' },
  allosaurus: { h: 0.337, image: '9b427a5c-8c38-457d-8b58-fab118780871' },
  giganotosaurus: { h: 0.304, image: 'cf75413c-6985-400e-9389-81d7007e5d91' },
  carnotaurus: { h: 0.449, image: '07ac345a-7b69-4f99-a3fd-84b4d08fcd80' },
  dilophosaurus: { h: 0.364, image: 'a850f783-f3ae-4bd7-abe2-649c890367d1' },
  deinonychus: { h: 0.387, from: 'Dromaeosaurus', image: '925f4b74-6f33-4572-bf8d-be0c6d0f0d12' },
  compsognathus: { h: 0.35, image: '44fdc1c0-7028-4c45-a890-6a31cd94c8e5' },
  gallimimus: { h: 0.503, from: 'Struthiomimus', image: '72d740f3-17f2-460f-b04b-fa9bb6b3e00f' },
  oviraptor: { h: 0.571, from: 'Anzu', image: '0de79605-b06b-4efe-8617-397fa715b59e' },
  therizinosaurus: { h: 0.591, from: 'Suzhousaurus', image: '583a0a23-e80b-48e8-bd9e-42b38d900177' },
  archaeopteryx: { h: 0.404, image: '5b18bbbd-516e-40ba-8f2a-3e77aad72230' },
  microraptor: { h: 0.692, image: '90bf7ae5-8653-4dbf-ae36-8854ac711dab' },
  argentinosaurus: { h: 0.302, from: 'Neuquensaurus', image: '3e760e91-893b-4def-88ac-492e0ab22319' },
  apatosaurus: { h: 0.292, image: '0a53dee8-ea6a-44f9-95b1-d142846110cd' },
  iguanodon: { h: 0.413, image: '0fd97fa9-7d64-4a36-b713-a72e073866f7' },
  parasaurolophus: { h: 0.426, image: 'ef954cac-604a-4e1f-9b8d-bd92bf3cc3f6' },
  maiasaura: { h: 0.388, image: 'e564cbd6-352d-4bb4-804f-697f6e5c4f87' },
  pachycephalosaurus: { h: 0.318, from: 'Hypsilophodon', image: '99794ff6-9199-47c8-88a4-8054c5a749a8' },
  protoceratops: { h: 0.419, image: '0848cef8-8984-4dab-aae3-fc06334c1f9a' },
  plateosaurus: { h: 0.301, image: '23027ce7-713d-4c28-97e2-aec0219266df' },
  mosasaurus: { h: 0.241, from: { sv: 'en annan mosasaurie', en: 'another mosasaur' }, image: '7cebc9af-3379-4c7a-9276-d23c67b50984' },
  plesiosaurus: { h: 0.246, from: 'Tuarangisaurus', image: 'd3a6f6eb-1b95-4d5f-9c3b-99d8b271911a' },
  coelophysis: { h: 0.393, image: '13cd74e3-5ced-4411-a39a-8f0a0feb428b' },
  herrerasaurus: { h: 0.312, image: '3d1b4e68-f523-47c2-8945-c701a5e5d40f' },
  eoraptor: { h: 0.299, from: 'Guaibasaurus', image: 'b6d2f753-f0e0-4b31-9f35-19412d6f33e0' },
  ceratosaurus: { h: 0.364, image: '4d7d38eb-0973-4bac-b7c7-99e63c40fe82' },
  kentrosaurus: { h: 0.362, from: 'Huayangosaurus', image: 'c24ebf93-5b97-4344-a8c5-d7db51323afa' },
  ichthyosaurus: { h: 0.351, image: '8d7843dd-3f6d-476c-83ed-961610c4d1ef' },
  baryonyx: { h: 0.33, from: 'Cristatusaurus', image: '2aa3ad0e-5026-436b-9998-f08d588d37c8' },
  styracosaurus: { h: 0.527, image: 'b5131da6-f158-46bd-812d-5cda4a0a2254' },
  edmontosaurus: { h: 0.337, image: 'b077bbf7-1d16-4ce2-a54d-05d9aeb37543' },
  quetzalcoatlus: { h: 0.458, from: 'Pteranodon', image: '0b4b95c2-615a-45df-adaa-a63fbd039eb2' },
  shonisaurus: { h: 0.248, image: '37684912-714b-473e-9aba-5d48add6c8da' },
  cryolophosaurus: { h: 0.495, image: '6655838b-ba6a-4889-92f4-879444d1b931' },
  anurognathus: { h: 0.706 },
  liopleurodon: { h: 0.32, image: 'e9040105-d131-40ed-acfb-7399a9771669' },
  amargasaurus: { h: 0.33, from: 'Bajadasaurus', image: 'c9978e53-9f35-48cb-9cad-a37602a60dc4' },
  ouranosaurus: { h: 0.372, image: '2d16ee00-8793-4c02-8208-94ed13b35dfe' },
  deinocheirus: { h: 0.434, image: '79676d45-ee23-469a-be96-2d79acfe6dcb' },
  psittacosaurus: { h: 0.514, image: '79ebd00e-2745-4b89-840a-641e62fe3341' },
  borealopelta: { h: 0.281, from: 'Europelta', image: '9fc1ef9e-509c-4ba4-8809-11de1b7505aa' },
  corythosaurus: { h: 0.473, image: '9f34bd6e-160b-4efc-91fd-d269441dd544' },
  tanystropheus: { h: 0.094, image: '2a60cfcf-6b46-42d1-9914-4eb9904ad9d2' },
  cartorhynchus: { h: 0.428, image: '59c50f5f-6c0f-4725-8d97-1e951cf96391' },
  heterodontosaurus: { h: 0.326, from: 'Laquintasaura', image: '1e8f0d85-cecf-49e9-8a3f-876d96b2929f' },
  scelidosaurus: { h: 0.244, from: 'Gargoyleosaurus', image: '4dce0a55-264e-46d9-9404-d79260da57c4' },
  shunosaurus: { h: 0.274, from: 'Cetiosaurus', image: '2aef7918-8f7a-4b62-82e3-e88b8969d4a5' },
  miragaia: { h: 0.362, from: 'Huayangosaurus', image: 'c24ebf93-5b97-4344-a8c5-d7db51323afa' },
  monolophosaurus: { h: 0.421, image: 'f6a21095-26cf-4a32-8943-832fdcf34783' },
  'yi-qi': { h: 0.745 },
  epidexipteryx: { h: 0.793, image: 'c1e18ba4-2b9c-46a8-9e6d-4082fe3d61f6' },
  kunpengopterus: { h: 0.711 },
  pachyrhinosaurus: { h: 0.484, from: 'Centrosaurus', image: '141e2aa7-d6a2-4b28-a347-322f7fbe5f9c' },
  archelon: { h: 0.617, image: '84447dd6-0a90-44ac-96d6-8668be2709a4' },
  einiosaurus: { h: 0.435, from: 'Centrosaurus', image: '141e2aa7-d6a2-4b28-a347-322f7fbe5f9c' },
  kosmoceratops: { h: 0.43, from: 'Spiclypeus', image: 'e7872d91-5ebb-4647-8686-7cb77a41a86f' },
  pterodaustro: { h: 0.458, from: 'Pteranodon', image: '0b4b95c2-615a-45df-adaa-a63fbd039eb2' },
  nyctosaurus: { h: 0.71 },
  caudipteryx: { h: 0.674, from: 'Luoyanggia', image: 'f8df3f09-64ed-4982-8b96-ffc4996c22d1' },
  mononykus: { h: 0.643, from: 'Shuvuuia', image: 'e175b06d-60c1-4d0b-8596-fd2543738d19' },
  hesperornis: { h: 0.423, from: { sv: 'en lom, en fågel som lever i dag', en: 'a loon, a bird alive today' }, image: 'db5c0243-52bf-4a2b-a27c-0a0c34469522' },
  jakapil: { h: 0.216, from: 'Scutellosaurus', image: '9c95e2d1-bac4-4b61-a87f-22a34250acf1' },
};

export const sideOf = (d: Pick<Dino, 'id'>): Side => SIDES[d.id]!;
export const sideSrc = (id: string): string => `img/side/${id}.svg`;
