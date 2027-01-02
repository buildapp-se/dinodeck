// Where each animal has been found, for the small world map on its page. One point per country the card names.
// Points are the best known find site, checked against the Paleobiology Database (paleobiodb.org, CC0) 2027-01-01.
// Today's map, so the page says "found", never "lived": the continents have moved since.

export type Country = 'US' | 'CA' | 'AR' | 'GB' | 'FR' | 'BE' | 'NL' | 'DE' | 'CH' | 'IT' | 'ES' | 'PT' | 'EG' | 'MA' | 'NE' | 'TZ' | 'ZA' | 'RU' | 'MN' | 'CN' | 'AQ';

/** [country, latitude, longitude] */
export type Place = readonly [Country, number, number];

export const PLACES: Record<string, readonly Place[]> = {
  'tyrannosaurus-rex': [['US', 47.6, -106.9], ['CA', 51.9, -113]],
  triceratops: [['US', 46, -104], ['CA', 51.9, -113]],
  stegosaurus: [['US', 38.5, -105.2], ['PT', 39.7, -8.8]],
  brachiosaurus: [['US', 39.1, -108.6]],
  velociraptor: [['MN', 44.1, 103.7], ['CN', 41.7, 106.7]],
  diplodocus: [['US', 41.9, -106]],
  ankylosaurus: [['US', 47.6, -107], ['CA', 51.9, -113]],
  pteranodon: [['US', 38.9, -100.5]],
  spinosaurus: [['EG', 28.4, 28.9], ['MA', 31.6, -4.4], ['NE', 17.5, 8]], // Niger: S. mirabilis, 2026, the region only
  allosaurus: [['US', 39.3, -110.7], ['PT', 39.9, -8.6]],
  giganotosaurus: [['AR', -39.3, -68.8]],
  carnotaurus: [['AR', -43, -68]],
  dilophosaurus: [['US', 36, -111.2]],
  deinonychus: [['US', 45.5, -109]],
  compsognathus: [['DE', 48.9, 11.7], ['FR', 43.8, 6.7]],
  gallimimus: [['MN', 43.5, 101]],
  oviraptor: [['MN', 44.1, 103.7]],
  therizinosaurus: [['MN', 43.5, 101]],
  archaeopteryx: [['DE', 48.9, 11]],
  microraptor: [['CN', 41.5, 120.4]],
  argentinosaurus: [['AR', -38.9, -69.2]],
  apatosaurus: [['US', 39.7, -105.2]],
  iguanodon: [['BE', 50.5, 3.7], ['GB', 50.7, -1.3], ['DE', 51.4, 8.6]],
  parasaurolophus: [['US', 36.4, -108.2], ['CA', 50.7, -111.5]],
  maiasaura: [['US', 47.8, -112.4]],
  pachycephalosaurus: [['US', 46, -105], ['CA', 50.7, -111.6]],
  protoceratops: [['MN', 44.1, 103.7], ['CN', 41.7, 106.7]],
  plateosaurus: [['DE', 48.1, 8.6], ['CH', 47.4, 8], ['FR', 46.7, 5.6]],
  mosasaurus: [['NL', 50.8, 5.7], ['US', 43.9, -99.5]],
  plesiosaurus: [['GB', 50.7, -2.9]],
  coelophysis: [['US', 36.3, -106.5]],
  herrerasaurus: [['AR', -30.1, -67.9]],
  eoraptor: [['AR', -30.1, -67.9]],
  ceratosaurus: [['US', 38.5, -105.2], ['PT', 39.2, -9.3]],
  kentrosaurus: [['TZ', -9.7, 39.2]],
  ichthyosaurus: [['GB', 50.7, -2.9], ['DE', 52.2, 10], ['BE', 49.7, 5.6], ['PT', 39.8, -9]],
  baryonyx: [['GB', 51.2, -0.4], ['ES', 42.1, -2.5]],
  styracosaurus: [['CA', 50.8, -111.5], ['US', 48.7, -112.7]],
  edmontosaurus: [['US', 46, -104], ['CA', 53.5, -113.5]],
  quetzalcoatlus: [['US', 29.3, -103.3]],
  shonisaurus: [['US', 38.9, -117.6]],
  cryolophosaurus: [['AQ', -84.3, 166.5]],
  anurognathus: [['DE', 48.9, 11]],
  liopleurodon: [['GB', 52.6, -0.2], ['FR', 50.7, 1.6], ['DE', 52.3, 8.5]],
  amargasaurus: [['AR', -39.6, -70.2]],
  ouranosaurus: [['NE', 16.8, 9.5]],
  deinocheirus: [['MN', 43.5, 101]],
  psittacosaurus: [['CN', 41.5, 120.4], ['MN', 45, 101.5], ['RU', 55.9, 87.9]],
  borealopelta: [['CA', 57, -111.5]],
  corythosaurus: [['CA', 50.8, -111.5]],
  tanystropheus: [['IT', 45.9, 8.9], ['CH', 46, 9]],
  cartorhynchus: [['CN', 31.6, 117.8]],
  heterodontosaurus: [['ZA', -30.6, 27.5]],
  scelidosaurus: [['GB', 50.7, -2.9]],
  shunosaurus: [['CN', 29.4, 104.8]],
  miragaia: [['PT', 39.3, -9.3]],
  monolophosaurus: [['CN', 44.8, 90]],
  'yi-qi': [['CN', 40.4, 119]],
  epidexipteryx: [['CN', 41.4, 119.3]],
  kunpengopterus: [['CN', 40.8, 119.8]],
  pachyrhinosaurus: [['CA', 55.1, -119.1], ['US', 69.8, -151.5]],
  archelon: [['US', 43.6, -102.9]],
  einiosaurus: [['US', 48.7, -112.8]],
  kosmoceratops: [['US', 37.5, -111.8]],
  pterodaustro: [['AR', -32.5, -66.9]],
  nyctosaurus: [['US', 38.9, -100.5]],
  caudipteryx: [['CN', 41.7, 120.8]],
  mononykus: [['MN', 43.5, 100.3]],
  hesperornis: [['US', 38.9, -100.6], ['CA', 49.2, -98], ['RU', 51.2, 45.4]],
  jakapil: [['AR', -39.6, -68.5]],
};

/** The size of img/world.svg: 0,82 units per degree of longitude, 1 per degree of latitude, from 180° W and 84° N. */
export const MAP_W = 295.2;
export const MAP_H = 174;

/** Where a place falls on the map, in per cent from its top left corner. */
export const onMap = (lat: number, lon: number): { x: number; y: number } => ({
  x: Math.round((1000 * (lon + 180) * 0.82) / MAP_W) / 10,
  y: Math.round((1000 * (84 - lat)) / MAP_H) / 10,
});
