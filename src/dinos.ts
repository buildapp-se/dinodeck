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
  /** What is known about this animal's colour and from what, or that the picture is a guess. Replaces the general colour line. */
  colourText?: L;
  /** Moved into colourText. Remove together with the line in src/main.ts that shows it. */
  colourFact?: L;
  source: { label: string; url: string };
  /** A museum, university or paper about the animal, beside an encyclopedia. */
  source2?: { label: string; url: string };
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
    colourText: {
      sv: 'Avtryck i sten visar att huden hade små fjäll. Men stenen visar inte vilken färg fjällen hade, så färgen i bilden är en gissning.',
      en: 'Prints in rock show that its skin had small scales. But the rock does not show what colour the scales were, so the colour in the picture is a guess.',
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
      sv: 'Munnen på Triceratops slutade i en näbb som klippte av sega växter, och längre in satt hundratals tänder som klippte sönder maten som en sax. Hornen och kragen användes troligen både till försvar och för att visa upp sig för andra Triceratops.',
      en: 'The mouth of Triceratops ended in a beak that snipped off tough plants, and further in sat hundreds of teeth that sliced up the food like scissors. The horns and frill were probably used both for defence and for showing off to other Triceratops.',
    },
    facts: [
      { sv: 'Huvudet kunde bli över två meter långt. Få landdjur har haft ett större.', en: 'Its head could be over two metres long. Few land animals have had a bigger one.' },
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
      sv: 'Forskare har undersökt innerörat, den del av örat som sitter inne i skallen. De tror att Triceratops var bra på att höra djupa ljud, kanske från långt håll. Kanske ropade den djupt själv också.',
      en: 'Scientists have studied its inner ear, the part of the ear inside the skull. They think Triceratops was good at hearing deep sounds, perhaps from far away. Maybe it called in a deep voice too.',
    },
    starter: true,
    colour: 'relatives',
    colourText: {
      sv: 'Vi vet inte vilken färg Triceratops hade. Den lilla släktingen Psittacosaurus var troligen brun, med ljusare mage än rygg. Därför är Triceratops i bilden också ljusare på magen.',
      en: 'We do not know what colour Triceratops was. Its small relative Psittacosaurus was probably brown, with a belly paler than its back. That is why the Triceratops in the picture has a paler belly too.',
    },
    source: NHM('triceratops'),
    source2: { label: 'Sakagami & Kawabe 2020, PeerJ', url: 'https://doi.org/10.7717/peerj.9888' },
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
      sv: 'Stegosaurus gick på fyra ben och bar huvudet lågt, nära marken där den åt. Plattorna på ryggen satt i två rader. Forskare tror att de användes för att visa upp sig och kanske för att hålla lagom kroppsvärme. Svanstaggarna var ett vapen: man har hittat ett ben från en Allosaurus med ett hål som passar en tagg.',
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
      sv: 'Hos en annan dinosaurie med pansar, Pinacosaurus, har forskare hittat struphuvudet. Det är den del av halsen som hjälper till att göra ljud. Hos Stegosaurus har ingen hittat det, så den gåtan är inte löst än.',
      en: 'In another armoured dinosaur, Pinacosaurus, scientists have found the voice box. That is the part of the throat that helps make sounds. Nobody has found one in Stegosaurus, so that mystery is not solved yet.',
    },
    starter: true,
    colour: 'guess',
    colourText: {
      sv: 'Ingen har hittat några spår av färg hos Stegosaurus. Om plattorna var till för att visa upp sig kan de ha haft starka färger, men det är en gissning.',
      en: 'Nobody has found any traces of colour in Stegosaurus. If the plates were for showing off they may have been brightly coloured, but that is a guess.',
    },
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
      { sv: 'Ett ben i överarmen var så långt att forskaren som grävde fram det trodde att det var ett lårben.', en: 'One upper arm bone was so long that the scientist who dug it up thought it was a thigh bone.' },
      { sv: 'Den hade en hög båge av ben ovanpå nosen.', en: 'It had a tall arch of bone on top of its snout.' },
      { sv: 'Den svalde bladen hela, utan att tugga.', en: 'It swallowed leaves whole, without chewing.' },
    ],
    sound: {
      sv: 'Elefanter kan brumma så djupt att människor inte hör det. Forskare tror att jättestora dinosaurier hörde djupa ljud bäst. Kanske brummade Brachiosaurus också.',
      en: 'Elephants can rumble so deeply that people cannot hear it. Scientists think giant dinosaurs heard deep sounds best. Maybe Brachiosaurus rumbled too.',
    },
    starter: true,
    colour: 'guess',
    colourText: {
      sv: 'Hos andra långhalsar har man hittat avtryck av små fjäll som låg tätt intill varandra. Någon färg syns inte i dem. Färgen i bilden är därför en gissning.',
      en: 'Prints of small scales lying side by side have been found from other long-necked dinosaurs. They do not show any colour. So the colour in the picture is a guess.',
    },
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
      sv: 'En liten, snabb köttätare med fjädrar. I filmer är den alldeles för stor.',
      en: 'A small, fast meat-eater with feathers. In films it is far too big.',
    },
    long: {
      sv: 'På ett armben har forskare hittat små knölar där fjädrar satt fast. De tror att fjädrar täckte nästan hela kroppen. På varje fot satt en stor, böjd klo som hölls uppe från marken. Den kunde inte flyga, men den är nära släkt med fåglarna.',
      en: 'On one arm bone scientists have found small bumps where feathers were attached. They think feathers covered almost all of its body. Each foot had a large, curved claw held up off the ground. It could not fly, but it is a close relative of birds.',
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
      sv: 'Örat kan ha fångat upp ganska ljusa ljud, ungefär som hos en korp. En del forskare tror att Velociraptor också lät ganska ljust.',
      en: 'Its ear may have picked up quite high sounds, much like a raven. Some scientists think Velociraptor made quite high sounds too.',
    },
    starter: true,
    colour: 'relatives',
    colourText: {
      sv: 'Ingen har hittat färgen hos Velociraptor. Men två släktingar ger ledtrådar: Microraptor var svart och glänsande, och Sinornithosaurus hade troligen både svarta och rostbruna fjädrar. Den sandbruna kroppen i bilden är en gissning.',
      en: 'Nobody has found the colour of Velociraptor. But two relatives give us clues: Microraptor was black and shiny, and Sinornithosaurus probably had both black and rusty brown feathers. The sandy body in the picture is a guess.',
    },
    source: NHM('velociraptor'),
    source2: { label: 'King m.fl. 2020, Journal of Anatomy', url: 'https://doi.org/10.1111/joa.13253' },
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
      sv: 'En av de längsta dinosaurierna, med jättelång hals och ännu längre svans.',
      en: 'One of the longest dinosaurs, with a very long neck and an even longer tail.',
    },
    long: {
      sv: 'Diplodocus var lång men ganska smal för sin storlek. Tänderna satt bara längst fram i munnen och såg ut som pennor. Med dem repade den blad från grenar, som när du drar en kvist genom fingrarna.',
      en: 'Diplodocus was long but quite slim for its size. Its teeth sat only at the front of its mouth and looked like pencils. It used them to strip leaves from branches, like pulling a twig through your fingers.',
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
      sv: 'Kanske smällde svansen som en piska. Då hördes den långt bort. Men andra forskare har räknat på saken och tror inte att den var tillräckligt snabb.',
      en: 'Its tail may have cracked like a whip. Then it could be heard from far away. But other scientists have done the maths and do not think it was fast enough.',
    },
    starter: true,
    colour: 'guess',
    colourText: {
      sv: 'I huden från unga djur har forskare hittat något som kan vara färgkorn, pyttesmå korn som ger färg. De tror att huden var brun eller mörk, kanske med prickar. Andra forskare tycker att det är för osäkert, så bilden är en gissning.',
      en: 'In skin from young animals scientists have found what may be colour grains, tiny grains that give colour. They think the skin was brown or dark, maybe with speckles. Other scientists think that is too uncertain, so the picture is a guess.',
    },
    colourDisputed: true,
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
      sv: 'Hos släktingen Pinacosaurus har forskare hittat struphuvudet, den del av halsen som hjälper till att göra ljud. De tror att den kunde ändra sina läten, ungefär som en fågel. Kanske kunde Ankylosaurus det också.',
      en: 'Scientists have found the voice box of its relative Pinacosaurus, the part of the throat that helps make sounds. They think it could change its calls, a bit like a bird. Maybe Ankylosaurus could too.',
    },
    starter: true,
    colour: 'relatives',
    colourText: {
      sv: 'Färgen hos Ankylosaurus är okänd. Men släktingen Borealopelta hittades med hud kvar. Den var troligen rödbrun med ljusare mage, och bilden har lånat idén därifrån.',
      en: 'The colour of Ankylosaurus is unknown. But its relative Borealopelta was found with skin still there. It was probably reddish brown with a paler belly, and the picture borrows the idea from that.',
    },
    source: NHM('ankylosaurus'),
    source2: { label: 'Yoshida m.fl. 2023, Communications Biology', url: 'https://doi.org/10.1038/s42003-023-04513-x' },
  },
  {
    id: 'pteranodon',
    name: 'Pteranodon',
    pronounce: { sv: 'te-RA-no-don', en: 'teh-RAN-oh-don' },
    meaning: { sv: 'Vinge utan tänder', en: 'Wing without teeth' },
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
      sv: 'Pteranodon hör till flygödlorna, en egen grupp som var släkt med dinosaurierna. Vingarna var gjorda av hud som spändes ut av ett enda mycket långt finger. På huvudet satt en lång kam. Hanarna var större och hade längre kam än honorna.',
      en: 'Pteranodon belongs to the pterosaurs, a separate group related to dinosaurs. Its wings were made of skin stretched out by one very long finger. Its head carried a long crest. Males were bigger and had a longer crest than females.',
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
      sv: 'Flygödlor hade långa tungben som kunde röra sig, precis som fåglar har. Med dem kunde de flytta på tungan. Om de också använde tungan till att låta vet ingen än.',
      en: 'Pterosaurs had long tongue bones that could move, just as birds do. That let them move their tongues about. Nobody knows yet whether they also used their tongues to make sounds.',
    },
    starter: true,
    colour: 'relatives',
    colourText: {
      sv: 'Ingen vet vilken färg Pteranodon hade. Hos en annan flygödla, Tupandactylus, har forskare hittat olika sorters färgkorn i kammen och i fjunet. Flygödlor kan alltså ha haft flera färger, men vilka det var är en gissning.',
      en: 'Nobody knows what colour Pteranodon was. In another pterosaur, Tupandactylus, scientists have found different kinds of colour grains in the crest and in the fuzz. So pterosaurs may have had several colours, but which ones is a guess.',
    },
    source: { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Pteranodon' },
    source2: { label: 'Hone m.fl. 2018, PeerJ', url: 'https://doi.org/10.7717/peerj.6031' },
  },
];
