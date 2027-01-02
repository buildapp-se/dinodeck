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
  /** The name comes from a place or a person, and does not mean anything by itself. */
  named?: true;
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
}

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
      sv: 'En av de största köttätarna som gått på land. Inget annat landdjur har bitit hårdare, tror forskare.',
      en: 'One of the biggest meat-eaters ever to walk on land. Scientists think no other land animal has bitten harder.',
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
        sv: 'I dess förstenade bajs finns små benbitar kvar. Så vet forskare att den svalde ben.',
        en: 'There are still small bits of bone in its fossil poo. That is how scientists know it swallowed bones.',
      },
    ],
    sound: {
      sv: 'Nog inte vrål, som på film. Kanske djupa, mullrande ljud med stängd mun, som en struts kan göra.',
      en: 'Probably not roars, as in films. Maybe deep, rumbling sounds with its mouth closed, as an ostrich can make.',
    },
    starter: true,
    colour: 'guess',
    colourText: {
      sv: 'Avtryck i sten visar små fjäll, men inte vilken färg de hade. Det bruna är en gissning: bland träd är en fläckig jägare svår att se.',
      en: 'Prints in stone show small scales, but not their colour. The brown is a guess: among trees a blotchy hunter is hard to see.',
    },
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
      sv: 'Munnen slutade i en näbb som klippte av sega stjälkar. Längre in satt hundratals tänder som skar sönder maten som en sax. Kragen och hornen användes troligen både till försvar och för att visa upp sig för andra Triceratops.',
      en: 'Its mouth ended in a beak that snipped off tough stems. Further in sat hundreds of teeth that sliced up the food like scissors. The frill and the horns were probably used both for defence and for showing off to other Triceratops.',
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
      sv: 'Örat var bra på djupa ljud, tror forskare, och sådana hörs långt. Kanske ropade Triceratops djupt själv också.',
      en: 'Scientists think its ears were good at deep sounds, which carry far. Maybe Triceratops called in a deep voice too.',
    },
    starter: true,
    colour: 'relatives',
    colourText: {
      sv: 'Den lilla släktingen Psittacosaurus hade troligen ljusare mage än rygg, och det har bilden också. Kragens fläckar är en gissning: de kan ha varit till för att visa upp.',
      en: 'Its little relative Psittacosaurus probably had a paler belly than back, and so does the picture. The spots on the frill are a guess: they may have been for showing off.',
    },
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
      sv: 'Stegosaurus gick på fyra ben och bar huvudet lågt. Plattorna satt i två rader. Forskare tror att de användes för att visa upp sig och kanske för att hålla lagom kroppsvärme. Svanstaggarna var ett vapen: man har hittat ett ben från en Allosaurus med ett hål som passar en tagg.',
      en: 'Stegosaurus walked on four legs and carried its head low. The plates sat in two rows. Scientists think they were used for display and maybe to help control body heat. The tail spikes were a weapon: an Allosaurus bone has been found with a hole that matches a spike.',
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
      sv: 'Stora djur har ofta djup röst. Kanske brummade Stegosaurus med stängd mun, ungefär som en krokodil mullrar.',
      en: 'Big animals often have deep voices. Maybe Stegosaurus hummed with its mouth closed, rather as a crocodile rumbles.',
    },
    starter: true,
    colour: 'guess',
    colourText: {
      sv: 'Plattorna syntes på långt håll, så bilden har gett dem en stark röd färg. Det är en gissning. Den gröna kroppen passar bland växterna.',
      en: 'The plates could be seen from far away, so the picture gives them a strong red colour. That is a guess. The green body fits in among the plants.',
    },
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
      sv: 'Brachiosaurus hade längre framben än bakben, så ryggen lutade nedåt som på en giraff. Det är därför den heter armödla. Forskare har räknat ut att en vuxen behövde 200 till 400 kilo mat om dagen.',
      en: 'Brachiosaurus had longer front legs than back legs, so its back sloped down like a giraffe\'s. That is why its name means arm lizard. Scientists have worked out that an adult needed 200 to 400 kilos of food a day.',
    },
    facts: [
      { sv: 'Ett ben i överarmen var så långt att forskaren som grävde fram det trodde att det var ett lårben.', en: 'One upper arm bone was so long that the scientist who dug it up thought it was a thigh bone.' },
      { sv: 'Den hade en hög båge av ben ovanpå nosen.', en: 'It had a tall arch of bone on top of its snout.' },
      { sv: 'Den svalde bladen hela, utan att tugga.', en: 'It swallowed leaves whole, without chewing.' },
    ],
    sound: {
      sv: 'Elefanter kan brumma så djupt att vi inte hör det. Jättestora dinosaurier hörde nog djupa ljud bäst, så kanske brummade Brachiosaurus också.',
      en: 'Elephants can rumble so deeply that we cannot hear it. Giant dinosaurs probably heard deep sounds best, so maybe Brachiosaurus rumbled too.',
    },
    starter: true,
    colour: 'guess',
    colourText: {
      sv: 'Andra långhalsar hade små fjäll som låg tätt. Någon färg syns inte i dem, så det blågrå är en gissning. Ett så stort djur behövde kanske inte gömma sig.',
      en: 'Other long-necked dinosaurs had small scales packed close together. They show no colour, so the blue-grey is a guess. Maybe an animal this big did not need to hide.',
    },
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
      sv: 'På ett armben har forskare hittat små knölar där fjädrar satt fast. De tror att fjädrar täckte nästan hela kroppen. Den stora klon på varje fot höll nog fast bytet. Den kunde inte flyga, men den är nära släkt med fåglarna.',
      en: 'On one arm bone scientists have found small bumps where feathers were attached. They think feathers covered almost all of its body. The big claw on each foot probably held on to its prey. It could not fly, but it is a close relative of birds.',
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
      sv: 'Örat fångade nog upp ganska ljusa ljud, ungefär som hos en korp. Kanske lät Velociraptor ganska ljust också.',
      en: 'Its ears probably picked up fairly high sounds, much like a raven\'s. Maybe Velociraptor sounded fairly high too.',
    },
    starter: true,
    colour: 'relatives',
    colourText: {
      sv: 'Släktingen Microraptor var svart, och en annan släkting hade troligen rostbruna fjädrar. Sandfärgen i bilden är en gissning: mot sand syns den dåligt.',
      en: 'Its relative Microraptor was black, and another relative probably had rusty brown feathers. The sandy colour in the picture is a guess: against sand it is hard to see.',
    },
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
      sv: 'Kanske smällde svansen som en piska. Andra forskare har räknat på det och tror att den var för långsam.',
      en: 'Maybe its tail cracked like a whip. Other scientists have done the maths and think it was too slow.',
    },
    starter: true,
    colour: 'guess',
    colourText: {
      sv: 'I huden från unga djur finns något som kan vara mörka färgkorn. Forskarna är inte överens om det, så den bruna färgen är en gissning.',
      en: 'The skin of young animals holds something that may be dark colour grains. Scientists do not agree about it, so the brown colour is a guess.',
    },
    colourDisputed: true,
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
      sv: 'Ankylosaurus var täckt av benplattor som satt i huden. Exakt hur de satt vet ingen, för plattorna hade lossnat från skelettet när man hittade dem. Svansklubban var gjord av ben som vuxit ihop. Ett slag från den kunde troligen knäcka benen på en angripare.',
      en: 'Ankylosaurus was covered in bony plates set in its skin. Nobody knows exactly how they were arranged, because the plates had come loose from the skeleton when they were found. The tail club was made of bones that had grown together. A swing from it could probably break an attacker\'s legs.',
    },
    facts: [
      { sv: 'Den var en av de största pansardinosaurierna.', en: 'It was one of the biggest of all armoured dinosaurs.' },
      { sv: 'Svansklubban kunde väga lika mycket som ett barn.', en: 'Its tail club could weigh as much as a child.' },
      {
        sv: 'Den åt ungefär 60 kilo växter om dagen. Det är lika tungt som sex hinkar vatten.',
        en: 'It ate about 60 kilos of plants a day. That is as heavy as six buckets of water.',
      },
    ],
    sound: {
      sv: 'Hos släktingen Pinacosaurus finns struphuvudet kvar. Det kunde nog ändra lätena, lite som hos en fågel. Kanske hade Ankylosaurus också flera olika läten.',
      en: 'In its relative Pinacosaurus the voice box is still there. It could probably change the sounds, a bit like a bird\'s. Maybe Ankylosaurus had several different calls too.',
    },
    starter: true,
    colour: 'relatives',
    colourText: {
      sv: 'Släktingen Borealopelta hittades med hud kvar. Den var troligen rödbrun med ljusare mage, och bilden har lånat färgerna därifrån.',
      en: 'Its relative Borealopelta was found with skin. It was probably reddish brown with a paler belly, and the picture has borrowed those colours.',
    },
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
      sv: 'En flygödla som jagade över havet. Den var ingen dinosaurie, men levde samtidigt som dinosaurierna.',
      en: 'A flying reptile that hunted over the sea. It was not a dinosaur, but it lived alongside them.',
    },
    long: {
      sv: 'Pteranodon hör till flygödlorna, en egen grupp som var släkt med dinosaurierna. Vingarna var gjorda av hud som spändes ut av ett enda mycket långt finger. Hanarna var större och hade mycket längre kam än honorna.',
      en: 'Pteranodon belongs to the pterosaurs, a separate group related to dinosaurs. Its wings were made of skin stretched out by one very long finger. Males were bigger and had a much longer crest than females.',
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
      sv: 'Flygödlornas tungben var långa och rörliga, som hos fåglar. Kanske använde Pteranodon tungan till att låta också.',
      en: 'The tongue bones of pterosaurs were long and could move, as in birds. Maybe Pteranodon used its tongue to make sounds too.',
    },
    starter: true,
    colour: 'relatives',
    colourText: {
      sv: 'En annan flygödla, Tupandactylus, hade flera sorters färgkorn i kammen. Därför har kammen starka färger i bilden, men vilka är en gissning.',
      en: 'Another pterosaur, Tupandactylus, had several kinds of colour grains in its crest. So the crest is brightly coloured in the picture, but which colours is a guess.',
    },
  },
];
