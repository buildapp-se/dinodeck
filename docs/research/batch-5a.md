# Batch 5a: ten new Triassic and Jurassic animals

Researched 2026-10-29. Ready-to-paste `Dino` objects using `NHM` and `WIKI` as defined in the existing source files, one art brief line and one colour tag per animal, and baby-source rows matching `babies.md`. Only this file is a repository deliverable.

**How it was checked.** Web search was followed by reading the complete English Wikipedia articles through the MediaWiki extracts API, with redirects followed. The numerical HTML infoboxes were also checked. For Kunpengopterus, the complete French *K. antipollicatus* article supplies the wingspan and species date; the English genus article supplies the mass estimate. Complete English Anisian and Ladinian articles supply Tanystropheus's stage-boundary numbers. Every selected NHM URL was downloaded and its actual `<title>` inspected. Four name the animal: Heterodontosaurus, Scelidosaurus, Shunosaurus and Monolophosaurus. The other six return `undefined | Natural History Museum` despite HTTP success, so they are not sources. Numerical choices and disagreements are recorded per animal. No weight was invented by scaling another animal.

**Colour checking.** The batch-3 Europe PMC query, `<genus> AND (melanosome OR melanin OR coloration OR colour OR pigment)`, returned results for all selected genera; the first five titles per query were read. No new genus-specific pigment study was established from those titles. `Yi` and `Miragaia` produce unrelated author-name and medical hits, so additional qualified searches were made, alongside targeted web searches and the primary-paper abstracts identified below. Xu et al. 2015 independently confirms direct melanosome evidence for Yi. A `guess` tag means no usable pigment evidence was verified here, not proof that none exists. A `relatives` tag never establishes the new animal's actual hue or pattern.

**Estimates and language.** Every `heightM` is my estimate of the full vertical outline in the proposed illustration pose, explained below. Other numerical fields are published estimates or geological dates from the permitted pages, not precise measurements of a universal adult. Everyday size comparisons are approximate editorial aids. Swedish uses decimal commas and spaces in thousands; TypeScript uses decimal points. Pronunciations are reading aids: Swedish and non-NHM English guides are editorial approximations. Uncertain sounds are left unknown rather than supplied with an invented call.

**Spread.** Triassic 2, Jurassic 8. Groups: dinosaur 7, marine 2, pterosaur 1. Diets: herbivore 4, carnivore 4, piscivore 1, omnivore 1. Carnivore includes shelled invertebrates and insects. Yi's omnivory and Kunpengopterus's animal diet are hypotheses, explained below. Colour tags: known 1, relatives 4, guess 5.

**Selection and silhouettes.** The fifty existing ids in `src/dinos.ts` and `src/dinos-won.ts`, including all ten in batch 4, were checked. None of these choices is already present. The hooks are an almost pole-like neck with walking feet, a blunt-snouted swimmer without a dolphin tail, a tusked beak, a relatively tall armoured body with neck collars, a sauropod's tail club, a long-necked stegosaur, a single lengthwise skull crest, bat-like dinosaur wings, four ribbon-like tail feathers, and a long-tailed pterosaur with grasping thumbs. Art views keep these features on the outside edge. Actual silhouette recognition remains to be checked after illustration.

**Considered and left out.** All batch-4 exclusions remain excluded. In particular Brontosaurus, Camarasaurus and Mamenchisaurus add another similar sauropod outline; Utahraptor repeats the feathered raptors; Dimetrodon has the wrong period; Postosuchus has no suitable `Group`; and the mass problems recorded for Nothosaurus, Eudimorphodon, Rhamphorhynchus and Dimorphodon were not resolved. Additional checks: Pterodactylus, Peteinosaurus, Dorygnathus, Sordes and Jeholopterus offered no usable ordinary adult mass in the complete articles read for the latter four and the Pterodactylus description checked; Jeholopterus also repeats Anurognathus's frog-faced shape. Atopodentatus has an excellent hammer-shaped head and a herbivorous marine diet, but its complete article gives no mass. Scutellosaurus has sourced size and mass, but its small armour plates are a weaker silhouette hook than Shunosaurus's tail club. Pegomastax and Tianyulong would duplicate the small heterodontosaur role filled by Heterodontosaurus; Guanlong would duplicate the single-crest role filled by Monolophosaurus. Shunosaurus earns its sauropod slot through the club, rather than size alone.

---

## 1. Tanystropheus (Triassic, coastal reptile)

```ts
  {
    id: 'tanystropheus',
    name: 'Tanystropheus',
    pronounce: { sv: 'ta-ny-STRO-fe-us', en: 'tan-ee-STROH-fee-us' },
    meaning: { sv: 'Lång kota', en: 'Long vertebra' },
    group: 'marine',
    period: 'triassic',
    fromMya: 247,
    toMya: 237,
    lengthM: 3.6,
    heightM: 0.6, // Estimate; see Height below.
    weightKg: 32.9,
    sizeLike: { sv: 'Lång som en liten bil, men mycket lättare', en: 'As long as a small car, but much lighter' },
    diet: 'piscivore',
    found: { sv: 'Italien och Schweiz', en: 'Italy and Switzerland' },
    short: {
      sv: 'En reptil med en jättelång hals och ett litet huvud. Den levde vid havet och var ingen dinosaurie.',
      en: 'A reptile with an enormously long neck and a small head. It lived by the sea and was not a dinosaur.',
    },
    long: {
      sv: 'Tanystropheus såg ut som om någon hade dragit ut halsen på en ödla. Halsen var ungefär lika lång som kroppen och svansen tillsammans. Ändå bestod den av ganska få, mycket långa kotor. Forskare tror att den fångade fisk i grunt vatten, men de diskuterar hur mycket tid den tillbringade på land. Den hade fötter med tår, inte stora simfenor som Plesiosaurus. Ben som först misstogs för vingben visade sig vara halskotor.',
      en: 'Tanystropheus looked as if someone had stretched a lizard\'s neck. Its neck was about as long as its body and tail together. Yet it contained fairly few, very long bones. Scientists think it caught fish in shallow water, but debate how much time it spent on land. It had feet with toes, rather than big flippers like Plesiosaurus. Bones once mistaken for wing bones turned out to be neck bones.',
    },
    facts: [
      { sv: 'Halsen hade 13 kotor.', en: 'Its neck had 13 vertebrae.' },
      { sv: 'Bakbenen var större än frambenen.', en: 'Its hind legs were larger than its front legs.' },
      { sv: 'Fiskfjäll har hittats i magtrakten hos fossil.', en: 'Fish scales have been found in the belly region of fossils.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Tanystropheus lät. Den långa halsen avslöjar inte ljudet.',
      en: 'Nobody knows for sure what Tanystropheus sounded like. Its long neck does not reveal its voice.',
    },
    starter: false,
    colour: 'guess',
    source: WIKI('Tanystropheus'),
  },
```

**Height.** My estimate is 0,6 m: in a near-horizontal swimming pose I allow 0,25 m torso depth plus 0,35 m for the lowest extended foot, using the stated 3,6 m reconstruction; neither proportion is a sourced measurement.

**Numbers.** Wikipedia explicitly gives a 3,6 m model and a mass interval of 32,9 to 74,8 kg depending on volume method. The card takes that model's length and lower published mass, not a mass extrapolated to the largest specimens. It does not combine the 5,25 m *T. hydroides* maximum with the smaller model's weight. The 13 neck vertebrae and larger hindlimbs are in the article. Dates 247 to 237 million years are the outer Anisian and Ladinian boundaries in their full Wikipedia articles. **This is a broad stage envelope for the Middle Triassic European record selected here, not a precise species duration or the complete genus range.** The genus article also reports early Carnian occurrences and tentative older/younger records. `found` is the selected Italian/Swiss record, not an exhaustive country list. NHM's title is undefined, so no NHM numerical comparison is possible.

**Group and reconstruction.** `marine` means a coastal, at least partly aquatic reptile here; Tanystropheus was not a plesiosaur and is not asserted to have been exclusively marine. Its land/water balance and neck flexibility are debated. Use a gently extended neck, without either a towering giraffe posture or a tight swan curve. The name follows the English article's “long vertebra” interpretation; competing etymologies are not silently combined.

**Art brief line**

- `tanystropheus` | Tanystropheus | Coastal reptile, not a dinosaur. Tiny toothed head, exceptionally long thin neck approximately as long as torso and tail together, short lizard-like torso, long tapering tail, four sprawling limbs with separate toes, hind limbs larger than forelimbs. Keep the neck gently extended and nearly straight, not tightly S-curved. No plesiosaur paddles, dorsal fin or tail crescent. | Pose: swimming in slight three-quarter side view, feet spread so their toes and the long tail remain distinct from Plesiosaurus. | muted umber body with fine cream flecks, soft buff underside, darker brown neck tip and tail

**Colour:** `guess`. The article's black fossil residue and scale impressions establish preservation and texture, not a living black colour. The pigment search did not verify a Tanystropheus skin-colour result. All hues, flecks and shading in the art are editorial choices.

**Sources**

- [Tanystropheus, complete article](https://en.wikipedia.org/wiki/Tanystropheus): model length and mass, anatomy, diet evidence, historical wing-bone confusion, distribution, ecology and skin-preservation limits.
- [Anisian, complete article](https://en.wikipedia.org/wiki/Anisian) and [Ladinian, complete article](https://en.wikipedia.org/wiki/Ladinian): numerical boundaries used for the selected record's broad date envelope.

---

## 2. Cartorhynchus (Triassic, sea reptile)

```ts
  {
    id: 'cartorhynchus',
    name: 'Cartorhynchus',
    pronounce: { sv: 'kar-to-RYN-kus', en: 'kar-toh-RINK-us' },
    meaning: { sv: 'Förkortad nos', en: 'Shortened snout' },
    group: 'marine',
    period: 'triassic',
    fromMya: 248.41,
    toMya: 248.41,
    lengthM: 0.4,
    heightM: 0.1, // Estimate; see Height below.
    weightKg: 0.237,
    sizeLike: { sv: 'Lättare än ett smörpaket', en: 'Lighter than a pack of butter' },
    diet: 'carnivore',
    found: { sv: 'Kina', en: 'China' },
    short: {
      sv: 'En liten havsreptil med kort nos och böjliga simfenor. Den var släkt med fisködlorna, ingen dinosaurie.',
      en: 'A little sea reptile with a short snout and bendy flippers. It was related to ichthyosaurs, not a dinosaur.',
    },
    long: {
      sv: 'Cartorhynchus hade en kort nos, kort kropp och en lång svans. Den liknade inte de senare, delfinformade fisködlorna. Först trodde forskarna att munnen saknade tänder. När de tittade genom stenen med en särskild röntgen såg de flera rader rundade tänder som pekade inåt. Forskare tror att den åt små djur med hårda skal. De tror också att de böjliga simfenorna kan ha hjälpt den att ta sig fram på land.',
      en: 'Cartorhynchus had a short snout, a short body and a long tail. It did not look like the later, dolphin-shaped ichthyosaurs. At first, scientists thought its mouth had no teeth. A special X-ray scan through the rock revealed several rows of rounded teeth pointing inward. Scientists think it ate small animals with hard shells. They also think its bendy flippers may have helped it move on land.',
    },
    facts: [
      { sv: 'Det enda kända skelettet hittades i Kina år 2011.', en: 'The only known skeleton was found in China in 2011.' },
      { sv: 'En del av svansen saknas i fossilet.', en: 'Part of the tail is missing from the fossil.' },
      { sv: 'Tänderna var dolda inne i den stängda munnen.', en: 'Its teeth were hidden inside the closed mouth.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Cartorhynchus lät, vare sig i vattnet eller på land.',
      en: 'Nobody knows for sure what Cartorhynchus sounded like, in water or on land.',
    },
    starter: false,
    colour: 'relatives',
    source: WIKI('Cartorhynchus'),
  },
```

**Height.** My estimate is 0,1 m: for a 0,4 m lizard-shaped swimmer I allow 0,06 m torso depth and another 0,04 m of downward flipper projection; both are editorial proportions.

**Numbers.** Wikipedia gives 21,4 cm of preserved skeleton and a reconstructed total of 40 cm, explicitly including the missing tail. It reports Motani et al.'s original 2 kg estimate and Sander et al.'s later 237 g estimate. The card follows the later 0,237 kg, not an average. The fossil bed's estimated age is 248,41 million years, so both date fields use that single sourced date. The 2011 discovery is in the same article. NHM has no valid page. Whether the only individual is fully grown is unresolved; the article favours an adult interpretation but does not eliminate a juvenile. These are therefore the known individual's estimated dimensions, not a demonstrated maximum adult size.

**Art brief line**

- `cartorhynchus` | Cartorhynchus | Small early ichthyosauriform sea reptile, not a dinosaur. Short blunt constricted snout and deep lower jaw, short lizard-shaped trunk, thick chest, four broad rounded flexible flippers with front pair prominent, long tapering tail reconstructed from relatives. Keep a plain flukeless tail and no dolphin dorsal fin; closed mouth, without externally projecting crushing teeth. | Pose: swimming in a slight three-quarter side view, flippers held away from the body to expose the squat trunk and short snout. | dark cocoa-grey above fading to warm cream below, subdued grey-brown flippers, plain tail

**Colour:** `relatives`, very weak transfer. Lindgren et al. 2018 documents eumelanin and probable countershading in the much later ichthyosaur Stenopterygius. Its abstract was read. Cartorhynchus is an early ichthyosauriform outside the later ichthyosaurs, so this supports only a distant comparison. Neither its brown-grey hue nor pale belly has been demonstrated; both are illustration choices, as is its unpreserved tail outline.

**Sources**

- [Cartorhynchus, complete article](https://en.wikipedia.org/wiki/Cartorhynchus): all numbers, short snout, hidden teeth, proposed shelled prey, flexible limbs, possible amphibious habits and maturity limits.
- [Lindgren et al. 2018](https://www.nature.com/articles/s41586-018-0775-x), abstract and figure titles read: Stenopterygius pigment and shading, not Cartorhynchus colour.

---

## 3. Heterodontosaurus (Jurassic)

```ts
  {
    id: 'heterodontosaurus',
    name: 'Heterodontosaurus',
    pronounce: { sv: 'he-te-ro-don-to-SAU-rus', en: 'HET-er-oh-DONT-oh-SORE-us' },
    meaning: { sv: 'Ödla med olika tänder', en: 'Different-toothed lizard' },
    group: 'dinosaur',
    period: 'jurassic',
    fromMya: 200,
    toMya: 190,
    lengthM: 1.18,
    heightM: 0.45, // Estimate; see Height below.
    weightKg: 3.4,
    sizeLike: { sv: 'Ungefär stor som en kalkon', en: 'About the size of a turkey' },
    diet: 'herbivore',
    found: { sv: 'Sydafrika', en: 'South Africa' },
    short: {
      sv: 'En liten dinosaurie med näbb och stora huggtandsliknande tänder. Forskare tror att den mest åt växter.',
      en: 'A little dinosaur with a beak and big tusk-like teeth. Scientists think it mostly ate plants.',
    },
    long: {
      sv: 'Heterodontosaurus hade en ovanlig mun. Längst fram satt en näbb, sedan små tänder, stora betar och längre bak tänder som kunde skära växter. Namnet betyder därför ödla med olika tänder. De stora betarna gör att den ser ut som en köttätare, men forskare tror att växter var den viktigaste maten. Några tror att den också åt smådjur. Den gick på bakbenen och hade starka händer med klor. Även unga djur hade betar.',
      en: 'Heterodontosaurus had an unusual mouth. At the front was a beak, followed by small teeth, large tusks and teeth further back that could slice plants. Its name therefore means different-toothed lizard. The big tusks make it look like a meat-eater, but scientists think plants were its main food. Some think it also ate small animals. It walked on its hind legs and had strong, clawed hands. Even young animals had tusks.',
    },
    facts: [
      { sv: 'Den hade tre olika sorters tänder.', en: 'It had three different kinds of teeth.' },
      { sv: 'Händerna hade fem fingrar, men de två yttersta var mycket små.', en: 'Its hands had five fingers, but the outer two were very small.' },
      { sv: 'Ett nästan helt skelett hittades år 1966.', en: 'An almost complete skeleton was found in 1966.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Heterodontosaurus lät. Betarna berättar inte vilket läte den hade.',
      en: 'Nobody knows for sure what Heterodontosaurus sounded like. Its tusks do not tell us its call.',
    },
    starter: false,
    colour: 'guess',
    source: WIKI('Heterodontosaurus'),
  },
```

**Height.** My estimate is 0,45 m: for the stated 1,18 m two-legged skeleton I place the hips near 0,3 m and add 0,15 m for its S-curved neck and head; these are editorial proportions.

**Numbers.** NHM: 1,2 m, no mass, 205 million years, Lesotho and South Africa. Wikipedia: the complete adult SAM-PK-K1332 is 1,18 m, with published masses of 1,8, 2,59 and 3,4 kg; the card uses the last estimate for that same skeleton. A larger partial skull suggests up to 1,75 m and nearly 10 kg, excluded here. Dates follow Wikipedia's 200 to 190 million years; NHM's older date conflicts with its own Early Jurassic label. `found` follows the securely described South African specimens, not the expedition's broader itinerary. The tooth types, five fingers and 1966 discovery are in Wikipedia. The herbivore label follows NHM and the specialised plant-processing interpretation in Wikipedia; omnivory remains explicitly possible rather than settled.

**Art brief line**

- `heterodontosaurus` | Heterodontosaurus | Small slender biped with long hind legs, short torso, long balancing tail, short S-curved neck and narrow triangular head. Small beak at the snout tip, conspicuous canine-like tusks behind it, strong grasping forearms with three large clawed fingers and two reduced outer fingers. Scientists infer possible filamentous covering from Tianyulong; use a modest fine bristly coat, without a fictional head crest. | Pose: standing in clear side view, mouth slightly open so the tusks alter the jaw silhouette. | warm russet-brown coat, cream throat and belly, dark brown hands and feet, pale horn-coloured beak and tusks

**Colour:** `guess`. Tianyulong supplies a possible covering, not a pigment result. No usable Heterodontosaurus colour evidence was verified in the paper-title and web checks. Russet, cream and dark extremities are design choices. The coat is also inferred, not preserved on Heterodontosaurus itself.

**Sources**

- [Heterodontosaurus, complete article](https://en.wikipedia.org/wiki/Heterodontosaurus): all card numbers, specimen limits, teeth, hands, bipedality, diet debate, juvenile tusks and inferred filaments.
- [NHM Heterodontosaurus](https://www.nhm.ac.uk/discover/dino-directory/heterodontosaurus.html): valid HTML title, pronunciation, name, herbivory and the alternative length/date/country list.

---

## 4. Scelidosaurus (Jurassic)

```ts
  {
    id: 'scelidosaurus',
    name: 'Scelidosaurus',
    pronounce: { sv: 'ske-li-do-SAU-rus', en: 'skel-EYE-doh-SORE-us' },
    meaning: { sv: 'Benödla', en: 'Limb lizard' },
    group: 'dinosaur',
    period: 'jurassic',
    fromMya: 191,
    toMya: 190,
    lengthM: 3.8,
    heightM: 1.2, // Estimate; see Height below.
    weightKg: 270,
    sizeLike: { sv: 'Lång som en liten bil', en: 'As long as a small car' },
    diet: 'herbivore',
    found: { sv: 'England', en: 'England' },
    short: {
      sv: 'En växtätare med rader av benplattor i huden. Den gick på fyra ben och hade ett litet, smalt huvud.',
      en: 'A plant-eater with rows of bony plates in its skin. It walked on four legs and had a small, narrow head.',
    },
    long: {
      sv: 'Scelidosaurus var en tidig släkting till de stora pansrade dinosaurierna. Plattor med upphöjda åsar satt i rader längs kroppen och svansen. Runt halsen fanns större plattor som bildade ett slags skyddskragar. Den hade inte Ankylosaurus breda, låga kropp eller stora svansklubba. Bakbenen var längre än frambenen. Med det lilla huvudet kunde den beta låga växter. Fossil från klippor i England har bevarat både skelett, benplattor och avtryck av fjäll.',
      en: 'Scelidosaurus was an early relative of the great armoured dinosaurs. Ridged plates ran in rows along its body and tail. Larger plates around its neck formed a kind of protective collar. It lacked the broad, low body and big tail club of Ankylosaurus. Its hind legs were longer than its front legs. Its small head could crop low plants. Fossils from English cliffs preserve skeletons, bony plates and impressions of scales.',
    },
    facts: [
      { sv: 'Huvudet var ungefär 20 centimeter långt.', en: 'Its head was about 20 centimetres long.' },
      { sv: 'Små horn böjde sig bakåt från bakhuvudet.', en: 'Small horns curved backward from the back of its head.' },
      { sv: 'Fossil har hittats nära Charmouth vid Englands kust.', en: 'Fossils have been found near Charmouth on the English coast.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Scelidosaurus lät. Pansaret visar hur huden såg ut, men inte hur rösten lät.',
      en: 'Nobody knows for sure what Scelidosaurus sounded like. Its armour shows its skin structure, but not its voice.',
    },
    starter: false,
    colour: 'relatives',
    source: WIKI('Scelidosaurus'),
  },
```

**Height.** My estimate is 1,2 m: for the 3,8 m quadruped I allow 0,5 m ground clearance plus 0,7 m torso and raised armour outline, keeping the head lower than the back.

**Numbers.** NHM: 4 m, no mass, 208 to 194 million years, England; its “Early Jurassic” label conflicts with the oldest part of that interval. Wikipedia pairs Paul's 3,8 m with 270 kg, used together here. Its body dates the main skeleton to about 191 million years and a younger juvenile to about 190 million years; those are the card's endpoints. **Internal Wikipedia disagreement:** the HTML infobox instead says about 193 million years. The card follows the specimen discussion, not that infobox, and the selected 191 to 190 interval is a rough record interval rather than a precisely dated lifespan. The 20 cm skull is in the description. NHM's naming year also differs from Wikipedia's account, so no naming year is put on the card.

**Art brief line**

- `scelidosaurus` | Scelidosaurus | Relatively tall-bodied early armoured dinosaur on four legs, hind legs longer than forelegs, small narrow elongated head held low, moderately long neck surrounded by layered bony collars, two small curved rear skull horns. Long tapering tail, longitudinal rows of modest keeled oval scutes over neck, body and tail, scaly skin between them. Keep the torso taller than wide, not a flat tank; no huge shoulder spikes, tall stegosaur plates or tail club. | Pose: walking in slight front three-quarter view, neck collars and separate small rear head horns readable against white. | muted cinnamon-grey skin, dark umber armour ridges, pale cream underside and subdued pale collar edges

**Colour:** `relatives`, weak transfer. Brown et al. 2017 reports pigment and countershading in Borealopelta; its abstract was read in the authors' Bristol repository. Both are thyreophoran dinosaurs according to the complete Scelidosaurus article, but this is a distant comparison, not an exact colour predictor. Cinnamon-grey skin, darker scutes and pale collars are guesses; the tag refers only to a pigment-bearing armoured relative. Preserved scales alone do not establish colour.

**Sources**

- [Scelidosaurus, complete article](https://en.wikipedia.org/wiki/Scelidosaurus): size/mass pair, specimen dates, skull length, posture, armour, collars, rear skull horns, skin and plant diet.
- [NHM Scelidosaurus](https://www.nhm.ac.uk/discover/dino-directory/scelidosaurus.html): valid title, pronunciation, intended name and the older length/date values.
- [Brown et al. 2017, author-repository abstract](https://research-information.bris.ac.uk/en/publications/an-exceptionally-preserved-three-dimensional-armored-dinosaur-rev/): Borealopelta pigment and countershading; no Scelidosaurus colour measurement.

---

## 5. Shunosaurus (Jurassic)

```ts
  {
    id: 'shunosaurus',
    name: 'Shunosaurus',
    pronounce: { sv: 'sju-no-SAU-rus', en: 'SHOON-oh-SORE-us' },
    meaning: { sv: 'Ödlan från Sichuan', en: 'Lizard from Sichuan' },
    group: 'dinosaur',
    period: 'jurassic',
    fromMya: 161,
    toMya: 157,
    lengthM: 9.5,
    heightM: 3, // Estimate; see Height below.
    weightKg: 3000,
    sizeLike: { sv: 'Nästan lika lång som en buss', en: 'Almost as long as a bus' },
    diet: 'herbivore',
    found: { sv: 'Kina', en: 'China' },
    short: {
      sv: 'En långhals med en klubba längst ut på svansen. Forskare tror att klubban hjälpte den att försvara sig.',
      en: 'A long-necked dinosaur with a club at the end of its tail. Scientists think the club helped it defend itself.',
    },
    long: {
      sv: 'Shunosaurus hade en ganska kort hals för att vara en långhals. Den gick på fyra ben och åt växter nära marken. Längst ut på svansen satt en benklubba med små taggar ovanpå. Forskare tror att den kunde användas mot rovdjur. Käkarna hade en form som hjälpte till att klippa växtmat. Många skelett har hittats i Kina, även från unga djur. Namnet kommer från Shu, ett gammalt namn på området Sichuan.',
      en: 'Shunosaurus had a fairly short neck for a long-necked dinosaur. It walked on four legs and ate plants close to the ground. A bony club with small spikes on top sat at the end of its tail. Scientists think it could be used against predators. Its jaws were shaped to help clip plant food. Many skeletons have been found in China, including young animals. Its name comes from Shu, an old name for Sichuan.',
    },
    facts: [
      { sv: 'Svansklubban hade två små taggar ovanpå.', en: 'Its tail club had two small spikes on top.' },
      { sv: 'En grupp studenter hittade det första fossilet år 1977.', en: 'A group of students found the first fossil in 1977.' },
      { sv: 'Tänderna kunde ha kronor som var upp till 8 centimeter långa.', en: 'Its teeth could have crowns up to 8 centimetres long.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Shunosaurus lät. En stor kropp berättar inte vilket ljud den gjorde.',
      en: 'Nobody knows for sure what Shunosaurus sounded like. A large body does not tell us what sound it made.',
    },
    starter: false,
    colour: 'guess',
    source: WIKI('Shunosaurus'),
  },
```

**Height.** My estimate is 3 m: for the stated 9,5 m short-necked sauropod I put the back near 2,2 m and allow 0,8 m more for a moderately raised neck and head; these are illustration proportions.

**Numbers.** NHM: 10 m, no weight, 170 to 160 million years and Middle Jurassic. Wikipedia pairs Paul's 9,5 m and 3 tonnes, used directly here, and gives 161 to 157 million years in its lead. Its fossil-record section explains the disputed age: historically Middle Jurassic, but detrital zircons give a maximum depositional age of 159 ± 2 million years. The card follows Wikipedia's published numerical interval; **a maximum depositional age is not proof that the animal occupied every year of that interval.** Its ecology section still calls the landscape Middle Jurassic, an internal inconsistency retained here as a caveat. The 1977 find, two club spikes and 8 cm tooth crowns are in the complete article. The illustration and main numbers refer to the familiar *S. lii*, without inventing a size for *S. jiangyiensis*.

**Art brief line**

- `shunosaurus` | Shunosaurus | Four-legged sauropod with a relatively short neck, small head, deep rounded torso and sturdy column-like legs. Long tail held off the ground ending in a clearly enlarged bony club with two small conical spikes in succession on its upper surface. Keep the neck far shorter than Diplodocus's and show the tail club unobstructed; not an ankylosaur body and not a whip tip. Head shape is reconstructed conservatively from compressed skulls. | Pose: walking in clear side view, neck gently raised and tail club slightly lifted into the outer silhouette. | pale stone-beige body, broad dark chestnut patches on the upper flanks, cream underside, dark brown tail club with pale spike tips

**Colour:** `guess`. No usable Shunosaurus pigment result was verified. The contested diplodocid evidence in the colour document is not transferred to this early eusauropod as an exact hue or pattern. Beige, chestnut patches and the contrasting club are design choices; the club's bones establish shape, not its colour.

**Sources**

- [Shunosaurus, complete article](https://en.wikipedia.org/wiki/Shunosaurus): all numbers, date disagreement, name, students' discovery, neck proportions, plant diet, club and juveniles.
- [NHM Shunosaurus](https://www.nhm.ac.uk/discover/dino-directory/shunosaurus.html): valid title, English pronunciation and the alternative length/date values.

---

## 6. Miragaia (Jurassic)

```ts
  {
    id: 'miragaia',
    name: 'Miragaia',
    pronounce: { sv: 'mi-ra-GAJ-a', en: 'meer-ah-GUY-ah' },
    meaning: { sv: 'Uppkallad efter byn Miragaia', en: 'Named after the village of Miragaia' },
    group: 'dinosaur',
    period: 'jurassic',
    fromMya: 150,
    toMya: 150,
    lengthM: 6,
    heightM: 2.2, // Estimate; see Height below.
    weightKg: 2000,
    sizeLike: { sv: 'Längre än en bil och tung som en stor bil', en: 'Longer than a car and as heavy as a large car' },
    diet: 'herbivore',
    found: { sv: 'Portugal', en: 'Portugal' },
    short: {
      sv: 'En släkting till Stegosaurus med en ovanligt lång hals. Små benplattor satt i par längs halsen.',
      en: 'A relative of Stegosaurus with an unusually long neck. Small bony plates ran in pairs along its neck.',
    },
    long: {
      sv: 'Miragaia hade en lång hals som gjorde den olik andra dinosaurier med ryggplattor. Den hade till och med fler halskotor än många långhalsar. Små, trekantiga plattor satt i par längs halsen. Den åt växter och hade en näbb utan tänder längst fram. Forskare diskuterar om den långa halsen hjälpte den att nå annan mat. Det första skelettet hittades vid ett vägbygge i Portugal. En del forskare tror att Miragaia egentligen hör till släktet Dacentrurus.',
      en: 'Miragaia had a long neck that set it apart from other plated dinosaurs. It even had more neck bones than many long-necked sauropods. Small triangular plates ran in pairs along its neck. It ate plants and had a toothless beak at the front. Scientists debate whether the long neck helped it reach different food. Its first skeleton was found beside road construction in Portugal. Some scientists think Miragaia really belongs in the genus Dacentrurus.',
    },
    facts: [
      { sv: 'Halsen hade minst 17 kotor.', en: 'Its neck had at least 17 vertebrae.' },
      { sv: 'Namnet kommer från en by i Portugal.', en: 'Its name comes from a village in Portugal.' },
      { sv: 'Ben från ett ungt djur hittades tillsammans med det första skelettet.', en: 'Bones of a young animal were found with the first skeleton.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Miragaia lät. Varken halskotorna eller plattorna avslöjar rösten.',
      en: 'Nobody knows for sure what Miragaia sounded like. Neither its neck bones nor its plates reveal its voice.',
    },
    starter: false,
    colour: 'guess',
    source: WIKI('Miragaia_longicollum'),
  },
```

**Height.** My estimate is 2,2 m: at the selected 6 m length I place the highest hips near 1,6 m and allow about 0,6 m more for the plate outline, with the elongated neck extended gently forward rather than upright.

**Numbers.** The complete Wikipedia article, redirected from `Miragaia_(dinosaur)` to *Miragaia longicollum*, gives 6 to 6,5 m and 2 tonnes. The card uses 6 m and 2 000 kg. The type locality is described as about 150 million years old, used as a single date, and the neck has at least 17 vertebrae. `found` is Portugal, the secure type record; the tentative American referrals discussed in the article are not promoted to certain finds. NHM's title is undefined.

**Taxonomy and missing parts.** The article reports disagreement over synonymy with Dacentrurus, including opposing studies in 2024 and 2025. This card retains the familiar name for the Portuguese long-necked animal and discloses that debate. It does not mix in the American *longispinus* material to supply giant tail spikes. The type's rear body was missing, probably lost to road construction; the overall rear reconstruction therefore uses the later referred material and stegosaur anatomy conservatively. The article reinterprets a supposed shoulder spike as part of the tail arrangement: do not add the old shoulder spikes merely because older pictures show them.

**Art brief line**

- `miragaia` | Miragaia | Four-legged long-necked stegosaur based on the Portuguese longicollum material. Very small narrow head, conspicuously long slender forward-reaching neck with paired modest triangular plates, front legs shorter than hind legs, body highest over the hips, long tail off the ground. Continue a conservative stegosaur plate-and-tail-spike reconstruction behind the preserved front body, without huge fantasy spikes or asserted shoulder spines. Make the long plated neck the dominant silhouette feature; no sauropod neck horns or skin sail. | Pose: walking in clear side view, neck extended forward with only a gentle rise. | dark olive-brown body, warm cream underside, pale buff neck plates with dark umber edges, muted ochre on the back plates

**Colour:** `guess`. Neither plate bones nor a stegosaur relative's skin impressions establish pigment. The paper-title check and targeted search established no usable Miragaia colour result. All olive-brown, buff and ochre tones are illustration choices.

**Sources**

- [Miragaia longicollum, complete article](https://en.wikipedia.org/wiki/Miragaia_longicollum): all card numbers, Portuguese record, naming, neck plates, juvenile association, missing rear body, tail-spike reinterpretation and taxonomy dispute.

---

## 7. Monolophosaurus (Jurassic)

```ts
  {
    id: 'monolophosaurus',
    name: 'Monolophosaurus',
    pronounce: { sv: 'mo-no-lo-fo-SAU-rus', en: 'mono-LOH-foh-SORE-us' },
    meaning: { sv: 'Ödla med en enda kam', en: 'Single-crested lizard' },
    group: 'dinosaur',
    period: 'jurassic',
    fromMya: 163,
    toMya: 161,
    lengthM: 5.5,
    heightM: 2, // Estimate; see Height below.
    weightKg: 475,
    sizeLike: { sv: 'Längre än en bil och tung som en häst', en: 'Longer than a car and as heavy as a horse' },
    diet: 'carnivore',
    found: { sv: 'Kina', en: 'China' },
    short: {
      sv: 'En köttätare med en enda lång benkam ovanpå nosen. Forskare tror att kammen kan ha varit till för att visa upp sig.',
      en: 'A meat-eater with one long bony crest on top of its snout. Scientists think the crest may have been for showing off.',
    },
    long: {
      sv: 'Monolophosaurus hade en kam mitt på huvudet, längs nästan hela nosen. Den såg därför annorlunda ut än Dilophosaurus, som hade två kammar. Inuti benkammen fanns stora luftfyllda hålrum. Forskare tror att kammen kan ha hjälpt djuret att visa upp sig, men funktionen är inte säker. Skelettet hittades i Kina när man undersökte berglager för oljeindustrin. Delar av kroppen saknas, så benen och armarna i en bild måste byggas upp med hjälp av släktingar.',
      en: 'Monolophosaurus had a crest along the middle of its head, covering much of the snout. That made it different from Dilophosaurus, which had two crests. Large air spaces lay inside the bony crest. Scientists think it may have helped the animal show off, but its function is uncertain. The skeleton was found in China during surveys of rocks for the oil industry. Parts of the body are missing, so its pictured legs and arms must be reconstructed using relatives.',
    },
    facts: [
      { sv: 'Skallen var ungefär 80 centimeter lång.', en: 'Its skull was about 80 centimetres long.' },
      { sv: 'Fossilet upptäcktes år 1981.', en: 'The fossil was discovered in 1981.' },
      { sv: 'Namnet syftar på den enda stora kammen.', en: 'Its name refers to its single large crest.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Monolophosaurus lät. Luftutrymmena i kammen bevisar inte att den gjorde särskilda ljud.',
      en: 'Nobody knows for sure what Monolophosaurus sounded like. Air spaces in its crest do not prove that it made special sounds.',
    },
    starter: false,
    colour: 'guess',
    source: WIKI('Monolophosaurus'),
  },
```

**Height.** My estimate is 2 m: at 5,5 m total length I place the hips near 1,4 m and allow 0,6 m more for the raised neck, skull and crest; the absent limb bones make this particularly approximate.

**Numbers.** NHM: 5,7 m, no weight, 180 to 159 million years. Wikipedia pairs Paul's 5,5 m and 475 kg; those are used together. The numerical HTML infobox gives 163 to 161 million years, used for the card. The article's discovery section also uses Bathonian–Callovian terminology, which is not fully reconciled with that numerical interval; it must not be read as precise radiometric dating. The 80 cm skull and 1981 discovery are in the full article. The later excavation date is not confused with the discovery date. Both sources agree on China and the single crest. The card follows Wikipedia for numbers and NHM for the cautious display hypothesis.

**Art brief line**

- `monolophosaurus` | Monolophosaurus | Medium theropod with level torso and long balancing tail. One long deep bony crest runs along the skull midline from snout toward the eyes, with a nearly level top and broad base narrowing upward. Show one central crest, not paired Dilophosaurus crests or a transverse Cryolophosaurus fan. Reconstruct missing limbs conservatively as a bipedal theropod with modest clawed forearms; no sail or nose horn. | Pose: walking in a slight front three-quarter view, so the crest's single central blade and length are both clear. | muted plum-brown body, pale cream underside, pale grey crest with a dark wine-red upper edge, faint dark tail bands

**Colour:** `guess`. The crest's air chambers are anatomical evidence, not pigment evidence. No usable Monolophosaurus colour result was verified. Plum-brown, pale grey and wine-red are editorial choices; no known feather coverage is asserted.

**Sources**

- [Monolophosaurus, complete article and HTML infobox](https://en.wikipedia.org/wiki/Monolophosaurus): all numbers, crest anatomy, missing limbs, discovery, air spaces and geological terminology caveat.
- [NHM Monolophosaurus](https://www.nhm.ac.uk/discover/dino-directory/monolophosaurus.html): valid title, English pronunciation, name, alternative dates/length and possible display function.

---

## 8. Yi qi (Jurassic)

```ts
  {
    id: 'yi-qi',
    name: 'Yi qi',
    pronounce: { sv: 'i tjii', en: 'ee chee' },
    meaning: { sv: 'Konstig vinge', en: 'Strange wing' },
    group: 'dinosaur',
    period: 'jurassic',
    fromMya: 159,
    toMya: 159,
    lengthM: 0.6,
    heightM: 0.18, // Estimate; see Height below.
    wingspan: true,
    weightKg: 0.38,
    sizeLike: { sv: 'Ungefär tung som en duva', en: 'About as heavy as a pigeon' },
    diet: 'omnivore',
    found: { sv: 'Kina', en: 'China' },
    short: {
      sv: 'En liten dinosaurie med vingar av hud, lite som en fladdermus. Forskare tror att den gled mellan träden.',
      en: 'A little dinosaur with skin wings, a bit like a bat. Scientists think it glided between trees.',
    },
    long: {
      sv: 'Yi qi hade fjädrar på kroppen men hud mellan de långa fingrarna och ett extra, stavformat ben vid varje handled. Tillsammans bildade de en ovanlig sorts vinge. Den var en dinosaurie, inte en flygödla eller fladdermus. Forskare tror att den kunde glidflyga, men de vet inte exakt hur vingarna såg ut när de var utspända. Forskare tror också att den kan ha ätit både smådjur och växter. Spår av färgämnen finns kvar i fossilets fjädrar.',
      en: 'Yi qi had feathers on its body, but skin between its long fingers and an extra rod-shaped bone at each wrist. Together these formed an unusual kind of wing. It was a dinosaur, rather than a pterosaur or a bat. Scientists think it could glide, but do not know exactly what its spread wings looked like. Scientists also think it may have eaten both small animals and plants. Traces of pigment remain in its fossil feathers.',
    },
    facts: [
      { sv: 'Namnet Yi qi betyder konstig vinge på kinesiska.', en: 'The name Yi qi means strange wing in Chinese.' },
      { sv: 'En bonde hittade det enda kända fossilet.', en: 'A farmer found the only known fossil.' },
      { sv: 'Fjädrarna liknade små penslar.', en: 'Its feathers looked like little paintbrushes.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Yi qi lät. Vingarna betyder inte att den lät som en fågel.',
      en: 'Nobody knows for sure what Yi qi sounded like. Its wings do not mean it sounded like a bird.',
    },
    starter: false,
    colour: 'known',
    source: WIKI('Yi_(dinosaur)'),
  },
```

**Height.** My estimate is 0,18 m: with the sourced 0,6 m span and the broad-wing gliding reconstruction, I allow about 30% of span for the body, lowered feet and gently angled wings in the three-quarter pose.

**Numbers.** Wikipedia gives an estimated 380 g mass and an assumed wingspan of about 60 cm in both of its aerodynamic models. `lengthM` therefore means span here, explicitly marked `wingspan: true`, although the animal is a dinosaur. The card uses the complete article's approximately 159-million-year fossil date as a single point. Its HTML infobox instead spans 160 to 157 million years; the point date lies within that interval. These are modelled dimensions of the only known individual, described as adult. NHM's title is undefined. No body length or complete tail measurement was invented.

**Diet and flight.** The complete Wikipedia article does not settle diet. The University of Nottingham-hosted *Dinosaurs of China* exhibition guide explicitly labels Yi a probable omnivore, with insects, seeds and fruits as examples; that indexed guide excerpt was read. The card preserves “scientists think” and does not claim stomach-content evidence. Omnivory is a provisional catalogue choice. Gliding is supported in the article's discussion of Dececchi et al. 2020; powered flight and the exact membrane attachment remain unresolved. The specified broad-wing model is one reconstruction, not a complete preserved wing outline.

**Art brief line**

- `yi-qi` | Yi qi | Small scansoriopterygid dinosaur, not a pterosaur or a bat. Short blunt toothed head, feathered torso and legs with simple brush-like filaments, long forearms, elongated third fingers and a long styliform strut extending from each wrist. Skin membranes span fingers and wrist struts; choose the broad bat-model connection toward the torso as an explicit reconstruction. No long bird flight feathers and no oversized bat ears. Most of the tail is missing: keep its reconstructed outline modest rather than inventing spectacular streamers. | Pose: gliding in a slight front three-quarter view, both skin wings spread and feet lowered, wrist-supported wing outline clear. | dark grey-brown body plumage, restrained rusty-brown head feathers and brown wing membranes, slightly paler throat, no bright decorative hue

**Colour:** `known`, limited to direct pigment evidence and a cautious reconstruction. Xu et al. 2015 explicitly reports morphologically diverse melanosomes in Yi's filaments; the primary-paper abstract was read. The complete Wikipedia description distinguishes eumelanosomes in feather samples from phaeomelanosome-like bodies in head feathers and a membrane sample. This supports a restrained dark/brown reconstruction, not a measured full-body colour map. The exact rusty head, brown membrane and pale throat are uncertain art choices. The tag must not be explained to children as “we know every colour”.

**Sources**

- [Yi, complete article and HTML infobox](https://en.wikipedia.org/wiki/Yi_(dinosaur)): all card numbers, naming, farmer's find, feathers, membrane evidence, pigment observations and flight-model limits.
- [Xu et al. 2015](https://www.nature.com/articles/nature14423), primary-paper abstract read: unusual filaments, melanosomes, wrist rods and membrane patches; subscription body not read.
- [Dinosaurs of China exhibition guide](https://www.nottingham.ac.uk/research/groups/architecture-culture-and-tectonics/documents/dinosaurs-of-china-event-guide-by-nottingham-city-council.pdf), indexed Yi panel read: probable omnivory and English pronunciation. Direct web-tool PDF opening failed; the indexed panel, not a complete guide read, supports this diet choice.

---

## 9. Epidexipteryx (Jurassic)

```ts
  {
    id: 'epidexipteryx',
    name: 'Epidexipteryx',
    pronounce: { sv: 'e-pi-dek-SIP-te-ryx', en: 'eh-pih-dek-SIP-ter-iks' },
    meaning: { sv: 'Uppvisningsfjäder', en: 'Display feather' },
    group: 'dinosaur',
    period: 'jurassic',
    fromMya: 160,
    toMya: 154,
    lengthM: 0.445,
    heightM: 0.18, // Estimate; see Height below.
    weightKg: 0.164,
    sizeLike: { sv: 'Lättare än ett äpple, med långa svansfjädrar', en: 'Lighter than an apple, with long tail feathers' },
    diet: 'carnivore',
    found: { sv: 'Kina', en: 'China' },
    short: {
      sv: 'En liten fjäderklädd dinosaurie med fyra långa fjädrar som band från svansen.',
      en: 'A little feathered dinosaur with four long, ribbon-like feathers trailing from its tail.',
    },
    long: {
      sv: 'Epidexipteryx hade en liten kropp med enkla fjädrar och en kort bensvans. Från svansen stack långa, platta fjädrar ut som band. Forskare tror att de kan ha använts för att visa upp sig. Framtänderna var långa och pekade framåt. Forskare har föreslagit att de långa fingrarna hjälpte den att leta efter larver i träden. Fossilet visar inga vanliga vingpennor. Det betyder att fjädrar kunde ha andra uppgifter än att hjälpa ett djur att flyga.',
      en: 'Epidexipteryx had a small body with simple feathers and a short bony tail. Long, flat feathers trailed from its tail like ribbons. Scientists think they may have been used for display. Its front teeth were long and pointed forward. Scientists have suggested that its long fingers helped it search trees for grubs. The fossil shows no ordinary flight feathers. Feathers could therefore have jobs besides helping an animal fly.',
    },
    facts: [
      { sv: 'Fossilet visar fyra långa svansfjädrar.', en: 'The fossil shows four long tail feathers.' },
      { sv: 'Tänderna satt bara längst fram i käkarna.', en: 'Its teeth were only at the front of its jaws.' },
      { sv: 'Artnamnet hedrar forskaren Hu Yaoming.', en: 'Its species name honours the scientist Hu Yaoming.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Epidexipteryx lät. Fjädrar räcker inte för att visa om den kvittrade.',
      en: 'Nobody knows for sure what Epidexipteryx sounded like. Feathers alone cannot show whether it chirped.',
    },
    starter: false,
    colour: 'relatives',
    source: WIKI('Epidexipteryx'),
  },
```

**Height.** My estimate is 0,18 m: using the stated 0,25 m skeleton rather than its long trailing feathers, I allow 0,1 m hip height and another 0,08 m for the neck and head; the feathers trail mostly horizontally and do not add standing height.

**Numbers.** Wikipedia explicitly pairs a 25 cm skeleton, 44,5 cm including incomplete tail feathers, and the describers' 164 g mass estimate. The card uses the visible overall length, 0,445 m, and 0,164 kg. **The feather tips are incomplete, so this is the preserved/reconstructed visible extent, not a verified maximum adult length.** Paul's alternative 30 cm and 220 g are not mixed into that pair. The article's environment section gives about 160 or 154 million years; the card encodes those published alternatives as a broad 160 to 154 interval, not proof of continuous occupation. Its HTML infobox instead says 164 million years. That disagreement remains unresolved. NHM's title is undefined. Four tail feathers is an observed count, not a guess.

**Taxonomy and maturity.** The discovery section calls the specimen subadult, whereas its discussion of a later phylogenetic analysis refers to a full-grown specimen. Adult maximum size cannot be established from that conflict. The card represents the known animal without extrapolating to an invented adult size. The article also reports Cau 2024's proposed synonymy with Epidendrosaurus. Retaining Epidexipteryx follows the article's separate treatment, not a claim that the name is undisputed. The insect-larva interpretation is a hypothesis, so the diet is coded carnivore with that limit. A membrane wing has been suggested by comparison with Yi, but is not added to the illustration as a known feature.

**Art brief line**

- `epidexipteryx` | Epidexipteryx | Tiny feathered dinosaur based on the known fossil individual, with a short bony tail and four very long flat ribbon-like tail feathers, clearly separated rather than merged into a round fan. Short rounded head, long forward-tilted teeth at the front of the jaws, long slender fingers, simple fluffy body feathers. Small folded forelimbs without conventional bird flight feathers. Keep unpreserved membranes out of the visible reconstruction; adult maximum size is unverified. | Pose: standing in clear side view, four tail ribbons trailing diagonally backward and separated against white. | muted charcoal-brown body, paler warm-grey throat and belly, dark brown tail ribbons with subtle buff ends

**Colour:** `relatives`. Yi is another scansoriopterygid in the complete article's phylogenetic discussion and has direct melanosome evidence in Xu et al. 2015. This supports only a cautious dark/brown comparison, not Epidexipteryx's actual palette. Its dark fossil torso is not treated as a colour map: McNamara et al. 2018 specifically discusses possible internal-organ contributions to such dark patches, including Epidexipteryx. The buff ribbon ends and pale belly are guesses. No genus-specific feather hue was verified.

**Sources**

- [Epidexipteryx, complete article and HTML infobox](https://en.wikipedia.org/wiki/Epidexipteryx): all numbers, ribbon feathers, naming, teeth, inferred grub searching, conflicting ages/maturity and proposed synonymy.
- [Xu et al. 2015](https://www.nature.com/articles/nature14423), abstract read: direct melanosomes in the relative Yi, not Epidexipteryx itself.
- [McNamara et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6056411/), introduction and relevant discussion excerpt read: internal melanosomes can confound fossil colour interpretation; Epidexipteryx is among the examples discussed.

---

## 10. Kunpengopterus (Jurassic, flying reptile)

```ts
  {
    id: 'kunpengopterus',
    name: 'Kunpengopterus',
    pronounce: { sv: 'kun-peng-OP-te-rus', en: 'koon-peng-OP-ter-us' },
    meaning: { sv: 'Kun-Pengs vinge', en: 'Kun-Peng wing' },
    group: 'pterosaur',
    period: 'jurassic',
    fromMya: 160,
    toMya: 160,
    lengthM: 0.85,
    heightM: 0.26, // Estimate; see Height below.
    wingspan: true,
    weightKg: 0.22,
    sizeLike: { sv: 'Lätt som ett stort äpple', en: 'As light as a large apple' },
    diet: 'carnivore',
    found: { sv: 'Kina', en: 'China' },
    short: {
      sv: 'En liten flygödla vars tummar kunde gripa lite som våra. Den hade lång svans och var ingen dinosaurie.',
      en: 'A little pterosaur whose thumbs could grasp a bit like ours. It had a long tail and was not a dinosaur.',
    },
    long: {
      sv: 'Kunpengopterus hade vingar av hud, en lång nos med tänder och en lång svans. Arten som kallas Monkeydactyl hade en tumme som kunde möta de andra fingrarna. Forskare tror att det hjälpte den att hålla fast i grenar och klättra i träd. Namnet Kun-Peng kommer från en kinesisk berättelse om en stor fisk som kunde bli en fågel. Ett fossil som har förts till Kunpengopterus har hittats tillsammans med ägg. Det visar inte säkert hur ungarna sköttes.',
      en: 'Kunpengopterus had skin wings, a long toothed snout and a long tail. The species nicknamed Monkeydactyl had a thumb that could face its other fingers. Scientists think this helped it hold branches and climb trees. The name Kun-Peng comes from a Chinese story about a huge fish that could become a bird. A fossil assigned to Kunpengopterus has been found with eggs. That does not show for certain how its babies were cared for.',
    },
    facts: [
      { sv: 'Arten med griptummar fick sitt namn år 2021.', en: 'The species with grasping thumbs was named in 2021.' },
      { sv: 'Forskare använde röntgen för att se de små fingerbenen i stenen.', en: 'Scientists used X-rays to see the tiny finger bones inside the rock.' },
      { sv: 'Svansen var lång, till skillnad från Pteranodons.', en: 'Its tail was long, unlike Pteranodon\'s.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Kunpengopterus lät. Smeknamnet Monkeydactyl betyder inte att den lät som en apa.',
      en: 'Nobody knows for sure what Kunpengopterus sounded like. The nickname Monkeydactyl does not mean it sounded like a monkey.',
    },
    starter: false,
    colour: 'relatives',
    source: WIKI('Kunpengopterus'),
  },
```

**Height.** My estimate is 0,26 m: with a 0,85 m wingspan and wings spread nearly level I allow about 30% of span for the body, lowered feet and gently tilted wing outline; it is not a measured standing height.

**Numbers.** This genus card illustrates *K. antipollicatus*, the thumbed species. Its complete French Wikipedia article gives 85 cm span and about 160 million years, used as 0,85 m and a point date. The complete English genus article gives 110 to 220 g for the egg-associated “Mrs T” individual and reports its reassignment to *K. antipollicatus* in 2021. The card uses the upper published estimate, 0,22 kg. **The span and mass refer to different specimens assigned to the same species; they are not a measured pair for one animal.** The English infobox's 154-million-year genus date and the French fossil-database stage envelope of 167,7 to 150,8 million years differ from the species account's 160-million-year date; the card follows the latter, also reported in the original research release. NHM's title is undefined. The 2021 naming is in both complete articles.

**Diet and species limits.** `carnivore` is a provisional animal-prey interpretation, not a demonstrated meal from the thumbed species. The French article discusses possible prey capture, while the English genus article mentions a possibly regurgitated fish with *K. sinensis*. That fish must not be presented as direct evidence for *K. antipollicatus*. The child text therefore names no particular food. The grasping thumbs and climbing inference are supported by Zhou et al. 2021's abstract and the University of Birmingham research release. Head-crest sex differences are debated, so no rule that “all males had crests” is included. The illustration avoids a large speculative crest or a claimed tail vane.

**Art brief line**

- `kunpengopterus` | Kunpengopterus | Small long-tailed pterosaur, not a dinosaur, illustrating antipollicatus. Long low toothed snout, modest neck, short torso, long straight tapering tail, skin wings supported by the elongated fourth finger. The three small free fingers include a genuinely opposed thumb; keep them small and anatomically separate from the wing finger. Scientists infer fine body fuzz from relatives. No giant Pteranodon crest, no Anurognathus frog face, no bird flight feathers or unsupported oversized tail vane. | Pose: flying in a slight three-quarter side view with wings open, long tail clearly extending behind the body and free fingers partly spread. | warm smoky-grey fuzz, pale cream throat and belly, muted copper-brown wing membranes with darker outer edges, dark grey snout

**Colour:** `relatives`, weak transfer. Cincotta et al. 2022 reports different melanosome geometries in a tapejarid pterosaur's skin and feather-like structures; its abstract was read. This establishes broad pterosaur pigment possibilities, not a Kunpengopterus colour. The English genus article's yellow fossil discolouration is not interpreted as living yellow skin. Grey fuzz, copper-brown wings and dark edges are illustration choices. Exact fuzz coverage is inferred, not a demonstrated colour pattern for the thumbed animal.

**Sources**

- [Kunpengopterus, complete English article](https://en.wikipedia.org/wiki/Kunpengopterus): mass, species assignment, thumbs, name, tail, egg-associated specimen, reproductive and crest limits.
- [Kunpengopterus antipollicatus, complete French article](https://fr.wikipedia.org/wiki/Kunpengopterus_antipollicatus): numerical span, species point date, 2021 naming, micro-CT study and qualified prey discussion.
- [Zhou et al. 2021](https://www.sciencedirect.com/science/article/pii/S0960982221003699), abstract/highlights read: opposed thumbs and quantitative support for arborealism.
- [University of Birmingham research release, hosted by EurekAlert](https://www.eurekalert.org/news-releases/606847), release excerpt read: wing span, opposed thumbs, micro-CT and climbing interpretation.
- [Cincotta et al. 2022](https://www.nature.com/articles/s41586-022-04622-3), abstract read: pigment-bearing skin and feather-like structures in another pterosaur, not a species-specific hue.

---

## Baby-source entries

`babies.md` uses a two-column source table, so these are source rows, not invented `Baby` objects. They remain in this file under the brief's single-file rule. Absence of a verified claim here is not a global claim that no relevant fossil exists. Coastal reptiles are assessed individually: their `marine` tag alone does not establish live birth or justify an egg story.

| Djur | Källa |
|---|---|
| Tanystropheus | Hela artikeln https://en.wikipedia.org/wiki/Tanystropheus : de små djuren från Monte San Giorgio är inte automatiskt ungar av den stora arten; benvävnad visar att små T. longobardicus kunde vara vuxna. Det finns också ett exemplar från Kina som beskrivs som ungt. Artbestämda ägg, kläckningsmått och levande födsel verifierades inte. Inget påstående om att alla havsreptiler födde levande får överföras hit. |
| Cartorhynchus | Hela artikeln https://en.wikipedia.org/wiki/Cartorhynchus : det enda skelettet tolkas som troligen vuxet trots dåligt förbenade fenor, men en unge kan inte uteslutas. Det är inte en verifierad baby. Ägg, födelsesätt och nyföddas mått verifierades inte. |
| Heterodontosaurus | Hela artikeln https://en.wikipedia.org/wiki/Heterodontosaurus , avsnittet Growth and proposed sexual dimorphism: en ung skalle har redan betar och relativt stora ögon. Den föreslagna kroppsstorleken bygger på skalning, inte ett helt ungskelett, och används inte som säker kläckningsstorlek. Inga säkra artbestämda ägg eller uppgifter om föräldravård verifierades. |
| Scelidosaurus | Hela artikeln https://en.wikipedia.org/wiki/Scelidosaurus : flera ofullständiga unga skelett är kända, bland annat Owen-material och ett senare beskrivet exemplar från yngre lager. Owens gamla förslag om levande födsel var en spekulation, inte ett fynd av en dräktig mamma. Ägg, nykläckta ungars mått och föräldravård verifierades inte. |
| Shunosaurus | Hela artikeln https://en.wikipedia.org/wiki/Shunosaurus , avsnittet Fossil record: unga individer och nästan kompletta ungskelett är kända, däribland ZDM 5006. Inga artbestämda ägg, kläckningsmått eller uppgifter om när svansklubban utvecklades verifierades. Bon från andra långhalsar får inte kallas Shunosaurus-bon. |
| Miragaia | Hela artikeln https://en.wikipedia.org/wiki/Miragaia_longicollum : paratypen ML 433-A består av delar av bäcken och ryggkotor från ett ungt djur, funna med typmaterialet. Det bevisar inte föräldravård. Ägg, nykläckta ungars mått och deras halsproportioner verifierades inte. |
| Monolophosaurus | Hela artikeln https://en.wikipedia.org/wiki/Monolophosaurus : det enda säkra skelettet beskrivs som vuxet eller nästan vuxet. Guanlong får inte presenteras som dess unge; artikeln redovisar att det förslaget har avvisats. Ägg, nykläckta ungar och föräldravård verifierades inte. |
| Yi qi | Hela artikeln https://en.wikipedia.org/wiki/Yi_(dinosaur) : det enda kända exemplaret beskrivs som vuxet. Artbestämda ägg, ungar, kläckningsstorlek och tidig glidförmåga verifierades inte. Ingen påhittad babytext. |
| Epidexipteryx | Hela artikeln https://en.wikipedia.org/wiki/Epidexipteryx : mognadsgraden beskrivs olika i upptäcktsavsnittet och referatet av en senare analys. Fossilet får därför inte kallas nykläckt. Ägg, kläckningsmått och föräldravård verifierades inte. |
| Kunpengopterus | Hela artikeln https://en.wikipedia.org/wiki/Kunpengopterus : Mrs T, ursprungligen beskriven som Darwinopterus, har förts till Kunpengopterus och där till K. antipollicatus. Platta och motplatta visar ägg; artikeln beskriver ett mjukt, pergamentliknande skal. Taxonplaceringen är en del av tolkningen. Flygförmåga direkt efter kläckning, nedgrävning och liten föräldravård är hypoteser och ska inte skrivas som säkra artfakta. Ingen säker kläckningsstorlek eller äggfärg verifierades. |

## Palette and silhouette check against the existing fifty

The palettes were compared with section 6 of `dinosaur-colour.md` and batch 4's ten art lines. Anatomy carries recognition: Tanystropheus has feet, an almost pole-like neck and a long tail instead of Plesiosaurus's paddles and short tail; Cartorhynchus has a blunt snout and flukeless lizard outline instead of Ichthyosaurus's dolphin shape; Shunosaurus combines a sauropod body with a visible tail club. Miragaia's elongated plated neck separates it from Stegosaurus and Kentrosaurus. Yi's wrist-supported skin wings and Epidexipteryx's four separated ribbons differ from Archaeopteryx's feathered wings and Microraptor's four feather wings. Kunpengopterus supplies a long-tailed flying-reptile outline absent from the existing pterosaurs.

The closest remaining risks are Scelidosaurus versus the existing armoured quadrupeds, Monolophosaurus versus the two crested theropods, and Heterodontosaurus versus the existing small bipeds. Scelidosaurus needs its taller, narrower torso, layered neck collars and modest rear skull horns; Monolophosaurus needs a view that shows the single longitudinal crest; Heterodontosaurus needs the tusks visible at the slightly open mouth. These distinctions must be checked on the actual dark cutouts. This research does not claim a visual recognition test has passed.

Yi's restrained pigment-led grey/brown is deliberately retained despite overlap with other dark animals. Epidexipteryx has four ribbons rather than Microraptor's tail fan. Other choices add a light patched sauropod with a dark club, buff-edged neck plates, a pale single skull blade on plum-brown, and smoky-grey pterosaur fuzz with copper membranes. Relative-based pale undersides are plausible art choices, not new discoveries of species-specific countershading.

## Open doubts and integration limits

1. **Heights:** all ten are explicit editorial estimates of the illustrated pose. No measured height is claimed.
2. **Dates:** Tanystropheus uses a broad envelope around its selected Middle Triassic record; Cartorhynchus, Miragaia, Yi and Kunpengopterus use sourced point dates. Scelidosaurus, Shunosaurus, Monolophosaurus and Epidexipteryx have the source conflicts described above. The draft does not claim to resolve the underlying stratigraphy.
3. **Mass and maturity:** Cartorhynchus has radically different published masses and uncertain maturity. Epidexipteryx's feather tips and adult maximum size are unknown. Kunpengopterus combines size and mass estimates from different specimens assigned to the same species. None was silently replaced by a made-up average.
4. **Names and species:** Miragaia and Epidexipteryx have published synonymy proposals. Kunpengopterus's thumb and mass claims depend on the cited species assignments. The familiar separate card names are retained with those qualifications.
5. **Diet:** Heterodontosaurus may have included animal food; Yi's omnivory is an exhibition-guide hypothesis, not a verified meal; Epidexipteryx's grub searching and Kunpengopterus's animal prey are also interpretations. Specific unverified foods were omitted from their card facts.
6. **Colour, covering and sound:** direct pigment evidence is available for Yi, with no complete colour map. Four other tags rely on explicitly limited relatives. The other five palettes are guesses. Heterodontosaurus's filaments and Kunpengopterus's fuzz are inferred. No exact vocalisation was verified for any animal.
7. **Babies:** rows record evidence and limits rather than supplying unsupported hatchling stories. Egg colours, most hatchling sizes and parental care were not verified. The two coastal reptiles are not automatically assigned the reproductive biology of later ichthyosaurs or plesiosaurs.
8. **Integration:** no app code, images, sounds, baby data or other research files were edited. The existing deck still needs a separate integration task. No git initialization, staging, commit or history change is part of this single-file research job.

**Validation.** All ten fenced objects were extracted to a temporary file and compiled against the repository's actual `Dino` interface with strict TypeScript and no emitted files. A separate data check passed for ten unique ids absent from the existing fifty, assigned periods only, bilingual fields, positive measurements, ordered date endpoints, three facts per card, ten height explanations, ten art lines, ten colour explanations and ten baby-source rows. Swedish card text was checked for decimal points and the document for em dashes. This verifies structure and completeness; it does not resolve the scientific caveats above or test illustrations that have not been made.


