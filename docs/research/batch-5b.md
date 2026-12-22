# Batch 5b: ten new Cretaceous animals

Started 2026-10-28; completed 2026-10-29, with the system date checked before completing the file. The four finished animal sections from the interrupted run are retained unchanged. Ready-to-paste `Dino` objects using the existing `NHM` and `WIKI` helpers, bilingual children's text, one art brief line and colour tag per animal, and baby-source rows in the format of `babies.md`. Only this file is a repository deliverable.

**How it was checked.** The interrupted run records full Wikipedia article and NHM title checks for its four finished entries; their source notes are preserved below. For the six added entries, web searches were followed by reading the complete English Wikipedia article bodies and their downloaded HTML infoboxes. Their NHM directory URLs were downloaded and their actual HTML `<title>` inspected: Caudipteryx and Mononykus are valid; Pterodaustro, Nyctosaurus, Hesperornis and Jakapil return `undefined | Natural History Museum`. The earlier checks likewise found valid pages for Pachyrhinosaurus and Einiosaurus, and undefined titles for Archelon and Kosmoceratops. Missing directory pages are never used as numerical sources. Numbers come from the read directory pages or full Wikipedia articles, with conversions and rounding identified. Supplementary papers support anatomy, diet and pigment claims. The full Wikipedia Maastrichtian article was also read for Mononykus's stage boundaries.

**Colour checking.** The interrupted run reports HTTP 503 for its Europe PMC searches. On completion, the batch-3 query, `<genus> AND (melanosome OR melanin OR coloration OR colour OR pigment)`, succeeded for all six added selections, with the first five result titles read, or all results if fewer. Hit counts were Pterodaustro 9, Nyctosaurus 6, Caudipteryx 23, Mononykus 6, Hesperornis 23 and Jakapil 0. The Caudipteryx results included Roy et al.'s review and correction; no other returned title established a selected genus's own colour. Targeted web searches and the paper passages or abstracts identified below checked the positive claims. `guess` means no usable direct or sufficiently close pigment result was verified, not proof that none exists. `relatives` never establishes the depicted animal's exact hue or pattern. Caudipteryx has direct evidence, with specimen and sampling limits explained below.

**Spread.** Cretaceous 10. Diets: herbivore 4, carnivore 3, piscivore 2, omnivore 1. Here `carnivore` includes Mononykus's inferred insects and Pterodaustro's inferred small aquatic invertebrates. `piscivore` is a useful diet label for Hesperornis and Nyctosaurus, not a claim that either ate fish exclusively. Groups: dinosaur 7, pterosaur 2, marine 1. Hesperornis is a bird, therefore a dinosaur; Archelon is a marine turtle, not a dinosaur. Colour tags: known 1, relatives 6, guess 3.

**Selection.** All fifty existing ids in `src/dinos.ts` and `src/dinos-won.ts`, including batch 4's ten, were checked. None of these selections repeats them. Familiar Pachyrhinosaurus and Archelon lead; the remaining hooks are a bent nose horn, a frill of forward curls, a sieve jaw, an antler-like crest, a short feather-fan tail, tiny one-clawed arms, a wingless diving bird and a small armoured biped. Three ceratopsids are retained because their adult heads change the outline in different ways, rather than merely changing horn length. The specified views are essential. These are anatomical design checks, not a claim that finished silhouette art has been tested.

**Considered and left out.** Batch 4's Cretaceous exclusions stay excluded: Utahraptor, Tarbosaurus and Albertosaurus resemble existing hunters; Lambeosaurus overlaps Corythosaurus; Nigersaurus's muzzle is easily lost in side view; Concavenator's hump overlaps the existing unusual-backed theropods. Elasmosaurus would add an extreme neck, but its full Wikipedia article supplies no living body mass; the 360 kg mentioned there is collected fossil material, not the animal. Tupandactylus and Tapejara have excellent crests but no usable body mass in their full articles. Dsungaripterus has an upturned beak but likewise lacks a usable mass in its article. Tsintaosaurus has a striking crest, but overlaps the existing hadrosaurs and has disputed crest reconstructions. Gastonia and Sauropelta were considered on outline alone and left out because Borealopelta already supplies large shoulder spikes; no numerical research is claimed for those two. No batch-4 exclusion was reinstated.

**Editorial conventions.** All Swedish pronunciation guides are approximate reading aids. English guides are adapted from NHM where available; Pterodaustro follows AMNH, Mononykus uses the NHM-style alternative, and the others are editorial guides, not independently verified dictionary pronunciations. Code numbers use decimal points; Swedish prose uses decimal commas and spaces in thousands. Everyday size comparisons are loose comparisons. Every `heightM` is an editorial estimate of the full vertical extent of the proposed pose, including crests or lowered feet/flippers, not a measured fossil height. Uncertain sounds are left unknown rather than supplied with an invented call.

---

## 1. Pachyrhinosaurus (Cretaceous)

```ts
  {
    id: 'pachyrhinosaurus',
    name: 'Pachyrhinosaurus',
    pronounce: { sv: 'pa-ky-ri-no-SAU-rus', en: 'pack-ee-RINE-oh-SORE-us' },
    meaning: { sv: 'Tjocknosödla', en: 'Thick-nosed lizard' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 73.5,
    toMya: 71,
    lengthM: 8,
    heightM: 2.6, // Estimate; see Height below.
    weightKg: 4000,
    sizeLike: { sv: 'Lång som två bilar efter varandra', en: 'As long as two cars parked end to end' },
    diet: 'herbivore',
    found: { sv: 'Kanada och USA', en: 'Canada and USA' },
    short: {
      sv: 'En släkting till Triceratops med en stor, platt benknöl på nosen i stället för ett noshorn.',
      en: 'A relative of Triceratops with a big, flat bony lump on its nose instead of a nose horn.',
    },
    long: {
      sv: 'Pachyrhinosaurus hade ett stort huvud med benkrage, näbb och starka tänder för växter. På nosen och ovanför ögonen satt breda benknölar. Från kragen stack horn upp, men ansiktet saknade Triceratops långa horn. I Kanada har forskare hittat många skelett tillsammans, både unga och vuxna. Därför tror de att djuren levde i flock. En art levde så långt norrut som i Alaska, där vintern hade långa perioder av mörker.',
      en: 'Pachyrhinosaurus had a big head with a bony frill, a beak and strong teeth for plants. Broad bony lumps sat on its nose and above its eyes. Horns rose from the frill, but its face lacked the long horns of Triceratops. In Canada, scientists have found many skeletons together, both young and adult. That is why they think the animals lived in herds. One species lived as far north as Alaska, where winter brought long periods of darkness.',
    },
    facts: [
      { sv: 'Namnet betyder tjocknosödla.', en: 'Its name means thick-nosed lizard.' },
      { sv: 'En stor samling fossil hittades av en lärare i Kanada.', en: 'A large collection of fossils was found by a teacher in Canada.' },
      { sv: 'Ungarnas nosar såg annorlunda ut än de vuxnas.', en: 'The young had different-looking noses from the adults.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Pachyrhinosaurus lät. Benknölarna avslöjar inte vilket läte den hade.',
      en: 'Nobody knows for sure what Pachyrhinosaurus sounded like. Its bony lumps do not reveal its call.',
    },
    starter: false,
    colour: 'relatives',
    source: WIKI('Pachyrhinosaurus'),
  },
```

**Height.** My estimate is 2,6 m: for the stated 8 m quadruped I place the back near 2 m (25% of length), then allow 0,6 m more for the raised frill and its horns.

**Numbers.** NHM: 8 m, 4 000 kg, 74 to 68 million years ago, Canada and USA. Wikipedia: *P. canadensis* 6 to 8 m and 3 to 4 tonnes; the smaller *P. lakustai* and *P. perotorum* about 5 m and 2 tonnes. The card uses the upper *P. canadensis* estimates, which agree with NHM, and Wikipedia's genus interval of 73,5 to 71 million years. Wikipedia gives *P. lakustai* 73,5 to 72,5, *P. canadensis* about 73 to 71, and *P. perotorum* about 73. The card is genus-wide in date and distribution but depicts the large Canadian species, not an 8 m Alaskan individual. NHM's younger endpoint is not adopted.

**Art brief line**

- `pachyrhinosaurus` | Pachyrhinosaurus | Large four-legged ceratopsid, specifically the adult P. canadensis body and head. Heavy body, short tail, parrot-like beak, broad low flattened nasal boss and smaller brow bosses instead of long facial horns. Bony frill with a prominent pair of upward horns; use the P. canadensis frill, without P. lakustai's extra central comb. Reconstruct the boss covering conservatively as a thick pad, not a giant speculative rhinoceros horn. | Pose: standing in slight front three-quarter view facing left, broad nasal boss and both frill horns visible in the outer outline. | warm charcoal-brown upper body, cream underside, dark brown facial bosses, pale buff frill with a broad muted copper rim

**Colour:** `relatives`. Vinther et al. 2016, abstract read in the [author repository](https://research-information.bris.ac.uk/en/publications/3d-camouflage-in-an-ornithischian-dinosaur/), documents countershading and dark facial pigment in Psittacosaurus. Transfer to a much larger, later ceratopsian is weak. The pale belly and dark face are informed choices; copper frill and exact body shade are guesses. NHM says no Pachyrhinosaurus skin fossil is known, so neither scales nor feathers are a direct observation for this genus.

**Sources**

- [Wikipedia: Pachyrhinosaurus](https://en.wikipedia.org/wiki/Pachyrhinosaurus), complete article and infobox: species sizes, genus dates, boss and frill differences, Al Lakusta's discovery, mixed-age bonebeds and growth.
- [NHM: Pachyrhinosaurus](https://www.nhm.ac.uk/discover/dino-directory/pachyrhinosaurus.html), valid title: pronunciation, meaning, size, older dates, Alaska's dark winters and skin-evidence limits.
- [Hieronymus et al. 2009](https://doi.org/10.1002/ar.20985), abstract read: bony bosses and their inferred facial coverings. Exact soft-tissue outline remains reconstructed.

---

## 2. Archelon (Cretaceous, marine turtle)

```ts
  {
    id: 'archelon',
    name: 'Archelon',
    pronounce: { sv: 'AR-ke-lon', en: 'AR-keh-lon' },
    meaning: { sv: 'Tidig sköldpadda', en: 'Early turtle' },
    group: 'marine',
    period: 'cretaceous',
    fromMya: 80.2,
    toMya: 74.2,
    lengthM: 4.6,
    heightM: 1.4, // Estimate; see Height below.
    weightKg: 2200,
    sizeLike: { sv: 'En sköldpadda lika lång som en bil', en: 'A turtle as long as a car' },
    diet: 'carnivore',
    found: { sv: 'USA', en: 'USA' },
    short: {
      sv: 'En jättestor havssköldpadda med bred kropp och långa simfenor. Den var ingen dinosaurie.',
      en: 'A giant sea turtle with a broad body and long flippers. It was not a dinosaur.',
    },
    long: {
      sv: 'Archelon simmade i ett hav som en gång delade Nordamerika. Ovanpå kroppen fanns ett glest skelett av ben under en seg, läderlik täckning. Det var inte samma hårda skal som hos många sköldpaddor i dag. Framtill satt en kraftig, krokig näbb. Forskare tror att den åt havsdjur, men är inte säkra på vilka som var viktigast. De stora främre simfenorna gav kroppen fart genom vattnet. En av de största sköldpaddor som hittats hör till Archelon.',
      en: 'Archelon swam in a sea that once divided North America. On top of its body was an open framework of bones beneath a tough, leathery covering. It was not the same hard shell found in many turtles today. At the front was a strong, hooked beak. Scientists think it ate sea animals, but are unsure which were most important. Its large front flippers drove its body through the water. One of the biggest turtles ever found belongs to Archelon.',
    },
    facts: [
      { sv: 'Det största kända skelettet kallas Brigitta.', en: 'The largest known skeleton is nicknamed Brigitta.' },
      { sv: 'Näbben var krokig, lite som hos en rovfågel.', en: 'Its beak was hooked, a little like a bird of prey\'s.' },
      { sv: 'Fossil har hittats i både South Dakota och North Dakota.', en: 'Fossils have been found in both South Dakota and North Dakota.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Archelon lät. Forskarna har inte kunnat återskapa dess ljud.',
      en: 'Nobody knows for sure what Archelon sounded like. Scientists have not reconstructed its sounds.',
    },
    starter: false,
    colour: 'relatives',
    source: WIKI('Archelon'),
  },
```

**Height.** My estimate is 1,4 m: for the stated 4,6 m shallow-bodied turtle I allow 0,6 m of shell/body depth plus 0,8 m of downward front-flipper projection in the proposed swimming pose.

**Numbers.** Wikipedia gives the largest specimen 4,6 m from head to tail and 2,2 to 3,2 tonnes; the card uses 4,6 m and the lower published mass, 2 200 kg, not a newly calculated average. Its numerical infobox interval is 80,21 to 74,21 million years, rounded to 80,2 to 74,2. These are approximate occurrence bounds, not precise extinction dates; the article discusses possible younger survival. NHM's directory URL has the undefined title, so there is no valid directory comparison. The separate NHM turtle feature supports the general anatomy but is not used to bypass the permitted-number rule.

**Source disagreement worth preserving.** Wikipedia says Brigitta was discovered in 1992, but the specimen's [Vienna museum account](https://artsandculture.google.com/asset/giant-marine-turtle/7wHSsObK2gtSww) describes collection in the 1970s and acquisition in 1976; the [Black Hills Institute specimen account](https://www.bhigr.com/archelon-sea-turtle/) also says the 1970s. The card gives no discovery year. Wikipedia's leathery shell is an anatomical reconstruction, not preserved coloured leather.

**Art brief line**

- `archelon` | Archelon | Giant marine turtle, not a dinosaur. Broad shallow oval body with a leathery carapace over an open bony framework, not exposed ribs and not a high tortoise dome. Elongated head with a strong hooked beak, large powerful front flippers, smaller hind flippers and a visible tapering tail. Modest shell ridges are reconstructed; no decorative polygonal scutes asserted as known. | Pose: swimming in a slight upper-front three-quarter view facing left, wide turtle outline and both front flippers clearly separated from the body. | deep warm brown-grey upper shell, muted grey-brown head and flippers, pale sandy cream underside, subdued lighter flecks along the shell margin

**Colour:** `relatives`, very weak. Lindgren et al. 2014, [abstract and extended-data captions](https://www.nature.com/articles/nature12899) read, identifies eumelanin in the fossil turtle Eosphargis breineri. This is broad fossil marine-turtle evidence, not an Archelon result, and Archelon is not a leatherback ancestor. Dark pigment is plausible; the brown tone, flecks and pale belly are guesses, and countershading is not demonstrated for Archelon.

**Sources**

- [Wikipedia: Archelon](https://en.wikipedia.org/wiki/Archelon), complete article and infobox: size, mass, dates, naming, framework shell, beak, flippers, uncertain prey, Brigitta and Dakota localities.
- [NHM: Archelon, the biggest turtle to ever live](https://www.nhm.ac.uk/discover/giant-prehistoric-turtles.html), feature text read through web search: separate protostegid lineage and shell framework.
- [Lindgren et al. 2014](https://doi.org/10.1038/nature12899), abstract and relevant extended-data captions: fossil turtle pigment.

---

## 3. Einiosaurus (Cretaceous)

```ts
  {
    id: 'einiosaurus',
    name: 'Einiosaurus',
    pronounce: { sv: 'ej-ni-o-SAU-rus', en: 'eye-nee-oh-SORE-us' },
    meaning: { sv: 'Bisonödla', en: 'Bison lizard' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 74.5,
    toMya: 74,
    lengthM: 4.5,
    heightM: 1.8, // Estimate; see Height below.
    weightKg: 1300,
    sizeLike: { sv: 'Lång som en bil', en: 'As long as a car' },
    diet: 'herbivore',
    found: { sv: 'USA', en: 'USA' },
    short: {
      sv: 'En växtätare med ett noshorn som hos vissa vuxna böjde sig framåt och nedåt som en krok.',
      en: 'A plant-eater whose nose horn curved forwards and downwards like a hook in some adults.',
    },
    long: {
      sv: 'Einiosaurus var släkt med Styracosaurus men hade ett annorlunda huvud. Hos vissa vuxna böjde sig noshornet nedåt, medan andra hade ett rakare horn. Från benkragen stack ett par långa taggar bakåt. Den gick på fyra starka ben och bet av växter med näbben. Längre in i munnen satt täta rader av tänder. Många ben har hittats tillsammans i Montana, så forskare tror att djuren levde i flock.',
      en: 'Einiosaurus was related to Styracosaurus but had a different head. In some adults the nose horn curved downwards, while others had a straighter horn. A pair of long spikes pointed backwards from the bony frill. It walked on four strong legs and cropped plants with its beak. Further inside its mouth were tightly packed rows of teeth. Many bones have been found together in Montana, so scientists think the animals lived in herds.',
    },
    facts: [
      { sv: 'Ordet för bison i namnet kommer från svartfotsfolkets språk.', en: 'The word for bison in its name comes from the Blackfeet language.' },
      { sv: 'Den hade inga långa horn ovanför ögonen som Triceratops.', en: 'It did not have long horns above its eyes like Triceratops.' },
      { sv: 'Forskare har hittat ben från både unga och vuxna djur.', en: 'Scientists have found bones from both young and adult animals.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Einiosaurus lät. Ett krokigt horn berättar inte vilket ljud den gjorde.',
      en: 'Nobody knows for sure what Einiosaurus sounded like. A hooked horn does not tell us what sound it made.',
    },
    starter: false,
    colour: 'relatives',
    source: WIKI('Einiosaurus'),
  },
```

**Height.** My estimate is 1,8 m: for the stated 4,5 m compact quadruped I estimate the back at 1,2 m and add 0,6 m for the frill/spike tops; the nose hook points down and adds no height.

**Numbers.** NHM: 6 m, no mass, 74 million years ago, USA. Wikipedia: Paul's paired estimate of 4,5 m and 1,3 tonnes, and an infobox range of 74,5 to 74 million years. The card follows Wikipedia's paired size and dates, converting the mass to 1 300 kg. The hook is not universal: the article describes both erect and strongly curved adult horn cores, so both card and art identify the curved adult morph rather than every individual. The genus meaning is the sourced Blackfeet/Greek combination, not a claim that it is related to modern bison.

**Art brief line**

- `einiosaurus` | Einiosaurus | Compact heavy ceratopsid on four legs, short tail, narrow pointed snout ending in a beak. Depict the adult morph with one strongly forward-and-downward curving nasal horn, clearly hooked over the snout. No long brow horns. Relatively small frill with one main pair of long backward-projecting spikes and smaller marginal ornaments, not Styracosaurus's many radiating long spikes. | Pose: walking in slight side three-quarter view facing left, nose hook and both main frill spikes clear of the body outline. | dusty plum-brown body, cream belly, pale horn-coloured nose hook and frill spikes, muted cream frill with narrow dark plum edging

**Colour:** `relatives`. Same weak Psittacosaurus evidence as Pachyrhinosaurus, [Vinther et al. 2016 abstract](https://research-information.bris.ac.uk/en/publications/3d-camouflage-in-an-ornithischian-dinosaur/). Countershading and facial darkening are permitted illustration choices, not verified Einiosaurus features. Plum body and frill pattern are guesses.

**Sources**

- [Wikipedia: Einiosaurus](https://en.wikipedia.org/wiki/Einiosaurus), complete article and infobox: paired length/mass, dates, variable nasal horns, frill spikes, dental batteries, mixed-age bonebeds and name.
- [NHM: Einiosaurus](https://www.nhm.ac.uk/discover/dino-directory/einiosaurus.html), valid title: pronunciation, meaning, 6 m alternative and downward-curving nasal horn.

---

## 4. Kosmoceratops (Cretaceous)

```ts
  {
    id: 'kosmoceratops',
    name: 'Kosmoceratops',
    pronounce: { sv: 'kos-mo-SE-ra-tops', en: 'koz-mo-SER-uh-tops' },
    meaning: { sv: 'Prytt hornansikte', en: 'Ornate horned face' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 76,
    toMya: 75.9,
    lengthM: 4.5,
    heightM: 1.8, // Estimate; see Height below.
    weightKg: 1200,
    sizeLike: { sv: 'Ungefär lika lång som en bil', en: 'About as long as a car' },
    diet: 'herbivore',
    found: { sv: 'USA', en: 'USA' },
    short: {
      sv: 'En växtätare med horn som böjde sig åt sidorna och en bred krage med framåtböjda krokar.',
      en: 'A plant-eater with horns that curved out to the sides and a wide frill with forward-curving hooks.',
    },
    long: {
      sv: 'Kosmoceratops hade ett huvud fullt av märkliga former. Hornen ovanför ögonen pekade utåt och böjde sig sedan nedåt. Benkragen var kort men mycket bred, med en rad hornliknande krokar längs kanten. De flesta böjde sig framåt över kragen. Forskare tror att utsmyckningen användes för att visa upp sig för andra djur av samma sort. Munnen hade en näbb framtill och många tätt packade tänder längre bak som kunde klippa sönder växter.',
      en: 'Kosmoceratops had a head full of strange shapes. The horns above its eyes pointed outwards and then curved down. Its bony frill was short but very wide, with a row of horn-like hooks along the edge. Most curved forwards over the frill. Scientists think the ornaments were used for display to other animals of the same kind. Its mouth had a beak at the front and many tightly packed teeth further back that could slice plants.',
    },
    facts: [
      { sv: 'Huvudet hade sammanlagt 15 stora horn och hornliknande utskott.', en: 'Its head had 15 large horns and horn-like projections altogether.' },
      { sv: 'Fossilen hittades i Utah i USA.', en: 'Its fossils were found in Utah in the USA.' },
      { sv: 'Artnamnet hedrar Scott Richardson, som hittade fossilen.', en: 'Its species name honours Scott Richardson, who found the fossils.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Kosmoceratops lät. Huvudets utsmyckning bevarar inte djurets röst.',
      en: 'Nobody knows for sure what Kosmoceratops sounded like. Its head ornaments do not preserve its voice.',
    },
    starter: false,
    colour: 'relatives',
    source: WIKI('Kosmoceratops'),
  },
```

**Height.** My estimate is 1,8 m: for the stated 4,5 m quadruped I estimate the back near 1,2 m and allow 0,6 m above that for the raised frill, with its hooks curved forward rather than towering vertically.

**Numbers.** Wikipedia pairs 4,5 m with 1,2 tonnes, used together here as 4,5 m and 1 200 kg. Its lead/infobox and final biogeographic discussion give 76 to 75,9 million years, used in the object. The paleoenvironment section also discusses formation sediments spanning 76,4 to 75,5; that is not substituted for the narrower taxon interval. The 15 counts both horns and horn-like ornaments, not 15 identical facial horns. The article describes ten large frill-edge ornaments, eight curved forward and two to the sides. NHM's directory title is undefined. A Utah museum release offers larger estimates, but the permitted numerical source here is Wikipedia. Canadian skull CMN 8801 has a disputed referral and is left out of `found`.

**Art brief line**

- `kosmoceratops` | Kosmoceratops | Four-legged heavy ceratopsid with a short tail and triangular plant-cropping beak. Short very broad frill with ten main hooked ornaments along its rear margin, eight curled forward over the frill and the outer pair to the sides. Brow horns extend outward, curve down and end in pointed tips; small blade-like nasal horn and prominent cheek horns. Keep the low curled fringe distinct from Styracosaurus's long straight radial spikes. | Pose: standing in front three-quarter view facing left, both sideways brow horns and the curled upper frill edge readable in silhouette. | sandy grey-brown body with a dark brown face, cream underside, pale frill bearing two large muted olive patches, dark brown hook tips

**Colour:** `relatives`. [Vinther et al. 2016 abstract](https://research-information.bris.ac.uk/en/publications/3d-camouflage-in-an-ornithischian-dinosaur/) supports shading and dark facial pigment only in Psittacosaurus. This is weak transfer across very different ceratopsians. The olive frill patches, horn tips and exact pattern are guesses.

**Sources**

- [Wikipedia: Kosmoceratops](https://en.wikipedia.org/wiki/Kosmoceratops), complete article and infobox: all object measurements, dates, ornament counts/orientations, teeth, discovery, naming, subadults and Canadian-referral dispute.
- [Sampson et al. 2010 research announcement, Natural History Museum of Utah](https://nhmu.utah.edu/press/amazing-horned-dinosaurs-unearthed-lost-continent), read through web search: skull ornamentation and herbivory; its alternative mass is not used.


---

## 5. Pterodaustro (Cretaceous, flying reptile)

```ts
  {
    id: 'pterodaustro',
    name: 'Pterodaustro',
    pronounce: { sv: 'te-ro-DAUS-tro', en: 'tair-o-DOW-stro' },
    meaning: { sv: 'Vinge från söder', en: 'Wing from the south' },
    group: 'pterosaur',
    period: 'cretaceous',
    fromMya: 105,
    toMya: 105,
    lengthM: 3,
    heightM: 0.8, // Estimate; see Height below.
    wingspan: true,
    weightKg: 9.2,
    sizeLike: { sv: 'Vingar bredare än en säng är lång', en: 'Wings wider than a bed is long' },
    diet: 'carnivore',
    found: { sv: 'Argentina', en: 'Argentina' },
    short: {
      sv: 'En flygödla med uppåtböjd nos och tänder som en sil. Den var ingen dinosaurie.',
      en: 'A pterosaur with an upturned snout and teeth like a sieve. It was not a dinosaur.',
    },
    long: {
      sv: 'Pterodaustro hade en lång nos som böjde sig kraftigt uppåt. I underkäken satt mycket tunna tänder, tätt som borsten i en borste. Forskare tror att den silade små vattendjur ur vattnet med dem, ungefär som en flamingo gör med sin näbb. I överkäken satt små, korta tänder. Fossil har också hittats med små stenar i magen. Forskare tror att stenarna hjälpte till att bearbeta maten. I Argentina finns fossil från både ägg och vuxna djur.',
      en: 'Pterodaustro had a long snout that curved sharply upwards. Its lower jaw held very thin teeth, packed like the bristles of a brush. Scientists think it used them to strain tiny water animals from the water, a little like a flamingo does with its bill. Its upper jaw held small, short teeth. Some fossils also have little stones in the belly. Scientists think the stones helped process its food. Argentina has fossils of both eggs and adults.',
    },
    facts: [
      { sv: 'I underkäken satt ungefär 1 000 borstlika tänder.', en: 'Its lower jaw held about 1,000 bristle-like teeth.' },
      { sv: 'Ett fossil visar en unge som fortfarande låg i sitt ägg.', en: 'One fossil shows a baby still inside its egg.' },
      { sv: 'Namnet betyder vinge från söder.', en: 'Its name means wing from the south.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Pterodaustro lät. Likheten med en flamingo berättar inte vilket läte den hade.',
      en: 'Nobody knows for sure what Pterodaustro sounded like. Looking a little like a flamingo does not tell us its call.',
    },
    starter: false,
    colour: 'relatives',
    source: WIKI('Pterodaustro'),
  },
```

**Height.** My estimate is 0,8 m: for the stated 3 m wingspan I allow 0,5 m for the long neck and body above the supporting limbs, plus 0,3 m for the raised, upturned snout in the proposed folded-wing pose.

**Numbers.** Wikipedia explicitly pairs a maximum adult wingspan of about 3 m with a maximum mass of about 9,2 kg, citing Naish et al. 2021; those paired upper estimates are used here. Its lead and numerical infobox give about 105 million years ago, so both date fields use that point date. The approximately 1 000 lower-jaw teeth and embryo in an egg are in the full article. An older Chilean record belongs to Domeykodactylus and is excluded from `found`. NHM's directory title is undefined, so no NHM numerical comparison is available. AMNH's educational page gives a smaller wingspan, but it is used for pronunciation and the feeding explanation, not the card's numbers. The diet field means inferred small animal prey; it does not rule out algae or other material entering the filter.

**Art brief line**

- `pterodaustro` | Pterodaustro | Flying reptile, not a dinosaur. Long low skull and exceptionally long narrow jaws curving strongly upward, with a dense fringe of fine bristle-like teeth in the lower jaw and tiny upper teeth. Long neck and torso, relatively short hind legs with large feet, skin wings folded as supporting forelimbs, slender tail. Scientists infer a fine body fuzz from other pterosaurs; coverage is reconstructed. No tall head crest. | Pose: standing on all four limbs in near-side view facing left, folded wings low, neck raised enough to separate the upturned sieve jaw from the body. No water or ground. | muted chestnut-grey body fuzz, sandy cream throat and underside, dark brown folded wing membranes, pale horn-coloured jaws and fine teeth

**Colour:** `relatives`, weak. [Cincotta et al. 2022, abstract and specimen caption](https://pubmed.ncbi.nlm.nih.gov/35444275/) describes melanosomes in Tupandactylus skin and filamentous covering, with different populations in different tissues. This supports the possibility of varied pigmentation in a distant pterosaur relative, not this brown palette or Pterodaustro's precise covering. The familiar pink reconstruction is a diet-based suggestion, not a fossil colour result, and is not used here.

**Sources**

- [Wikipedia: Pterodaustro](https://en.wikipedia.org/wiki/Pterodaustro), complete article and downloaded numerical infobox: paired size and mass, point date, name, curved jaws, tooth count, gastroliths, embryo and erroneous Chilean referral.
- [AMNH: Pterodaustro guinazui](https://www.amnh.org/explore/ology/ology-cards/359-pterodaustro-guinazui), page text read through web search: pronunciation and inferred filter feeding on small aquatic invertebrates.
- [Cincotta et al. 2022](https://doi.org/10.1038/s41586-022-04622-3), abstract and relevant pigment passages read through web search: relative's pigment evidence; complete paper not read.

---

## 6. Nyctosaurus (Cretaceous, flying reptile)

```ts
  {
    id: 'nyctosaurus',
    name: 'Nyctosaurus',
    pronounce: { sv: 'nyk-to-SAU-rus', en: 'nik-toh-SORE-us' },
    meaning: { sv: 'Nattödla', en: 'Night lizard' },
    group: 'pterosaur',
    period: 'cretaceous',
    fromMya: 85,
    toMya: 84.5,
    lengthM: 2.72,
    heightM: 1, // Estimate; see Height below.
    wingspan: true,
    weightKg: 1.86,
    sizeLike: { sv: 'Breda vingar, men lättare än de flesta katter', en: 'Wide wings, but lighter than most cats' },
    diet: 'piscivore',
    found: { sv: 'USA', en: 'USA' },
    short: {
      sv: 'En flygödla med en jättestor, kluven kam på huvudet. Den var ingen dinosaurie.',
      en: 'A pterosaur with an enormous forked crest on its head. It was not a dinosaur.',
    },
    long: {
      sv: 'Nyctosaurus flög över ett hav där delar av USA ligger i dag. Den hade långa, smala vingar och en lång, spetsig näbb. Forskare tror att den fångade fisk och kunde glidflyga långa sträckor. På vissa vuxna skallar finns en stor kam med en gren uppåt och en bakåt. Forskare tror att kammen användes för att visa upp sig. Unga djur saknade den stora kammen. Händerna saknade de små gripfingrar som många andra flygödlor hade.',
      en: 'Nyctosaurus flew above a sea where parts of the USA lie today. It had long, narrow wings and a long, pointed beak. Scientists think it caught fish and could soar for long distances. Some adult skulls have a huge crest with one branch pointing up and another pointing back. Scientists think the crest was used for display. Young animals lacked the big crest. Its hands lacked the small grasping fingers found in many other pterosaurs.',
    },
    facts: [
      { sv: 'På vissa vuxna var kammen minst 55 centimeter hög.', en: 'In some adults the crest was at least 55 centimetres tall.' },
      { sv: 'Den levde på samma plats och samtidigt som Pteranodon.', en: 'It lived in the same place and at the same time as Pteranodon.' },
      { sv: 'Namnet betyder nattödla, men bevisar inte att den var vaken på natten.', en: 'Its name means night lizard, but does not prove it was active at night.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Nyctosaurus lät. Den kluvna kammen har inte visats fungera som ett ljudrör.',
      en: 'Nobody knows for sure what Nyctosaurus sounded like. Its forked crest has not been shown to work as a sound tube.',
    },
    starter: false,
    colour: 'relatives',
    source: WIKI('Nyctosaurus'),
  },
```

**Height.** My estimate is 1 m: above a roughly level wing plane I allow 0,25 m for body and raised head plus the stated 0,55 m crest, and 0,2 m below it for the body and lowered feet, with wings kept nearly level.

**Numbers.** Wikipedia reports a paired 2,72 m wingspan and 1,86 kg mass estimate for *N. gracilis*, used without mixing them with the article's other wingspan estimates. It gives a 55 cm or taller adult crest and the Kansas occurrence interval of 85 to 84,5 million years ago. These are fossil occurrence bounds, not proof of the genus's complete lifespan. The crest specimens KJ1 and KJ2 were not assigned to a species, so the art combines a genus-level diagnostic crest with the published *N. gracilis* scale rather than claiming these measurements all belong to one skeleton. Brazilian “N. lamegoi” has disputed generic placement and is excluded. NHM's title is undefined. The article does not supply direct stomach-content evidence of fish for Nyctosaurus; its inferred diet is checked against Bestwick et al.'s review.

**Art brief line**

- `nyctosaurus` | Nyctosaurus | Flying reptile, not a dinosaur. Small light body, long narrow skin wings, short hind limbs and tiny tail, long pointed toothless jaws. Huge forked bony crest rises from a common stalk at the back of the skull, one long prong upward and one backward, an open angular outline rather than Pteranodon's single swept blade. No skin sail filling the fork: that membrane has no fossil confirmation. No small free grasping fingers at the wing wrist. Scientists infer fine body fuzz from relatives. | Pose: soaring in slight side three-quarter view facing left, wings nearly level and spread, head and the entire open crest clear of both wings. | pale warm grey-buff body, cream underside, muted brown-grey wing membranes with darker outer margins, deep chestnut crest and pale grey pointed jaws

**Colour:** `relatives`, weak. [Cincotta et al. 2022](https://pubmed.ncbi.nlm.nih.gov/35444275/) supports different pigment populations in another pterosaur's crest skin and covering. Nyctosaurus is from a different family. Neither its chestnut crest nor its wing margins are known; both are design choices. The lack of a sail follows the anatomical argument summarized in Wikipedia, independently of the colour evidence.

**Sources**

- [Wikipedia: Nyctosaurus](https://en.wikipedia.org/wiki/Nyctosaurus), complete article and numerical infobox: paired span/mass, dates, crest measurements and species limits, pointed jaws, absent free fingers, juveniles and contemporaries.
- [Bestwick et al. 2018](https://doi.org/10.1111/brv.12431), Nyctosauridae subsection read through web search: fish-eating interpretations rest on anatomy, environment and functional comparisons, rather than Nyctosaurus stomach contents.
- [Cincotta et al. 2022](https://doi.org/10.1038/s41586-022-04622-3), abstract and relevant pigment passages: distant relative's pigment, no Nyctosaurus hue.

---

## 7. Caudipteryx (Cretaceous)

```ts
  {
    id: 'caudipteryx',
    name: 'Caudipteryx',
    pronounce: { sv: 'kau-DIP-te-ryx', en: 'caw-DIP-ter-iks' },
    meaning: { sv: 'Svansfjäder', en: 'Tail feather' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 124.6,
    toMya: 124.6,
    lengthM: 0.89,
    heightM: 0.5, // Estimate; see Height below.
    weightKg: 5,
    sizeLike: { sv: 'Ungefär lika tung som en katt', en: 'About as heavy as a cat' },
    diet: 'omnivore',
    found: { sv: 'Kina', en: 'China' },
    short: {
      sv: 'En liten fjäderklädd dinosaurie med kort svans och en solfjäder av långa svansfjädrar.',
      en: 'A small feathered dinosaur with a short tail and a fan of long tail feathers.',
    },
    long: {
      sv: 'Caudipteryx såg fågellik ut men kunde inte flyga. På de korta armarna satt långa fjädrar, och svansen slutade i en fjädervippa. Den lilla, korta nosen hade några få tänder längst fram i överkäken. Forskare tror att den åt både smådjur och växter. Stenar som hittats i magen kan ha hjälpt till att bearbeta maten. Spår i fossil får forskare att tro att vissa fjädrar var svarta. Svansfjädrarna visar också mörka och ljusa band.',
      en: 'Caudipteryx looked bird-like but could not fly. Long feathers grew on its short arms, and its tail ended in a feather fan. Its small, short snout had a few teeth at the front of the upper jaw. Scientists think it ate both small animals and plants. Stones found in its belly may have helped process the food. Traces in fossils lead scientists to think some feathers were black. The tail feathers also show dark and light bands.',
    },
    facts: [
      { sv: 'Namnet betyder svansfjäder.', en: 'Its name means tail feather.' },
      { sv: 'Vissa av armfjädrarna var 15 till 20 centimeter långa.', en: 'Some of its arm feathers were 15 to 20 centimetres long.' },
      { sv: 'Fossilen är så fina att man kan se fjädrarna.', en: 'Its fossils are so fine that the feathers can be seen.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Caudipteryx lät. Fjädrar betyder inte att den sjöng som en fågel.',
      en: 'Nobody knows for sure what Caudipteryx sounded like. Having feathers does not mean it sang like a bird.',
    },
    starter: false,
    colour: 'known',
    source: WIKI('Caudipteryx'),
  },
```

**Height.** My estimate is 0,5 m: for the stated 0,89 m bird-like biped I place the hips around 0,3 m and add 0,2 m for the raised neck and head, with the tail fan held below the head top.

**Numbers.** NHM: 1 m, 2 kg, 125 to 122 million years ago, omnivore, China. Wikipedia: 72,5 to 89 cm long, about 5 kg, and about 124,6 million years ago. The object follows Wikipedia, converting its upper length to 0,89 m and using its point date in both fields. Wikipedia also gives 15 to 20 cm arm feathers. This is not a newly interpolated mass. The dinosaur status follows the article's consensus oviraptorosaur classification; historical disagreements about bird relationships are not turned into a claim that it flew. Omnivory is inferred; the Australian Museum stresses a largely plant-based diet while allowing animal food.

**Art brief line**

- `caudipteryx` | Caudipteryx | Small feathered oviraptorosaur on two long legs, plump compact body, slender curved neck, short boxy head with a low beak-like snout and a few small teeth at the front of the upper jaw. No tall Oviraptor-like head crest. Short bony tail ending in a prominent fan of long pennaceous feathers; short arms with long symmetrical feather fans, not flight-capable wings. | Pose: standing in slight side three-quarter view facing left, tail fan opened and angled upward but below head height, both short arm fans held away from the body. | matte charcoal-black main plumage, tail fan with alternating dark and pale bands, modest cream throat and lower belly as an explicitly guessed addition, warm grey legs and muted horn-coloured snout

**Colour:** `known`, limited to direct fossil evidence, not a complete body-colour map. [Li et al. 2014](https://www.nature.com/articles/nature12973), abstract and extended-data sampling captions read through web search, identifies sampled *C. zoui* PMOL AD00020. [Roy et al.'s corrected evidence table](https://pmc.ncbi.nlm.nih.gov/articles/PMC10117546/), table text read through web search, summarizes elongated feather melanosomes as supporting black and alternating darker/lighter tail bands, while noting the lack of chemical testing. The black inference is morphology-based; it does not establish every feather's colour. The exact width of the bands, white versus cream in the light bands, belly, bare parts and every unsampled area remain guesses. No whole-body iridescence claim is made.

**Sources**

- [Wikipedia: Caudipteryx](https://en.wikipedia.org/wiki/Caudipteryx), complete article and infobox: length, mass, point date, feather lengths, short tail, skull, gastroliths and inferred omnivory.
- [NHM: Caudipteryx](https://www.nhm.ac.uk/discover/dino-directory/caudipteryx.html), valid downloaded title and page text: pronunciation, name, alternative numbers, teeth, tail fan and diet.
- [Australian Museum: Caudipteryx zoui](https://australian.museum/learn/dinosaurs/fact-sheets/caudipteryx-zoui/), text read through web search: feather covering, mostly plant food with some animal food and possible display.
- [Li et al. 2014](https://doi.org/10.1038/nature12973), abstract and sampling captions, and [Roy et al. correction](https://doi.org/10.1111/brv.12901), evidence-table text: pigment evidence and its limits. Neither complete paper was read.

---

## 8. Mononykus (Cretaceous)

```ts
  {
    id: 'mononykus',
    name: 'Mononykus',
    pronounce: { sv: 'mo-no-NY-kus', en: 'MON-oh-NY-kus' },
    meaning: { sv: 'En klo', en: 'One claw' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 72.2,
    toMya: 66,
    lengthM: 1,
    heightM: 0.5, // Estimate; see Height below.
    weightKg: 3.5,
    sizeLike: { sv: 'Lång som en meterlinjal, men lätt som en katt', en: 'As long as a metre stick, but as light as a cat' },
    diet: 'carnivore',
    found: { sv: 'Mongoliet', en: 'Mongolia' },
    short: {
      sv: 'En liten dinosaurie med långa ben och pyttesmå armar. Varje hand hade en enda stor klo.',
      en: 'A small dinosaur with long legs and tiny arms. Each hand had one big claw.',
    },
    long: {
      sv: 'Mononykus hade långa, smala bakben men mycket korta och kraftiga armar. På varje hand satt en stor klo. Forskare tror att den kunde bryta upp insektsbon med klorna och äta djuren där inne. De tror också att kroppen hade fjädrar, eftersom man har hittat spår av fjädrar hos en nära släkting. Själva Mononykus är känd från ofullständiga skelett. Därför måste forskare använda släktingar som hjälp när de försöker förstå hur hela djuret såg ut.',
      en: 'Mononykus had long, thin hind legs but very short, powerful arms. Each hand carried one large claw. Scientists think it could break into insect nests with its claws and eat the animals inside. They also think its body had feathers, because feather traces have been found in a close relative. Mononykus itself is known from incomplete skeletons. That means scientists must use relatives to help them work out what the whole animal looked like.',
    },
    facts: [
      { sv: 'Klon på handen var ungefär 7,5 centimeter lång.', en: 'The claw on its hand was about 7.5 centimetres long.' },
      { sv: 'Det första namnet fick ändras eftersom en skalbagge redan hette så.', en: 'Its first name had to change because a beetle already had that name.' },
      { sv: 'Namnet syftar på den stora klon på varje hand.', en: 'Its name refers to the big claw on each hand.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Mononykus lät. Ett möjligt bra hörselsinne berättar inte vilket läte den gjorde.',
      en: 'Nobody knows for sure what Mononykus sounded like. Possibly having good hearing does not tell us its call.',
    },
    starter: false,
    colour: 'guess',
    source: WIKI('Mononykus'),
  },
```

**Height.** My estimate is 0,5 m: for the stated 1 m long-legged biped I place the hips near 0,3 m and add 0,2 m for the neck and small raised head; the long tail stays roughly horizontal.

**Numbers.** NHM: 1 m, no mass, 81 to 68 million years ago, China and Mongolia, diet unknown. Wikipedia: 1 to 1,2 m, 3,5 kg, Mongolia, Maastrichtian in the downloaded infobox. The card uses the 1 m lower length and stated mass, and the full Wikipedia Maastrichtian article's present boundaries of 72,2 to 66 million years. **These are the bounds of the stated stage, not demonstrated first and last Mononykus occurrences.** This avoids copying the NHM interval, which starts before that stage. The article's 7,5 cm claw measurement is used directly. `carnivore` covers its hypothesized insect diet; it is not a confirmed list of prey. Material formerly called Mononykus was reassigned to Shuvuuia, so China's inclusion, complete skull details and old museum reconstructions are not adopted uncritically.

**Art brief line**

- `mononykus` | Mononykus | Small lightly built biped with long slender hind legs, level narrow body, long thin balancing tail and slender neck. Extremely short stout forearms, each ending in one clearly visible large digging claw, held away from the chest so the single-claw outline is readable. Small reconstructed head; skull and parts of the body require cautious comparison with relatives. Scientists infer a shaggy feather coat from Shuvuuia; no broad wing fans or invented owl facial disc. | Pose: walking in slight front three-quarter view facing left, both tiny arms exposed and one single claw especially clear against the white background. | sandy buff body with a narrow dark brown stripe along the back and tail, cream underside and throat, muted rusty face, warm grey feet and pale horn-coloured claws

**Colour:** `guess`. Neither the Europe PMC title screen nor targeted search verified a Mononykus pigment result or a sufficiently close relative's usable colour reconstruction. Feather inference from Shuvuuia is separate from colour evidence. The sand colour, back stripe and rusty face are all editorial choices. A possible facial disc and owl-like hearing are not used to invent owl plumage.

**Sources**

- [Wikipedia: Mononykus](https://en.wikipedia.org/wiki/Mononykus), complete article and downloaded infobox: length, mass, claw measurement, Mongolia, stage, incomplete remains, Shuvuuia reassignments, inferred feathers and insect feeding, beetle-name conflict.
- [NHM: Mononykus](https://www.nhm.ac.uk/discover/dino-directory/mononykus.html), valid downloaded title and full page text: alternative pronunciation, name, length, broader dates and country list, unknown diet.
- [Wikipedia: Maastrichtian](https://en.wikipedia.org/wiki/Maastrichtian), complete article body: present stage boundaries used only as a broad temporal envelope.

---

## 9. Hesperornis (Cretaceous, diving bird)

```ts
  {
    id: 'hesperornis',
    name: 'Hesperornis',
    pronounce: { sv: 'hes-per-OR-nis', en: 'hess-per-OR-nis' },
    meaning: { sv: 'Fågel från väster', en: 'Western bird' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 83.6,
    toMya: 72,
    lengthM: 1.5,
    heightM: 0.6, // Estimate; see Height below.
    weightKg: 10.6,
    sizeLike: { sv: 'Längre än många barn är långa', en: 'Longer than many children are tall' },
    diet: 'piscivore',
    found: { sv: 'USA, Kanada och Ryssland', en: 'USA, Canada and Russia' },
    short: {
      sv: 'En dykande fågel med tänder som inte kunde flyga. Fåglar hör till dinosaurierna.',
      en: 'A diving bird with teeth that could not fly. Birds belong to the dinosaurs.',
    },
    long: {
      sv: 'Hesperornis hade en lång hals, spetsiga käkar och starka bakben. Vingarna var så små att den inte kunde flyga. I vattnet tog den sig fram med fötterna. Forskare tror att den jagade fisk och höll fast hala byten med tänderna. Längst fram i munnen fanns en tandlös näbbspets. Många fossil kommer från ett hav som en gång låg mitt i Nordamerika. Andra fynd visar att vissa arter också levde i sötvatten. Hur lätt den tog sig fram på land är forskarna inte säkra på.',
      en: 'Hesperornis had a long neck, pointed jaws and strong hind legs. Its wings were too small for flight. In the water it moved with its feet. Scientists think it hunted fish and gripped slippery prey with its teeth. The very front of its mouth had a toothless beak tip. Many fossils come from a sea that once lay across the middle of North America. Other finds show that some species also lived in fresh water. Scientists are unsure how easily it moved on land.',
    },
    facts: [
      { sv: 'Den simmade med fötterna, inte med stora vingfenor som en pingvin.', en: 'It swam with its feet, rather than big wing flippers like a penguin.' },
      { sv: 'Den hade både tänder och en näbbspets utan tänder.', en: 'It had both teeth and a toothless beak tip.' },
      { sv: 'Spår i ett skadat ben får forskare att tro att fågeln överlevde ett rovdjursbett.', en: 'Traces in an injured bone lead scientists to think the bird survived a predator bite.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Hesperornis lät. Forskarna har inte kunnat återskapa dess läte.',
      en: 'Nobody knows for sure what Hesperornis sounded like. Scientists have not reconstructed its call.',
    },
    starter: false,
    colour: 'guess',
    source: WIKI('Hesperornis'),
  },
```

**Height.** My estimate is 0,6 m: for the stated 1,5 m swimmer I allow about 0,3 m of body depth and another 0,3 m for the gently raised neck and downward/outward paddling feet, with no upright penguin stance.

**Numbers.** Wikipedia's general description gives about 1,5 to 2 m and 10,6 kg; the object takes the lower length and the stated mass. These are genus-level summary estimates, not measurements verified for one individual. Its downloaded infobox gives 83,6 to 72 million years ago, used as a broad occurrence envelope. The lead allows a possible younger Maastrichtian record, while the *H. regalis* section incongruously calls 90 to 70 “early Campanian”; neither is treated as a precisely established endpoint. Its claim that a 1,4 m *H. rossicus* was the largest also conflicts with the general size range, so the card makes no largest-species claim. NHM's directory title is undefined. The three countries are in the full article. Fish eating is an anatomical inference checked against the papers below, not verified Hesperornis stomach contents.

**Art brief line**

- `hesperornis` | Hesperornis | Flightless diving bird, therefore a dinosaur. Elongated streamlined body, long slender neck, narrow head with long pointed jaws, toothless beak tips and small recurved teeth farther back. Almost absent wings tucked against the body, no penguin flippers. Powerful hind limbs with large feet emerging near the rear and pushing backward; soft-tissue leg outline is reconstructed. Scientists disagree about lobed versus webbed toes: use lobed toes as a stated illustration choice, not known fossil skin. No long bony dinosaur tail. | Pose: swimming horizontally in slight side three-quarter view facing left, neck gently raised and both large feet separated behind and below the body, no water or scenery. | dark warm chocolate-brown upper plumage, cream throat and underside, subdued chestnut cheek patch, charcoal feet and muted grey horn-coloured jaws

**Colour:** `guess`. The literature-title screen and targeted searches verified no Hesperornis-specific pigment reconstruction. Pigment work on distant feathered dinosaurs is not used to call this diving bird's brown-and-cream palette known. Neither penguin-like black-and-white plumage nor the selected cheek patch is fossil evidence. Feather contour and density are reconstructed; body covering does not establish its colour.

**Sources**

- [Wikipedia: Hesperornis](https://en.wikipedia.org/wiki/Hesperornis), complete article and downloaded numerical infobox: length, mass, dates and internal disagreements, countries, reduced wings, foot propulsion, jaws, freshwater occurrences, growth and surviving bite injury.
- [Dumont et al. 2016](https://doi.org/10.1186/s12862-016-0753-6), diet subsection read through web search: tooth anatomy and marine setting support inferred fish eating; not proof of an exclusive fish diet.
- [Bell and Chiappe 2022](https://doi.org/10.3390/d14040267), abstract and foot-propelled-diving subsection read through web search: aquatic specialization, hind-limb position and feeding interpretation. Complete review not read.

---

## 10. Jakapil (Cretaceous)

```ts
  {
    id: 'jakapil',
    name: 'Jakapil',
    pronounce: { sv: 'ja-ka-PIL', en: 'yah-kah-PEEL' },
    meaning: { sv: 'Sköldbärare', en: 'Shield bearer' },
    group: 'dinosaur',
    period: 'cretaceous',
    fromMya: 111,
    toMya: 106,
    lengthM: 1.5,
    heightM: 0.5, // Estimate; see Height below.
    weightKg: 7,
    sizeLike: { sv: 'Mindre än många hundar', en: 'Smaller than many dogs' },
    diet: 'herbivore',
    found: { sv: 'Argentina', en: 'Argentina' },
    short: {
      sv: 'En liten dinosaurie med benpansar och djup underkäke. Forskare tror att den gick på två ben.',
      en: 'A small dinosaur with bony armour and a deep lower jaw. Scientists think it walked on two legs.',
    },
    long: {
      sv: 'Jakapil hade benplattor i huden och en ovanligt djup underkäke. Det kända skelettet är ofullständigt. Forskare tror att den gick på bakbenen, med små armar framtill. Det skiljer den från stora pansardinosaurier som Ankylosaurus. Slitna tänder får forskare att tro att den bearbetade sega växter i munnen. Fossilet hittades i Argentina, i berg som en gång var sand i en öken. Forskarna är inte överens om exakt var Jakapil hör hemma i dinosauriernas släktträd.',
      en: 'Jakapil had bony plates in its skin and an unusually deep lower jaw. Its known skeleton is incomplete. Scientists think it walked on its hind legs, with small arms at the front. That sets it apart from big armoured dinosaurs such as Ankylosaurus. Worn teeth lead scientists to think it processed tough plants in its mouth. Its fossil was found in Argentina, in rocks that were once desert sand. Scientists disagree about exactly where Jakapil belongs in the dinosaur family tree.',
    },
    facts: [
      { sv: 'Namnet betyder sköldbärare på språket puelche.', en: 'Its name means shield bearer in the Puelche language.' },
      { sv: 'Den fick sitt vetenskapliga namn år 2022.', en: 'It received its scientific name in 2022.' },
      { sv: 'De flesta av de hittade pansarplattorna var låga, inte jättelika taggar.', en: 'Most of the armour plates found were low, rather than giant spikes.' },
    ],
    sound: {
      sv: 'Ingen vet säkert hur Jakapil lät. Den kraftiga käken avslöjar inte vilket läte den hade.',
      en: 'Nobody knows for sure what Jakapil sounded like. Its deep jaw does not reveal its call.',
    },
    starter: false,
    colour: 'guess',
    source: WIKI('Jakapil'),
  },
```

**Height.** My estimate is 0,5 m: using the stated approximately 1,5 m reconstruction scale, I place the hips around 0,35 m and add 0,15 m for the raised neck and deep head, keeping the low armour below the head top.

**Numbers.** Wikipedia gives **less than 1,5 m** and 4,5 to 7 kg for the subadult holotype. The object uses 1,5 m as a rounded upper scale and 7 kg as the published mass ceiling; neither is a measured full-grown adult value. No secure adult size was verified. Its current downloaded infobox gives approximately 111 to 106 million years ago, used here rather than the older Cenomanian assignment. The 2022 naming year is in the article. NHM's title is undefined.

**Dating disagreement.** The full Wikipedia article attributes an Albian redating to Maniel et al. 2026 and discusses maximum depositional ages for the Candeleros and overlying Huincul formations. The [published paper's abstract](https://www.sciencedirect.com/science/article/pii/S1342937X26002005), read through web search, supports the older Albian placement, but its Huincul value differs from Wikipedia's account. The card's 111 to 106 is therefore explicitly the approximate Wikipedia infobox envelope, **not a demonstrated five-million-year Jakapil lifespan or a direct date on its skeleton**. The dated beds are regional stratigraphic evidence; their exact correlation with the fossil horizon was not independently established. The older 95-million-year museum figure is not silently combined with the newer interval.

**Anatomy and classification.** The original description and Wikipedia support the deep jaw, plant processing and inferred bipedality. Placement among early armoured dinosaurs is disputed, including proposals outside Thyreophora and different positions within it. `group: 'dinosaur'` remains valid under those alternatives. Most recovered armour is low; the original paper's figure explicitly calls its armour distribution speculative. The illustration must not turn those isolated plates into a supposedly known row-by-row pattern.

**Art brief line**

- `jakapil` | Jakapil | Small lightly built armoured biped with small forelimbs, strong hind limbs, balancing tail and a conspicuously deep lower jaw beneath a short narrow snout. Scientists infer the bipedal stance from incomplete remains. Bony armour includes broad low scutes with modest keels and some neck armour; exact distribution and missing body proportions are reconstructed. Keep the armour mostly low, without a giant shoulder-spike array, Stegosaurus plates, horned frill or tail club. Use the known subadult scale rather than inventing a giant adult. | Pose: walking in slight side three-quarter view facing left, belly and both small arms clear, deep jaw and low neck/back armour interrupting the outline. | muted dusty ochre-brown body, cream underside, subdued slate-grey armour scutes with darker ridges, dark brown snout tip and faint narrow tail bands

**Colour:** `guess`. The Europe PMC query returned no hits, and targeted search verified no direct pigment evidence. Uncertain family placement also makes borrowing Borealopelta's or Psittacosaurus's specific colour reconstruction inappropriate. Ochre body, slate armour and tail bands are guesses. Bone armour establishes neither its outer covering's colour nor the surrounding skin's colour.

**Sources**

- [Wikipedia: Jakapil](https://en.wikipedia.org/wiki/Jakapil), complete article and downloaded numerical infobox: size ceiling, mass interval, subadult status, dates, name and naming year, jaw, plant diet, desert and classification alternatives.
- [Riguetti et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9372066/), abstract, summarized description, armour discussion and figure captions read: inferred bipedality, mostly low scutes, subadult holotype and speculative armour distribution. Complete paper not read.
- [Maniel et al. 2026](https://doi.org/10.1016/j.gr.2026.06.020), published abstract read through web search: Albian formation ages; precise fossil-horizon correlation not verified here.

---

## Baby-source entries

`babies.md` uses a two-column source table, not a `Baby` object schema. These ten rows stay here because this brief permits only this file to change. The first four rows use the retained research notes; the other six use the sources read during completion. “Not verified” describes this review's limits, not proof that no such fossil exists. No egg colour or parental-care story is invented.

| Djur | Källa |
|---|---|
| Pachyrhinosaurus | [Hela Wikipedia-artikeln](https://en.wikipedia.org/wiki/Pachyrhinosaurus), enligt den bevarade granskningen: benlager med både unga och vuxna och ändrad nosform under uppväxten. Det visar inte i sig att vuxna matade ungar. Artbestämda ägg, kläckningsmått och äggfärg verifierades inte. |
| Archelon | [Hela Wikipedia-artikeln](https://en.wikipedia.org/wiki/Archelon), enligt den bevarade granskningen: ingen verifierad källa för artbestämda ägg, nykläckta ungar eller föräldravård. Archelon är en sköldpadda; babies.md:s regel om levande födsel hos fisködlor, svanödlor och mosasaurier får inte överföras till den. Ingen påhittad storlek eller äggfärg. |
| Einiosaurus | [Hela Wikipedia-artikeln](https://en.wikipedia.org/wiki/Einiosaurus), enligt den bevarade granskningen: både unga och vuxna djur i benlagren. Det ger inget säkert kläckningsmått och bevisar inte föräldravård. Artbestämda ägg och äggfärg verifierades inte. |
| Kosmoceratops | [Hela Wikipedia-artikeln](https://en.wikipedia.org/wiki/Kosmoceratops), enligt den bevarade granskningen: inte fullvuxna individer diskuteras bland fynden. Artbestämda ägg, nykläckta ungar och föräldravård verifierades inte. Ingen säker babyberättelse får byggas av den vuxnas utsmyckade krage. |
| Pterodaustro | [Hela Wikipedia-artikeln](https://en.wikipedia.org/wiki/Pterodaustro), med Chiappe m.fl. 2004 och Naish m.fl. 2021: ett embryo finns kvar i ett avlångt ägg, ungefär 6 cm långt och 22 mm brett, med huvudsakligen böjligt skal och ett tunt kalklager. [Flygstudien](https://pmc.ncbi.nlm.nih.gov/articles/PMC8298463/), sammanfattning läst via webbsökning, ger modellstöd för tidig flygförmåga: skriv “forskare tror”, inte att flygning observerats. Äggfärg och matning av ungar verifierades inte. |
| Nyctosaurus | [Hela Wikipedia-artikeln](https://en.wikipedia.org/wiki/Nyctosaurus), med Bennett 2003: unga och inte fullvuxna skallar saknar den vuxnas stora kam; den tycks utvecklas senare. Ingen säker kläckningsstorlek, artbestämt ägg eller äggfärg verifierad. Pterodaustros embryon får inte kallas Nyctosaurus-embryon. |
| Caudipteryx | [Hela Wikipedia-artikeln](https://en.wikipedia.org/wiki/Caudipteryx) och [Australian Museum](https://australian.museum/learn/dinosaurs/fact-sheets/caudipteryx-zoui/): fjädrar och möjlig ruvningsfunktion ger inte ett verifierat Caudipteryx-bo. Artbestämda ägg, nykläckta ungars storlek, äggfärg och föräldravård verifierades inte. Oviraptoridägg och andra släktingars embryon får inte presenteras som egna fynd. |
| Mononykus | [Hela Wikipedia-artikeln](https://en.wikipedia.org/wiki/Mononykus): ofullständiga skelett och tidigare felbestämda Shuvuuia-fynd gör jämförelser osäkra. Artbestämda ägg, nykläckta ungar, ungstorlek och föräldravård verifierades inte. Varken fjäderfärg eller fjäderdräkt vid kläckning är säkerställd. |
| Hesperornis | [Hela Wikipedia-artikeln](https://en.wikipedia.org/wiki/Hesperornis), tillväxtavsnittet med Chinsamy m.fl. 1998: unga djur växte snabbt och kontinuerligt mot vuxenstorlek. Det är ingen källa till äggfärg, exakt kläckningsstorlek eller matning. Hesperornis är en fågel och får inte ges svanödlornas levande födsel för att den dök i havet. |
| Jakapil | [Hela Wikipedia-artikeln](https://en.wikipedia.org/wiki/Jakapil) och [Riguetti m.fl. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9372066/), relevanta avsnitt: huvudskelettet är ett inte fullvuxet djur, inte en nykläckt unge. Vuxenstorleken är inte säkert känd. Artbestämda ägg, kläckningsmått, äggfärg och föräldravård verifierades inte. |

## Palette and silhouette check against the existing fifty

The earlier four selections are retained. Their head views separate a broad nasal boss, a forward-and-downward nose hook and a fringe of forward curls from the existing Triceratops and Styracosaurus heads. Archelon supplies a broad turtle shell and flippers rather than another long marine-reptile body.

Pterodaustro is drawn standing with folded wings and an upturned sieve jaw; it does not repeat Pteranodon's flight silhouette or Quetzalcoatlus's very tall neck. Nyctosaurus flies, but its huge open fork must remain separate from the wings. Caudipteryx has a short tail, conspicuous fan and no tall head crest, unlike the existing Oviraptor. Mononykus is the closest match to the existing small bipeds; its tiny, exposed single-clawed arms and absence of broad arm/tail fans must carry the distinction. Hesperornis has an elongated diving-bird body, no visible flight wings, no long bony tail and rear paddling feet. Jakapil combines small arms and a deep jaw with a low armoured bipedal outline, rather than Ankylosaurus's squat quadruped and club.

The palettes add a slate-armoured ochre biped, a buff single-clawed insect hunter and a brown diving bird. Caudipteryx's black plumage overlaps Microraptor, but its matte banded short fan and standing pose distinguish it from the four-winged glossy glider. The pink flamingo analogy was not used to imply a known Pterodaustro colour. Exact palettes, apart from the limited Caudipteryx evidence, remain guesses even where a `relatives` tag is used.

These are anatomical design checks. No finished illustration or silhouette recognition test was produced. In particular, Mononykus's tiny hands and Kosmoceratops's curled fringe must be checked at actual card size before integration.

## Open doubts and integration limits

1. **Estimated heights:** all ten `heightM` values describe the full proposed pose and have an editorial estimate explanation. They are not fossil measurements. Pronunciation guides remain approximate as stated above.
2. **Dates:** Mononykus uses stage boundaries, Hesperornis a broad infobox interval with internal article disagreements, and Jakapil a recently revised formation-based envelope whose exact fossil-horizon correlation is unverified. Pterodaustro and Caudipteryx use a single approximate sourced date. None establishes a precisely known genus lifespan.
3. **Sizes:** Nyctosaurus's size and forked crest do not come from one measured individual. Hesperornis's length and mass are genus summary estimates. Jakapil's 1,5 m and 7 kg are rounded upper limits for a subadult, with no verified full-grown adult size. The retained Pachyrhinosaurus and Archelon specimen/species limits remain in their own sections.
4. **Colour and sound:** direct Caudipteryx evidence is restricted by specimen, sampled areas and morphology-based inference. All exact bare-part hues and decorative patterns are uncertain. Relative evidence is weak, especially across pterosaur families or from Psittacosaurus to giant ceratopsids. No animal's actual call was verified.
5. **Reconstructed anatomy and diet:** Nyctosaurus's headsail is omitted; Pterodaustro fuzz, Mononykus's incomplete head and inferred feathers, Hesperornis's toe covering, and Jakapil's armour placement require reconstruction. Mononykus insect feeding and both piscivore labels are hypotheses; no exclusive diet is asserted.
6. **Babies:** Pterodaustro has a directly identified embryo in an egg. Several other rows describe young or subadult animals, or limits on what can safely be said. Most lack verified hatchling measurements, egg colours and parental care. The sea turtle and diving bird must not inherit the marine reptiles' live-birth rule.
7. **Scope:** only this research file is changed by this job. App code, existing research files, art, audio, baby data, git index and git history are outside this deliverable. The four finished animal sections from the interrupted run are preserved unchanged.
