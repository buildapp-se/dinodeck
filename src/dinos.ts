export type Lang = 'sv' | 'en';
export type L = Record<Lang, string>;

export type Group = 'dinosaur' | 'pterosaur' | 'marine';
export type Period = 'triassic' | 'jurassic' | 'cretaceous';
/** How much is known about the animal's colour: docs/research/dinosaur-colour.md, section 6. */
export type ColourEvidence = 'known' | 'relatives' | 'guess';
export type Diet = 'carnivore' | 'herbivore' | 'piscivore' | 'omnivore';

export interface Dino {
  /** kebab-case, also the image file name: public/img/<id>.webp */
  id: string;
  name: string;
  pronounce: L;
  meaning: L;
  group: Group;
  period: Period;
  /** Million years ago, oldest first. */
  fromMya: number;
  toMya: number;
  /** Body length in metres, or wingspan when `wingspan` is set. */
  lengthM: number;
  /** Ground to the highest point of the animal as its picture shows it (top to bottom of the pose for one that flies or swims). */
  heightM: number;
  wingspan?: true;
  weightKg: number;
  sizeLike: L;
  diet: Diet;
  found: L;
  /** One or two sentences a five-year-old follows when read aloud. */
  short: L;
  /** For the curious reader. */
  long: L;
  facts: L[];
  /** What researchers think it sounded like. Always phrased as uncertain. */
  sound: L;
  /** Open from the start; the rest are won in challenges. */
  starter: boolean;
  /** What the picture's colours rest on. Shown on the back of the card. */
  colour: ColourEvidence;
  /** Researchers disagree about the colour finding: one more line on the card. */
  colourDisputed?: true;
  /** What was actually found about this animal's colour, or a relative's. Meant to follow the colour line; no view shows it yet. */
  colourFact?: L;
  source: { label: string; url: string };
}

export const NHM = (slug: string) => ({
  label: 'Natural History Museum, London',
  url: `https://www.nhm.ac.uk/discover/dino-directory/${slug}.html`,
});

// Sizes and dates are rounded mid-range estimates: adult size varies between finds and
// between studies, so the cards say "about" in the UI.
export const STARTERS: Dino[] = [
  {
    id: 'tyrannosaurus-rex',
    name: 'Tyrannosaurus rex',
    pronounce: { sv: 'ty-rann-o-SAU-rus rex', en: 'tie-RAN-oh-SORE-us rex' },
    meaning: { sv: 'Tyrannödlornas kung', en: 'King of the tyrant lizards' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 68,
    toMya: 66,
    lengthM: 12,
    heightM: 4.5,
    weightKg: 8000,
    sizeLike: { sv: 'Lång som en buss', en: 'As long as a bus' },
    diet: 'carnivore',
    found: { sv: 'USA och Kanada', en: 'USA and Canada' },
    short: {
      sv: 'En av de största köttätarna som gått på land. Bettet var starkt nog att krossa ben.',
      en: 'One of the biggest meat-eaters ever to walk on land. Its bite was strong enough to crush bone.',
    },
    long: {
      sv: 'Tyrannosaurus rex levde alldeles i slutet av dinosauriernas tid. Den gick på två kraftiga bakben med kroppen vågrätt och svansen rakt ut som motvikt. Armarna var korta men starka och hade två fingrar var. Den hade mycket bra luktsinne och ögon som såg rakt fram.',
      en: 'Tyrannosaurus rex lived at the very end of the age of dinosaurs. It walked on two strong back legs with its body level and its tail held straight out for balance. Its arms were short but strong, with two fingers each. It had an excellent sense of smell and eyes that faced forward.',
    },
    facts: [
      { sv: 'Tänderna kunde bli lika långa som en banan.', en: 'Its teeth could be as long as a banana.' },
      {
        sv: 'Det är kortare tid mellan T. rex och oss än mellan T. rex och Stegosaurus.',
        en: 'It lived closer in time to us than to Stegosaurus.',
      },
      {
        sv: 'Den svalde bitar av ben. Det vet forskare, för bitarna finns kvar i dess förstenade bajs.',
        en: 'It swallowed pieces of bone. Scientists know this because the pieces are still there in its fossil poo.',
      },
    ],
    sound: {
      sv: 'Forskare tror inte att den röt som på film. Kanske gjorde den djupa, mullrande ljud med stängd mun, ungefär som en krokodil eller en struts.',
      en: 'Scientists do not think it roared like in the movies. It may have made deep, rumbling sounds with its mouth closed, a bit like a crocodile or an ostrich.',
    },
    starter: true,
    colour: 'guess',
    colourFact: {
      sv: 'Avtryck av huden visar små fjäll, men inte vilken färg de hade.',
      en: 'Prints of its skin show small scales, but not what colour they were.',
    },
    source: NHM('tyrannosaurus'),
  },
  {
    id: 'triceratops',
    name: 'Triceratops',
    pronounce: { sv: 'tri-SE-ra-tops', en: 'try-SERRA-tops' },
    meaning: { sv: 'Ansikte med tre horn', en: 'Three-horned face' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 68,
    toMya: 66,
    lengthM: 9,
    heightM: 3,
    weightKg: 6000,
    sizeLike: { sv: 'Tung som en elefant', en: 'As heavy as an elephant' },
    diet: 'herbivore',
    found: { sv: 'USA och Kanada', en: 'USA and Canada' },
    short: {
      sv: 'En växtätare med tre horn och en stor benkrage. Den levde samtidigt som Tyrannosaurus rex.',
      en: 'A plant-eater with three horns and a big bony frill. It lived at the same time as Tyrannosaurus rex.',
    },
    long: {
      sv: 'Triceratops hade ett av de största huvudena hos något landdjur. Munnen slutade i en näbb som klippte av sega växter, och längre in satt hundratals tänder som klippte sönder maten som en sax. Hornen och kragen användes troligen både till försvar och för att visa upp sig för andra Triceratops.',
      en: 'Triceratops had one of the largest heads of any land animal. Its mouth ended in a beak that snipped off tough plants, and further in sat hundreds of teeth that sliced up the food like scissors. The horns and frill were probably used both for defence and for showing off to other Triceratops.',
    },
    facts: [
      { sv: 'Huvudet kunde bli över två meter långt.', en: 'Its head could be over two metres long.' },
      {
        sv: 'Forskare har hittat bitmärken från Tyrannosaurus på Triceratops-ben.',
        en: 'Scientists have found Tyrannosaurus bite marks on Triceratops bones.',
      },
      {
        sv: 'Den som först undersökte hornen trodde att de kom från en jättestor bisonoxe.',
        en: 'The first scientist to study its horns thought they came from a giant bison.',
      },
    ],
    sound: {
      sv: 'Ingen vet säkert. Forskare som har undersökt innerörat tror att Triceratops var bra på att höra djupa ljud. Kanske lät den djupt själv också.',
      en: 'Nobody knows for sure. Scientists who studied its inner ear think Triceratops was good at hearing deep sounds. Maybe its own voice was deep too.',
    },
    starter: true,
    colour: 'relatives',
    colourFact: {
      sv: 'En liten släkting, Psittacosaurus, var troligen brun och ljusare på magen än på ryggen.',
      en: 'A small relative, Psittacosaurus, was probably brown, with a belly paler than its back.',
    },
    source: NHM('triceratops'),
  },
  {
    id: 'stegosaurus',
    name: 'Stegosaurus',
    pronounce: { sv: 'ste-go-SAU-rus', en: 'STEG-oh-SORE-us' },
    meaning: { sv: 'Taködla', en: 'Roof lizard' },
    group: 'dinosaur',
    period: 'jurassic',
    fromMya: 155,
    toMya: 145,
    lengthM: 9,
    heightM: 4,
    weightKg: 5000,
    sizeLike: { sv: 'Nästan lika lång som en buss', en: 'Almost as long as a bus' },
    diet: 'herbivore',
    found: { sv: 'USA och Portugal', en: 'USA and Portugal' },
    short: {
      sv: 'En växtätare med stora plattor längs ryggen och fyra vassa taggar på svansen.',
      en: 'A plant-eater with big plates along its back and four sharp spikes on its tail.',
    },
    long: {
      sv: 'Stegosaurus gick på fyra ben och bar huvudet lågt, nära marken där den betade. Plattorna på ryggen satt i två rader. Forskare tror att de användes för att visa upp sig och kanske för att hålla lagom kroppsvärme. Svanstaggarna var ett vapen: man har hittat ett ben från en Allosaurus med ett hål som passar en tagg.',
      en: 'Stegosaurus walked on four legs and carried its head low, close to the ground where it fed. The plates on its back sat in two rows. Scientists think they were used for display and maybe to help control body heat. The tail spikes were a weapon: an Allosaurus bone has been found with a hole that matches a spike.',
    },
    facts: [
      { sv: 'Hjärnan var ungefär lika stor som en lime.', en: 'Its brain was about the size of a lime.' },
      {
        sv: 'Först trodde man att plattorna låg platt på ryggen, som på ett tak. Därför heter den taködla.',
        en: 'At first people thought the plates lay flat on its back, like on a roof. That is why its name means roof lizard.',
      },
      { sv: 'De största plattorna var över en halv meter höga.', en: 'The biggest plates were over half a metre tall.' },
    ],
    sound: {
      sv: 'Hur Stegosaurus lät är fortfarande en gåta.',
      en: 'What Stegosaurus sounded like is still a mystery.',
    },
    starter: true,
    colour: 'guess',
    source: NHM('stegosaurus'),
  },
  {
    id: 'brachiosaurus',
    name: 'Brachiosaurus',
    pronounce: { sv: 'bra-ki-o-SAU-rus', en: 'BRAK-ee-oh-SORE-us' },
    meaning: { sv: 'Armödla', en: 'Arm lizard' },
    group: 'dinosaur',
    period: 'jurassic',
    fromMya: 154,
    toMya: 150,
    lengthM: 22,
    heightM: 12,
    weightKg: 40000,
    sizeLike: { sv: 'Hög som ett fyravåningshus', en: 'As tall as a four-storey building' },
    diet: 'herbivore',
    found: { sv: 'USA', en: 'USA' },
    short: {
      sv: 'En jättelik växtätare med lång hals som nådde upp till trädtopparna.',
      en: 'A giant plant-eater with a long neck that reached up to the treetops.',
    },
    long: {
      sv: 'Brachiosaurus hade längre framben än bakben, så ryggen lutade nedåt som på en giraff. Det är därför den heter armödla. Med halsen rakt upp kunde den äta blad så högt uppe att få andra djur nådde dem. Den behövde äta enorma mängder växter varje dag.',
      en: "Brachiosaurus had longer front legs than back legs, so its back sloped down like a giraffe's. That is why its name means arm lizard. With its neck held up it could eat leaves so high up that few other animals could reach them. It needed to eat huge amounts of plants every day.",
    },
    facts: [
      { sv: 'Den vägde ungefär lika mycket som sex elefanter.', en: 'It weighed about as much as six elephants.' },
      { sv: 'Den hade en hög båge av ben ovanpå nosen.', en: 'It had a tall arch of bone on top of its snout.' },
      { sv: 'Den svalde bladen hela, utan att tugga.', en: 'It swallowed leaves whole, without chewing.' },
    ],
    sound: {
      sv: 'Ingen vet säkert. Elefanter kan brumma så djupt att människor inte hör det. Forskare tror att jättestora dinosaurier hörde djupa ljud bäst, så kanske brummade Brachiosaurus också.',
      en: 'Nobody knows for sure. Elephants can rumble so deeply that people cannot hear it. Scientists think giant dinosaurs heard deep sounds best, so maybe Brachiosaurus rumbled too.',
    },
    starter: true,
    colour: 'guess',
    source: NHM('brachiosaurus'),
  },
  {
    id: 'velociraptor',
    name: 'Velociraptor',
    pronounce: { sv: 've-lo-si-RAP-tor', en: 'vel-OSS-ee-rap-tor' },
    meaning: { sv: 'Snabb rövare', en: 'Swift thief' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 75,
    toMya: 71,
    lengthM: 2,
    heightM: 0.7,
    weightKg: 15,
    sizeLike: { sv: 'Stor som en kalkon', en: 'The size of a turkey' },
    diet: 'carnivore',
    found: { sv: 'Mongoliet och Kina', en: 'Mongolia and China' },
    short: {
      sv: 'En liten, snabb köttätare med fjädrar. Den var inte större än en kalkon.',
      en: 'A small, fast meat-eater with feathers. It was no bigger than a turkey.',
    },
    long: {
      sv: 'Velociraptor var mycket mindre än i filmerna och hade fjädrar. Det vet forskare eftersom man hittat fästen för fjädrar på ett armben. De tror att fjädrar täckte nästan hela kroppen. På varje fot satt en stor, böjd klo som hölls uppe från marken. Den kunde inte flyga, men den är nära släkt med fåglarna.',
      en: 'Velociraptor was much smaller than in the movies and had feathers. Scientists know this because they found the marks where feathers attached on an arm bone. They think feathers covered almost all of its body. Each foot had a large, curved claw held up off the ground. It could not fly, but it is a close relative of birds.',
    },
    facts: [
      {
        sv: 'Ett berömt fossil visar en Velociraptor mitt i en strid med en Protoceratops.',
        en: 'One famous fossil shows a Velociraptor in the middle of a fight with a Protoceratops.',
      },
      { sv: 'Den levde i en öken med sanddyner.', en: 'It lived in a desert full of sand dunes.' },
      {
        sv: 'En Velociraptor hade en benbit från en flygödla i magen när den dog.',
        en: 'One Velociraptor had a bone from a flying reptile in its stomach when it died.',
      },
    ],
    sound: {
      sv: 'Ingen vet hur den lät. Men forskare har undersökt örat och tror att Velociraptor kunde höra ganska ljusa ljud.',
      en: 'Nobody knows what it sounded like. But scientists have studied its ear and think Velociraptor could hear quite high sounds.',
    },
    starter: true,
    colour: 'relatives',
    colourFact: {
      sv: 'Släktingen Microraptor var svart och glänsande. En annan släkting hade troligen både svarta och rostbruna fjädrar.',
      en: 'Its relative Microraptor was black and shiny. Another relative probably had both black and rusty brown feathers.',
    },
    source: NHM('velociraptor'),
  },
  {
    id: 'diplodocus',
    name: 'Diplodocus',
    pronounce: { sv: 'di-PLO-do-kus', en: 'dip-LOD-oh-kus' },
    meaning: { sv: 'Dubbel balk', en: 'Double beam' },
    group: 'dinosaur',
    period: 'jurassic',
    fromMya: 154,
    toMya: 152,
    lengthM: 26,
    heightM: 5,
    weightKg: 15000,
    sizeLike: { sv: 'Lång som två bussar', en: 'As long as two buses' },
    diet: 'herbivore',
    found: { sv: 'USA', en: 'USA' },
    short: {
      sv: 'En av de längsta dinosaurierna, med jättelång hals och en svans som en piska.',
      en: 'One of the longest dinosaurs, with a very long neck and a tail like a whip.',
    },
    long: {
      sv: 'Diplodocus var lång men ganska smal för sin storlek. Svansen var längre än halsen och blev tunn som en piska längst ut. Tänderna satt bara längst fram i munnen och såg ut som pennor. Med dem repade den blad från grenar.',
      en: 'Diplodocus was long but quite slim for its size. Its tail was longer than its neck and thinned out like a whip at the end. Its teeth sat only at the front of its mouth and looked like pencils. It used them to strip leaves from branches.',
    },
    facts: [
      { sv: 'Svansen hade omkring 80 ben.', en: 'Its tail had around 80 bones.' },
      {
        sv: 'Forskare har räknat ut att spetsen på en sådan svans kunde svepa fram i ungefär 100 kilometer i timmen. Så fort kör bilar på stora vägar.',
        en: 'Scientists have worked out that the tip of a tail like this could sweep along at about 100 kilometres an hour. That is as fast as cars drive on big roads.',
      },
      { sv: 'Den bytte ut sina tänder ungefär en gång i månaden.', en: 'It replaced its teeth about once a month.' },
    ],
    sound: {
      sv: 'Ingen vet hur rösten lät. Kanske smällde svansen som en piska, men forskarna är inte överens om det.',
      en: 'Nobody knows what its voice was like. Its tail may have cracked like a whip, but scientists do not agree about that.',
    },
    starter: true,
    colour: 'guess',
    colourDisputed: true,
    colourFact: {
      sv: 'Forskare har hittat något som kan vara färgkorn i huden på unga djur. Andra forskare tycker att det är för osäkert.',
      en: 'Scientists have found what may be colour grains in the skin of young animals. Other scientists think it is too uncertain.',
    },
    source: NHM('diplodocus'),
  },
  {
    id: 'ankylosaurus',
    name: 'Ankylosaurus',
    pronounce: { sv: 'an-ky-lo-SAU-rus', en: 'an-KIE-loh-SORE-us' },
    meaning: { sv: 'Sammanvuxen ödla', en: 'Fused lizard' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 68,
    toMya: 66,
    lengthM: 7,
    heightM: 1.8,
    weightKg: 6000,
    sizeLike: { sv: 'Bred och låg som en stridsvagn', en: 'Wide and low like a tank' },
    diet: 'herbivore',
    found: { sv: 'USA och Kanada', en: 'USA and Canada' },
    short: {
      sv: 'En växtätare med pansar över hela ryggen och en tung klubba på svansen.',
      en: 'A plant-eater with armour all over its back and a heavy club on its tail.',
    },
    long: {
      sv: 'Ankylosaurus var täckt av benplattor som satt i huden. Exakt hur de satt vet ingen, för plattorna hade lossnat från skelettet när man hittade dem. Svansklubban var gjord av ben som vuxit ihop. Ett slag från den kunde troligen knäcka benen på en angripare. Den gick lågt på fyra korta ben och åt växter nära marken.',
      en: "Ankylosaurus was covered in bony plates set in its skin. Nobody knows exactly how they were arranged, because the plates had come loose from the skeleton when they were found. The tail club was made of bones that had grown together. A swing from it could probably break an attacker's legs. It walked low on four short legs and ate plants near the ground.",
    },
    facts: [
      { sv: 'Den var en av de största pansardinosaurierna.', en: 'It was one of the biggest ankylosaurs, the dinosaurs with armour like a tank.' },
      { sv: 'Svansklubban kunde väga lika mycket som ett barn.', en: 'Its tail club could weigh as much as a child.' },
      {
        sv: 'Den behövde äta ungefär 60 kilo växter om dagen. Det är ungefär lika mycket som en elefant äter.',
        en: 'It needed to eat about 60 kilos of plants a day. That is about as much as an elephant eats.',
      },
    ],
    sound: {
      sv: 'Ingen vet säkert. Hos en släkting har forskare hittat struphuvudet, den del av halsen som hjälper till att göra ljud. De tror att släktingen kanske kunde ändra sina läten ungefär som en fågel.',
      en: 'Nobody knows for sure. Scientists have found the voice box of one of its relatives, the part of the throat that helps make sounds. They think the relative may have been able to change its calls a bit like a bird.',
    },
    starter: true,
    colour: 'relatives',
    colourFact: {
      sv: 'Släktingen Borealopelta var troligen rödbrun, med ljusare mage.',
      en: 'Its relative Borealopelta was probably reddish brown, with a paler belly.',
    },
    source: NHM('ankylosaurus'),
  },
  {
    id: 'pteranodon',
    name: 'Pteranodon',
    pronounce: { sv: 'te-RA-no-don', en: 'teh-RAN-oh-don' },
    meaning: { sv: 'Tandlös vinge', en: 'Toothless wing' },
    group: 'pterosaur',
    period: 'cretaceous',
    fromMya: 86,
    toMya: 84,
    lengthM: 6,
    heightM: 4,
    wingspan: true,
    weightKg: 25,
    sizeLike: { sv: 'Vingar bredare än en bil är lång', en: 'Wings wider than a car is long' },
    diet: 'piscivore',
    found: { sv: 'USA', en: 'USA' },
    short: {
      sv: 'En flygödla som fångade fisk över havet. Den var ingen dinosaurie, men levde samtidigt som dinosaurierna.',
      en: 'A flying reptile that caught fish over the sea. It was not a dinosaur, but it lived alongside them.',
    },
    long: {
      sv: 'Pteranodon hör till flygödlorna, en egen grupp som var släkt med dinosaurierna. Vingarna var gjorda av hud som spändes ut av ett enda mycket långt finger. Näbben saknade tänder, och på huvudet satt en lång kam. Hanarna var större och hade längre kam än honorna.',
      en: 'Pteranodon belongs to the pterosaurs, a separate group related to dinosaurs. Its wings were made of skin stretched out by one very long finger. Its beak had no teeth, and its head carried a long crest. Males were bigger and had a longer crest than females.',
    },
    facts: [
      {
        sv: 'Man har hittat ett halsben från en Pteranodon med en hajtand fastkilad intill. En haj hade bitit den.',
        en: 'A neck bone from a Pteranodon has been found with a shark tooth wedged against it. A shark had bitten it.',
      },
      { sv: 'Man har hittat fiskben i magen på en Pteranodon.', en: 'Fish bones have been found in the stomach of a Pteranodon.' },
      {
        sv: 'Fossilen hittas mitt i USA, där det en gång låg ett hav.',
        en: 'Its fossils are found in the middle of the USA, where there was once a sea.',
      },
    ],
    sound: {
      sv: 'Ingen vet om Pteranodon skrek över havet som en mås.',
      en: 'Nobody knows whether Pteranodon screeched over the sea like a gull.',
    },
    starter: true,
    colour: 'relatives',
    colourFact: {
      sv: 'Hos en annan flygödla fanns det färgkorn i kammen. Vilken färg det blev vet ingen.',
      en: 'Another pterosaur had colour grains in its crest. Nobody knows what colour they made.',
    },
    source: { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Pteranodon' },
  },
];
