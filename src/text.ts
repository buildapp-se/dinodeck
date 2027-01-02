import { HEAVY, lengthRow, rowName, rowOf, type Row } from './compare.ts';
import type { ColourEvidence, Diet, Dino, Group, Lang, Period } from './dinos.ts';
import { mealOf } from './meals.ts';

export const UI = {
  deck: { sv: 'Kort', en: 'Cards' },
  favorites: { sv: 'Favoriter', en: 'Favourites' },
  collection: { sv: 'Samling', en: 'Collection' },
  collected: { sv: 'Kort i samlingen', en: 'Cards in the collection' },
  find: { sv: 'Leta', en: 'Find' },
  search: { sv: 'Sök: namn, flyg, horn …', en: 'Search: name, flying, horn …' },
  searchLabel: { sv: 'Sök på namn eller på något djuret hade eller gjorde', en: 'Search by name, or by something the animal had or did' },
  animals: { sv: 'djur', en: 'animals' },
  animal: { sv: 'djur', en: 'animal' },
  didYouMean: { sv: 'Menade du …?', en: 'Did you mean …?' },
  noMatch: { sv: 'Inga djur här.', en: 'No animals here.' },
  noFavorites: {
    sv: 'Inga favoriter än. Svep ett kort åt höger eller tryck på hjärtat.',
    en: 'No favourites yet. Swipe a card right or tap the heart.',
  },
  next: { sv: 'Nästa', en: 'Next' },
  flip: { sv: 'Vänd kortet', en: 'Flip the card' },
  save: { sv: 'Spara som favorit', en: 'Save as favourite' },
  favourite: { sv: 'Favorit', en: 'Favourite' },
  clearFavs: { sv: 'Ta bort alla favoriter', en: 'Remove all favourites' },
  clearFavsSure: { sv: 'Tryck igen för att ta bort alla', en: 'Tap again to remove them all' },
  back: { sv: 'Tillbaka', en: 'Back' },
  means: { sv: 'Namnet betyder', en: 'The name means' },
  nameFrom: { sv: 'Namnet kommer från', en: 'The name comes from' },
  mya: { sv: 'miljoner år sedan', en: 'million years ago' },
  about: { sv: 'ungefär', en: 'about' },
  sound: { sv: 'Hur lät den?', en: 'What did it sound like?' },
  listen: { sv: 'Lyssna', en: 'Listen' },
  readAll: { sv: 'Läs för mig', en: 'Read to me' },
  stopReading: { sv: 'Sluta läsa', en: 'Stop reading' },
  sayName: { sv: 'Hör namnet', en: 'Hear the name' },
  soundGuess: {
    sv: 'Ingen har hört djuret på riktigt. Ljudet är en gissning.',
    en: 'Nobody has ever heard this animal. The sound is a guess.',
  },
  colour: { sv: 'Vilken färg hade den?', en: 'What colour was it?' },
  printColour: { sv: 'Skriv ut och färglägg', en: 'Print and colour in' },
  paint: { sv: 'Måla', en: 'Paint' },
  paintAll: { sv: 'Måla hela djuret', en: 'Paint the whole animal' },
  my: { sv: 'Min', en: 'My' },
  colours: { sv: 'Färger', en: 'Colours' },
  thinBrush: { sv: 'Smal pensel', en: 'Thin brush' },
  thickBrush: { sv: 'Tjock pensel', en: 'Thick brush' },
  eraser: { sv: 'Suddgummi', en: 'Eraser' },
  undo: { sv: 'Ångra', en: 'Undo' },
  removePainting: { sv: 'Ta bort', en: 'Delete' },
  myPainted: { sv: 'Mina målade djur', en: 'My painted animals' },
  myPaintedHow: { sv: 'Målningarna sparas av sig själva. Tryck på en för att måla mer eller ta bort den.', en: 'Paintings save themselves. Tap one to paint more or delete it.' },
  paintMissing: { sv: 'Bilden gick inte att hämta. Gå tillbaka och försök igen.', en: 'The picture could not be loaded. Go back and try again.' },
  printMany: { sv: 'Skriv ut målarbilder', en: 'Print colouring pages' },
  pickAll: { sv: 'Alla', en: 'All' },
  pickNone: { sv: 'Inga', en: 'None' },
  howBig: { sv: 'Hur stor var den?', en: 'How big was it?' },
  childIs: { sv: 'Barnet är', en: 'The child is' },
  like: { sv: 'som', en: 'like' },
  inRow: { sv: 'på rad', en: 'in a row' },
  asMuch: { sv: 'lika mycket som', en: 'as much as' },
  shapeFrom: { sv: 'Formen är lånad från', en: 'The shape is borrowed from' },
  relative: { sv: 'släktingen', en: 'its relative' },
  lookCloser: { sv: 'Titta närmare', en: 'Look closer' },
  readMore: { sv: 'Läs mer', en: 'Read more' },
  whenLived: { sv: 'När levde den?', en: 'When did it live?' },
  whereFound: { sv: 'Var har man hittat den?', en: 'Where has it been found?' },
  mapNote: { sv: 'Kartan visar världen i dag. Huset är Sverige.', en: 'The map shows the world today.' },
  howHeavy: { sv: 'Vad vägde den?', en: 'How heavy was it?' },
  whatAte: { sv: 'Vad åt den?', en: 'What did it eat?' },
  print: { sv: 'Skriv ut', en: 'Print' },
  kin: { sv: 'Släktingar', en: 'Relatives' },
  moreSea: { sv: 'Fler havsreptiler', en: 'More sea reptiles' },
  sameTime: { sv: 'Levde samtidigt', en: 'Lived at the same time' },
  prevAnimal: { sv: 'Förra djuret', en: 'Previous animal' },
  nextAnimal: { sv: 'Nästa djur', en: 'Next animal' },
  tall: { sv: 'hög', en: 'tall' },
  long: { sv: 'lång', en: 'long' },
  and: { sv: 'och', en: 'and' },
  wingTips: { sv: 'mellan vingspetsarna', en: 'from wing tip to wing tip' },
  didYouKnow: { sv: 'Visste du?', en: 'Did you know?' },
  more: { sv: 'Mer att läsa', en: 'More to read' },
  sources: { sv: 'Källor', en: 'Sources' },
  partFacts: { sv: 'djuret', en: 'the animal' },
  partSize: { sv: 'storlek och vikt', en: 'size and weight' },
  partFood: { sv: 'maten', en: 'food' },
  partSound: { sv: 'lätet', en: 'sound' },
  partColour: { sv: 'färgen', en: 'colour' },
  colourKnown: { sv: 'Spår i fossilet', en: 'Traces in the fossil' },
  colourKin: { sv: 'Ledtråd från släktingar', en: 'Clue from relatives' },
  colourGuess: { sv: 'Gissning', en: 'A guess' },
  title: { sv: 'Dinodeck: dinosauriekort för barn', en: 'Dinodeck: dinosaur cards for kids' },
  privacy: { sv: 'Integritet', en: 'Privacy' },
  licences: { sv: 'Licenser', en: 'Licences' },
  roarCredit: {
    sv: 'Vrålet när man trycker på djuret på kortet är för några av djuren gjort med elevenlabs.io.',
    en: 'For some of the animals, the roar when you tap the animal on the card is made with elevenlabs.io.',
  },
  gateAsk: { sv: 'För vuxna: svara för att öppna länken.', en: 'For grown-ups: answer to open the link.' },
  gateWait: { sv: 'Det stämmer inte. Vänta tio sekunder och försök sedan igen.', en: 'That is not right. Wait ten seconds, then try again.' },
  gateUnlock: { sv: 'För vuxna: svara för att öppna alla kort.', en: 'For grown-ups: answer to open every card.' },
  gateEmpty: { sv: 'Skriv svaret i rutan först.', en: 'Type the answer in the box first.' },
  cancel: { sv: 'Avbryt', en: 'Cancel' },
  open: { sv: 'Öppna', en: 'Open' },
  scene: { sv: 'Scen', en: 'Scene' },
  run: { sv: 'Spring', en: 'Run' },
  jump: { sv: 'Hoppa', en: 'Jump' },
  tapToJump: { sv: 'Tryck för att hoppa!', en: 'Tap to jump!' },
  flap: { sv: 'Flaxa', en: 'Flap' },
  tapToFlap: { sv: 'Tryck för att flaxa!', en: 'Tap to flap!' },
  flapTwice: { sv: 'Flaxa en gång till i luften!', en: 'Flap once more in the air!' },
  tapTwice: { sv: 'Hoppa en gång till i luften!', en: 'Jump once more in the air!' },
  flowerStays: { sv: 'Blomman följer med till scenen!', en: 'The flower joins the scene!' },
  leafStays: { sv: 'Bladet följer med till scenen!', en: 'The leaf joins the scene!' },
  butterflyStays: { sv: 'Fjärilen följer alltid med nu!', en: 'The butterfly always comes along now!' },
  dragonflyStays: { sv: 'Trollsländan följer alltid med nu!', en: 'The dragonfly always comes along now!' },
  isFull: { sv: 'är mätt!', en: 'is full!' },
  bath: { sv: 'Bada', en: 'Bath' },
  dragOut: { sv: 'Dra ut ett djur!', en: 'Drag an animal out!' },
  feedIt: { sv: 'Ge djuret mat!', en: 'Give the animal some food!' },
  rub: { sv: 'Gnugga', en: 'Rub' },
  rinse: { sv: 'Skölj', en: 'Rinse' },
  dry: { sv: 'Torka', en: 'Dry' },
  isClean: { sv: 'är ren!', en: 'is clean!' },
  pickStyle: { sv: 'Välj din dinosaurie!', en: 'Choose your dinosaur!' },
  cuteOne: { sv: 'Söt', en: 'Cute' },
  realOne: { sv: 'Verklig', en: 'Real' },
  styleLater: { sv: 'Allt är gratis. Går att byta i föräldraläget.', en: 'Everything is free. You can switch in parent mode.' },
  winFirst: { sv: 'Vinn ett kort!', en: 'Win a card!' },
  previous: { sv: 'Förra kortet', en: 'Previous card' },
  close: { sv: 'Stäng', en: 'Close' },
  torch: { sv: 'Ficklampan', en: 'The torch' },
  torchHint: { sv: 'Lys med fingret!', en: 'Shine with your finger!' },
  inTheDark: { sv: 'Något gömmer sig i mörkret', en: 'Something is hiding in the dark' },
  found1: { sv: 'Du hittade', en: 'You found' },
  foundAll: { sv: 'Du hittade alla!', en: 'You found them all!' },
  dots: { sv: 'Prickar', en: 'Spots' },
  stripes: { sv: 'Ränder', en: 'Stripes' },
  scales: { sv: 'Fjäll', en: 'Scales' },
  again: { sv: 'Igen', en: 'Again' },
  display: { sv: 'Ställ ut', en: 'Display it' },
  bigger: { sv: 'Större och närmare', en: 'Bigger and closer' },
  smaller: { sv: 'Mindre och längre bort', en: 'Smaller and further away' },
  turn: { sv: 'Vänd åt andra hållet', en: 'Turn around' },
  takeAway: { sv: 'Ta bort', en: 'Remove' },
  wentOff: { sv: 'gick iväg', en: 'wandered off' },
  giveMeat: { sv: 'Ge kött', en: 'Give meat' },
  givePlants: { sv: 'Ge växter', en: 'Give plants' },
  giveFish: { sv: 'Ge fisk', en: 'Give fish' },
  eats: { sv: 'äter', en: 'eats' },
  isFrom: { sv: 'är från', en: 'is from the' },
  eatsNot: { sv: 'äter inte', en: 'does not eat' },
  meat: { sv: 'kött', en: 'meat' },
  plants: { sv: 'växter', en: 'plants' },
  fish: { sv: 'fisk', en: 'fish' },
  peak: { sv: 'Berget', en: 'The mountain' },
  sky: { sv: 'Himlen', en: 'The sky' },
  ground: { sv: 'På land', en: 'On land' },
  air: { sv: 'I luften', en: 'In the air' },
  water: { sv: 'Vattnet', en: 'The water' },
  erupts: { sv: 'Vulkanen får ett utbrott!', en: 'The volcano erupts!' },
  rocksFall: { sv: 'Stenarna rasar!', en: 'Rocks are tumbling!' },
  raining: { sv: 'Det regnar!', en: "It's raining!" },
  splash: { sv: 'Plask!', en: 'Splash!' },
  challenge: { sv: 'Utmaning', en: 'Challenge' },
  winMe: { sv: 'Vinn mig', en: 'Win me' },
  winThis: { sv: 'Vinn', en: 'Win' },
  howOld: { sv: 'Hur gammal är du?', en: 'How old are you?' },
  years: { sv: 'år', en: 'years' },
  tryAgain: { sv: 'Försök igen!', en: 'Try again!' },
  dig: { sv: 'Gräv', en: 'Dig' },
  digHint: { sv: 'Gräv fram djuret med fingret!', en: 'Dig out the animal with your finger!' },
  youWon: { sv: 'Du vann', en: 'You won' },
  newCard: { sv: 'NY', en: 'NEW' },
  seeCard: { sv: 'Visa kortet', en: 'See the card' },
  oneMore: { sv: 'En till', en: 'One more' },
  eggToday: { sv: 'Dagens ägg', en: "Today's egg" },
  tapEgg: { sv: 'Tryck på ägget!', en: 'Tap the egg!' },
  babyOf: { sv: 'Det är en unge till', en: "It's a baby" },
  theBaby: { sv: 'Ungen', en: 'The baby' },
  baby: { sv: 'Unge', en: 'Baby' },
  babiesHatched: { sv: 'Kläckta ungar', en: 'Babies hatched' },
  latestWon: { sv: 'Senast vunna', en: 'Latest won' },
  noneYet: { sv: 'Inga än', en: 'None yet' },
  wonThisWeek: { sv: 'Vunna senaste veckan', en: 'Won in the past week' },
  noneThisWeek: { sv: 'Inga', en: 'None' },
  timeline: { sv: 'Tidslinje', en: 'Timeline' },
  today: { sv: 'I dag', en: 'Today' },
  asteroid: { sv: 'Asteroiden slår ned', en: 'The asteroid hits' },
  myShort: { sv: 'miljoner år', en: 'million years' },
  closer: {
    sv: 'Det är kortare tid mellan T. rex och oss än mellan T. rex och Stegosaurus.',
    en: 'T. rex lived closer in time to us than to Stegosaurus.',
  },
  parent: { sv: 'Föräldraläge', en: 'Parent mode' },
  holdHint: { sv: 'Håll in i 3 sekunder', en: 'Hold for 3 seconds' },
  holdPrint: { sv: 'För vuxna: håll in i 3 sekunder, så skrivs scenen ut att färglägga.', en: 'For grown-ups: hold for 3 seconds to print the scene to colour in.' },
  holdHow: { sv: 'För vuxna: håll knappen längst upp till höger intryckt i 3 sekunder, så öppnas föräldraläget.', en: 'For grown-ups: hold the button at the top right for 3 seconds to open parent mode.' },
  unlockAll: { sv: 'Alla kort öppna', en: 'All cards open' },
  soundOn: { sv: 'Ljud', en: 'Sound' },
  cute: { sv: 'Söta dinosaurier', en: 'Cute dinosaurs' },
  language: { sv: 'Språk', en: 'Language' },
  reset: { sv: 'Nollställ samlingen', en: 'Reset the collection' },
  gateReset: {
    sv: 'För vuxna: svara för att ta bort vunna kort, ungar, favoriter, scenen, målningarna och hur det går i utmaningarna. Det går inte att ångra.',
    en: 'For grown-ups: answer to remove won cards, babies, favourites, the scene, the paintings and how the challenges are going. This cannot be undone.',
  },
  resetOk: { sv: 'Nollställ', en: 'Reset' },
  wake: { sv: 'Väck dinosaurierna', en: 'Wake the dinosaurs' },
  gateWake: { sv: 'För vuxna: svara för att väcka dinosaurierna.', en: 'For grown-ups: answer to wake the dinosaurs.' },
  wakeOk: { sv: 'Väck', en: 'Wake' },
  resetDone: { sv: 'Samlingen är nollställd', en: 'The collection has been reset' },
  playTime: { sv: 'Speltid', en: 'Play time' },
  timerOff: { sv: 'Av', en: 'Off' },
  playTimeHint: {
    sv: 'Tiden räknas bara när någon spelar. Tryck på en tid för att börja om.|En måne visar den sista minuten. Det som är påbörjat får göras klart, högst fem minuter.|Sedan sover dinosaurierna resten av dagen. Du kan väcka dem här.',
    en: 'Time counts only while someone is playing. Tap a time to start over.|A moon shows the last minute. What has been started may be finished, for at most five minutes.|Then the dinosaurs sleep for the rest of the day. You can wake them here.',
  },
  asleep: { sv: 'Nu sover dinosaurierna', en: 'The dinosaurs are asleep now' },
  seeYou: { sv: 'Vi ses snart igen!', en: 'See you again soon!' },
  saveFile: { sv: 'Spara samlingen som fil', en: 'Save the collection as a file' },
  loadFile: { sv: 'Läs in en sparad fil', en: 'Load a saved file' },
  gateLoad: {
    sv: 'För vuxna: svara för att byta ut samlingen på den här enheten mot filens. Det går inte att ångra.',
    en: "For grown-ups: answer to replace the collection on this device with the file's. This cannot be undone.",
  },
  loadOk: { sv: 'Byt ut', en: 'Replace' },
  fileCards: { sv: 'Kort i filen', en: 'Cards in the file' },
  loadBad: {
    sv: 'Filen är ingen sparad Dinodeck-samling. Inget har ändrats.',
    en: 'That file is not a saved Dinodeck collection. Nothing was changed.',
  },
  loadDone: { sv: 'Samlingen är inläst', en: 'The collection has been loaded' },
  homeScreen: {
    sv: 'Lägg Dinodeck på hemskärmen, så sparas samlingen säkrare. iPhone och iPad: tryck på Dela i Safari och välj Lägg till på hemskärmen. Android: öppna menyn i Chrome och välj Installera app eller Lägg till på startskärmen.',
    en: 'Put Dinodeck on the home screen and the collection is kept more safely. iPhone and iPad: tap Share in Safari and choose Add to Home Screen. Android: open the menu in Chrome and choose Install app or Add to Home screen.',
  },
  done: { sv: 'Klar', en: 'Done' },
  version: { sv: 'Version', en: 'Version' },
  // The timeline's last stretch, the deck's locked cards, the collection's eggs and the parents' page (2027-01-02).
  afterDinos: { sv: 'Efter dinosaurierna', en: 'After the dinosaurs' },
  skips: { sv: 'Här hoppar vi över', en: 'Here we skip' },
  whatHappened: { sv: 'Vad hände?', en: 'What happened?' },
  impact1: { sv: 'För 66 miljoner år sedan kom en jättestor sten från rymden.', en: '66 million years ago a giant rock came from space.' },
  impact2: { sv: 'Den slog ned där Mexiko ligger i dag. Damm flög högt upp i himlen.', en: 'It hit the place we call Mexico today. Dust flew high up into the sky.' },
  impact3: { sv: 'Dammet skymde solen. Växter dog, och maten tog slut. Nästan alla dinosaurier dog ut.', en: 'The dust hid the sun. Plants died, and the food ran out. Nearly all dinosaurs died out.' },
  impact4: { sv: 'Sedan blev det ljust igen. Ormbunkarna kom tillbaka först.', en: 'Then it grew light again. Ferns came back first.' },
  impact5: { sv: 'Några fåglar klarade sig! De var små, och forskare tror att de åt frön. Fåglarna i dag är deras släktingar.', en: 'Some birds made it! They were small, and scientists think they ate seeds. The birds of today are their relatives.' },
  penguins: { sv: 'Tidiga pingviner', en: 'Early penguins' },
  penguinsDate: { sv: 'för 62 miljoner år sedan', en: '62 million years ago' },
  penguinsSay: { sv: 'Fåglarna levde vidare. De här dök i havet, men kunde nog inte flyga.', en: 'The birds lived on. These dived in the sea, but probably could not fly.' },
  sabre: { sv: 'Sabeltandad katt', en: 'Sabre-toothed cat' },
  sabreDate: { sv: 'för 2,5 miljoner år sedan', en: '2.5 million years ago' },
  sabreSay: { sv: 'De längsta tänderna var 28 centimeter, nästan som en linjal.', en: 'The longest teeth were 28 centimetres, almost like a ruler.' },
  mammoth: { sv: 'Mammut', en: 'Woolly mammoth' },
  mammothDate: { sv: 'för 800 000 år sedan', en: '800,000 years ago' },
  mammothSay: { sv: 'Den hade tjock päls. De sista dog för 4 000 år sedan.', en: 'It had thick fur. The last ones died 4,000 years ago.' },
  people: { sv: 'De första människorna', en: 'The first people' },
  peopleDate: { sv: 'för 300 000 år sedan', en: '300,000 years ago' },
  peopleSay: { sv: 'Ingen människa har träffat en T. rex. Den var borta för länge sedan.', en: 'No person has ever met a T. rex. It was gone long before.' },
  child: { sv: 'Du!', en: 'You!' },
  childDate: { sv: 'i dag', en: 'today' },
  childSay: { sv: 'Dinosaurier finns kvar i dag: vi kallar dem fåglar.', en: 'There are still dinosaurs today: we call them birds.' },
  aHint: { sv: 'En ledtråd', en: 'A clue' },
  winToSee: { sv: 'Så här ser en bit av mig ut. Vinn kortet, så får du se hela djuret!', en: 'This is one small part of me. Win the card to see the whole animal!' },
  showAll: { sv: 'Visa alla', en: 'Show all' },
  babies: { sv: 'Ungar', en: 'Babies' },
  anEgg: { sv: 'Ett ägg', en: 'An egg' },
  eggTomorrow: { sv: 'Det här ägget är inte färdigt än.', en: 'This egg is not ready yet.' },
  soFar: { sv: 'Så långt har barnet kommit', en: 'How far your child has come' },
  howItGoes: { sv: 'Så går det i utmaningarna', en: 'How the challenges are going' },
  notYet: { sv: 'Här står vad som går bra och vad som är svårt när barnet har svarat på några frågor.', en: 'Once your child has answered a few questions, this shows what goes well and what is hard.' },
  goesWell: { sv: 'Går bra', en: 'Going well' },
  goesSoSo: { sv: 'På god väg', en: 'Getting there' },
  goesHard: { sv: 'Fortfarande svårt', en: 'Still hard' },
  counting: { sv: 'Räkna och lägga ihop', en: 'Counting and putting together' },
  sums: { sv: 'Plus och minus', en: 'Adding and subtracting' },
  tables: { sv: 'Gånger och räkna med längder', en: 'Times tables and sums with lengths' },
  shapes: { sv: 'Känna igen djur på formen', en: 'Knowing an animal by its shape' },
  pairs: { sv: 'Para ihop djur med mat och ungar', en: 'Matching animals with food and babies' },
  lengths: { sv: 'Jämföra längd', en: 'Comparing lengths' },
  when: { sv: 'När djuren levde', en: 'When the animals lived' },
  facts: { sv: 'Fakta om djuren', en: 'Facts about the animals' },
  reading: { sv: 'Läsa och hitta i en text', en: 'Reading and finding things in a text' },
  gateTimer: { sv: 'För vuxna: svara för att ändra speltiden.', en: 'For grown-ups: answer to change the play time.' },
  timerOk: { sv: 'Ändra', en: 'Change' },
  leftToday: { sv: 'Kvar i dag', en: 'Left today' },
  ofMinutes: { sv: 'av', en: 'of' },
  settings: { sv: 'Inställningar', en: 'Settings' },
  forAdults: { sv: 'För vuxna', en: 'For grown-ups' },
  noCatch: { sv: 'Dinodeck är gratis. Här finns inga konton, inga köp och ingen reklam. Det här övar barnet i utmaningarna:', en: 'Dinodeck is free. There are no accounts, no purchases and no ads. This is what the challenges practise:' },
  to: { sv: 'till', en: 'to' },
  trainSmall: { sv: 'Räkna till 5, lägga ihop två grupper, känna igen djur på formen och para ihop djur med mat och ungar.', en: 'Counting to 5, putting two groups together, knowing an animal by its shape, and matching animals with food and babies.' },
  trainMid: { sv: 'Plus och minus upp till 20, känna igen former och jämföra längd.', en: 'Adding and subtracting up to 20, recognising shapes and comparing lengths.' },
  trainBig: { sv: 'Gångertabellerna upp till 12, skilja på djur som liknar varandra, jämföra längd och läsa om när djuren levde, vad de åt och vad namnen betyder. När det går bra blir det svårare: tal som fattas, uträkningar i två steg, ställa djur i ordning och hitta svaret i en text.', en: 'Times tables up to 12, telling similar animals apart, comparing lengths, and reading about when the animals lived, what they ate and what their names mean. When it goes well it gets harder: missing numbers, sums in two steps, putting animals in order and finding the answer in a text.' },
  onPaper: { sv: 'Skriv ut', en: 'Print' },
  forPreschool: { sv: 'Gratis målarbilder på djuren som är öppna, för hemmet och förskolan. Slå på "Alla kort öppna" för att välja bland alla.', en: 'Free colouring pages of the animals that are open, for home and preschool. Turn on "All cards open" to choose from every animal.' },
  // The five games.
  tiny: { sv: 'En liten', en: 'A little' },
  paintPart: { sv: 'Måla en del av djuret', en: 'Paint one part of the animal' },
  visits: { sv: 'hälsar på igen', en: 'is back to visit' },
  emptyReset: { sv: 'Visa alla djur', en: 'Show all animals' },
  soonAsleep: { sv: 'Snart somnar dinosaurierna', en: 'The dinosaurs will soon fall asleep' },
  showNames: { sv: 'visa', en: 'show' },
  allYours: { sv: 'Alla kort är dina!', en: 'Every card is yours!' },
  wasLast: { sv: 'var det sista.', en: 'was the last one.' },
  goldNext: { sv: 'Nu kan dina djur få guldram!', en: 'Now your animals can win golden frames!' },
  goldFor: { sv: 'Vinn en guldram till', en: 'Win a golden frame for' },
  goldShines: { sv: 'glänser i guld!', en: 'shines in gold!' },
  goldFrames: { sv: 'Guldramar', en: 'Golden frames' },
  winGold: { sv: 'Vinn en guldram', en: 'Win a golden frame' },
  silverFor: { sv: 'Vinn en silverkant till', en: 'Win a silver edge for' },
  silverHow: { sv: 'Rätt svar direkt ger silverkant.', en: 'Right the first time earns a silver edge.' },
  silverWon: { sv: 'Kortet fick en silverkant!', en: 'The card got a silver edge!' },
  silverShines: { sv: 'glänser i silver!', en: 'shines in silver!' },
  fiveStars: { sv: 'Fem stjärnor!', en: 'Five stars!' },
  // The challenge.
  scientist: { sv: 'Forskare', en: 'Scientist' },
  flawless: { sv: 'Alla rätt på första försöket!', en: 'Every one right the first time!' },
  harderNext: { sv: 'Nästa gång blir det lite klurigare.', en: 'Next time will be a bit trickier.' },
  whoNext: { sv: 'Bra! Vem kommer sedan?', en: 'Good! Who comes next?' },
  whichNext: { sv: 'Bra! Vilket kommer sedan?', en: 'Good! Which comes next?' },
  goOn: { sv: 'Vidare', en: 'Go on' },
  comesBack: { sv: 'Frågan kommer tillbaka.', en: 'This one will come back.' },
  anotherComes: { sv: 'Du får en annan fråga i stället.', en: 'You will get another question instead.' },
  weKnow: { sv: 'Det vet vi', en: 'We know' },
  weGuess: { sv: 'Det gissar vi', en: 'We guess' },
} satisfies Record<string, Record<Lang, string>>;

export type UiKey = keyof typeof UI;
export const t = (lang: Lang, key: UiKey): string => UI[key][lang];

const PERIOD: Record<Period, Record<Lang, string>> = {
  triassic: { sv: 'Trias', en: 'Triassic' },
  jurassic: { sv: 'Jura', en: 'Jurassic' },
  cretaceous: { sv: 'Krita', en: 'Cretaceous' },
};

const DIET: Record<Diet, Record<Lang, string>> = {
  carnivore: { sv: 'Kött', en: 'Meat' },
  herbivore: { sv: 'Växter', en: 'Plants' },
  piscivore: { sv: 'Fisk', en: 'Fish' },
  omnivore: { sv: 'Växter och smådjur', en: 'Plants and small animals' },
};

const GROUP: Record<Exclude<Group, 'dinosaur'>, Record<Lang, string>> = {
  pterosaur: { sv: 'Flygödla, inte en dinosaurie', en: 'Flying reptile, not a dinosaur' },
  marine: { sv: 'Havsreptil, inte en dinosaurie', en: 'Sea reptile, not a dinosaur' },
};

const COLOUR: Record<ColourEvidence, Record<Lang, string>> = {
  known: {
    sv: 'Forskare har hittat spår av färg i fossilen, så de här färgerna vet vi faktiskt en hel del om.',
    en: 'Scientists have found traces of colour in the fossils, so we really do know quite a lot about these colours.',
  },
  relatives: {
    sv: 'Ingen har hittat färgen hos just det här djuret, men vi vet hur nära släktingar såg ut och har utgått från dem.',
    en: 'Nobody has found the colour of this animal itself, but we know what close relatives looked like and have used them as a guide.',
  },
  guess: {
    sv: 'Ingen vet vilken färg det här djuret hade. Färgerna är en gissning som bygger på djur som lever i dag.',
    en: 'Nobody knows what colour this animal was. The colours are a guess based on animals that are alive today.',
  },
};
const DISPUTED: Record<Lang, string> = { sv: 'Här är forskarna inte överens än.', en: 'Scientists do not agree about this one yet.' };

/** How sure the picture's colours are, with one more sentence where researchers disagree. */
export const colourNote = (lang: Lang, d: Pick<Dino, 'colour' | 'colourDisputed' | 'colourText'>): string =>
  d.colourText?.[lang] ?? COLOUR[d.colour][lang] + (d.colourDisputed ? ` ${DISPUTED[lang]}` : '');

export const periodName = (lang: Lang, p: Period): string => PERIOD[p][lang];
export const dietName = (lang: Lang, d: Diet): string => DIET[d][lang];
const GROUP_NAME: Record<Group, Record<Lang, string>> = {
  dinosaur: { sv: 'Dinosaurier', en: 'Dinosaurs' },
  pterosaur: { sv: 'Flygödlor', en: 'Flying reptiles' },
  marine: { sv: 'Havsreptiler', en: 'Sea reptiles' },
};
/** The plural, for the collection's filter buttons. */
export const groupName = (lang: Lang, g: Group): string => GROUP_NAME[g][lang];
/** Empty for real dinosaurs: only the look-alikes carry a label. */
export const groupNote = (lang: Lang, g: Group): string => (g === 'dinosaur' ? '' : GROUP[g][lang]);

const locale = (lang: Lang): string => (lang === 'sv' ? 'sv-SE' : 'en-GB');

/** Made once: a new one for every number took most of the time of a question. */
const FORMAT = { sv: new Intl.NumberFormat(locale('sv')), en: new Intl.NumberFormat(locale('en')) };

/** Swedish gets decimal comma and space as thousands separator through the locale. */
export const num = (lang: Lang, n: number): string => FORMAT[lang].format(n);

/** The name with a soft hyphen before its last part, so a narrow box breaks it as "Compso-gnathus", not "Compsognathu s". */
export const softName = (name: string): string =>
  name.replace(/(\p{L})((?:saurus|lophus|gnathus|pterus|pteryx|ceratops|rhynchus|coatlus|stropheus)(?: |$))/u, '$1\u00ad$2');

/** A name inside a sentence, with the mark after it: moves to the next line in one piece, and breaks at its soft hyphen only when wider than the box. */
export const nameHtml = (name: string, mark = ''): string => `<span class="name">${softName(name)}${mark}</span>`;

/** The build stamp as a local time, so a parent can see which version the device is running. */
export const buildTime = (lang: Lang, iso: string): string =>
  new Date(iso).toLocaleString(locale(lang), { timeZone: 'Europe/Stockholm', dateStyle: 'short', timeStyle: 'short' });

/** Rounded to a step. The catalogue keeps its exact values: a child reads "35 cm", not "0,35 m". */
const to = (n: number, step: number): number => Math.round(Math.round((n / step) * 1e6) / 1e6) * step;
/** At most one decimal, and none from ten up. */
const short = (lang: Lang, n: number): string => num(lang, n < 9.95 ? to(n * 10, 1) / 10 : to(n, 1));

/** A hard space before the unit, so a line never ends between them. */
export function metres(lang: Lang, m: number): string {
  return m < 0.975 ? `${to(m * 100, 5)}\u00a0cm` : `${short(lang, m)}\u00a0m`;
}

/** The weight as the page says it. The things beside it are counted from this, so the same words always come with the same number of things. */
export const saidKg = (kg: number): number => (kg < 0.995 ? to(kg * 1000, 10) / 1000 : kg < 10 ? to(kg, 0.5) : kg < 995 ? to(kg, kg < 100 ? 1 : 10) : to(kg, kg < 9950 ? 100 : 1000));

export function weight(lang: Lang, exact: number): string {
  const kg = saidKg(exact);
  if (kg < 1) return `${Math.round(kg * 1000)}\u00a0g`;
  if (kg < 1000) return `${num(lang, kg)}\u00a0kg`;
  const tonnes = short(lang, kg / 1000);
  return `${tonnes}\u00a0${lang === 'sv' ? 'ton' : tonnes === '1' ? 'tonne' : 'tonnes'}`;
}

/** Whole million years, and a single date when the span is shorter than that. */
export function when(lang: Lang, d: Pick<Dino, 'period' | 'fromMya' | 'toMya'>): string {
  const [from, until] = [to(d.fromMya, 1), to(d.toMya, 1)];
  const span = from === until ? `${from}` : `${from} ${lang === 'sv' ? 'till' : 'to'} ${until}`;
  return `${periodName(lang, d.period)}, ${lang === 'sv' ? 'för ' : ''}${span} ${t(lang, 'mya')}`;
}

/** What a child may type in the collection's search instead of a name: the kind of animal, what it ate, its time. */
const WORDS: Record<Group | Diet, Record<Lang, string>> = {
  dinosaur: { sv: 'dinosaurie dinosaurier', en: 'dinosaurs' },
  pterosaur: { sv: 'flygödla flygödlor flygreptiler flyga flyger flygande pterodaktyl pterodaktyler pterodaktylus pterodactyl pterosaurie pterosaurier flygdinosaurie flygdinosaurier', en: 'flying reptiles pterosaurs fly flies pterodactyls pterodactylus' },
  marine: { sv: 'havsreptiler havsödlor havsdjur havsdinosaurie havsdinosaurier', en: 'sea reptiles marine' },
  carnivore: { sv: 'köttätare köttätande kött rovdjur', en: 'meat-eaters meateaters carnivores' },
  herbivore: { sv: 'växtätare växtätande växter gräsätare', en: 'plant-eaters planteaters plants herbivores' },
  piscivore: { sv: 'fiskätare fisk', en: 'fish-eaters fisheaters' },
  omnivore: { sv: 'allätare växter smådjur', en: 'omnivores plants animals' },
};
export const searchWords = (lang: Lang, d: Pick<Dino, 'group' | 'diet' | 'period'>): string[] =>
  `${WORDS[d.group][lang]} ${WORDS[d.diet][lang]} ${PERIOD[d.period][lang]}`.toLowerCase().split(/[ -]/);

/** How heavy it was, as a row of at most twelve. */
export const heavyRow = (d: Pick<Dino, 'weightKg'>): Row => rowOf(HEAVY, saidKg(d.weightKg), 12);

export const capital = (s: string): string => s[0]!.toUpperCase() + s.slice(1);

/** The size in words. Height is only stated for animals that stand on the ground. */
function sizeNote(l: Lang, d: Dino): string {
  const size = d.wingspan
    ? `${metres(l, d.lengthM)} ${t(l, 'wingTips')}`
    : d.group === 'dinosaur'
      ? `${metres(l, d.heightM)} ${t(l, 'tall')} ${t(l, 'and')} ${metres(l, d.lengthM)} ${t(l, 'long')}`
      : `${metres(l, d.lengthM)} ${t(l, 'long')}`;
  return `${capital(t(l, 'about'))} ${size}`;
}

/** The texts an animal's page puts together itself, by the key of their clip (audio/read/<id>-<key>.mp3, and <id>-<key>-en.mp3 in English). */
export const PAGE_KEYS = ['size', 'time', 'place', 'weight', 'food', 'sound'] as const;
export type PageKey = (typeof PAGE_KEYS)[number];

export function pageText(l: Lang, d: Dino, key: PageKey): string {
  switch (key) {
    case 'size': {
      const row = lengthRow(d.lengthM);
      // What the text compares with length or weight, the pictures show more exactly; a flyer is drawn with its wings out, not standing.
      const like = d.wingspan || /läng|lång|bredare|tung|lätt/i.test(d.sizeLike.sv) ? '' : `${d.sizeLike[l]}. `;
      return `${like}${sizeNote(l, d)}, ${t(l, 'like')} ${rowName(l, row)}${row.count > 1 ? ` ${t(l, 'inRow')}` : ''}.`;
    }
    case 'time': return `${when(l, d)}.`;
    case 'place': return `${d.found[l]}.`;
    case 'weight': return `${capital(t(l, 'about'))} ${weight(l, d.weightKg)}, ${t(l, 'asMuch')} ${rowName(l, heavyRow(d))}.`;
    case 'food': return `${mealOf(d)[l]}.`;
    case 'sound': return d.sound[l];
  }
}
