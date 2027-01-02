import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import { CLAIMS, claim } from './know.ts';

/** The sentences the claims were checked against by hand: what is known, and what the card itself calls a guess. */
const CHECKED: Record<string, [known: string, guess: string]> = {
  'tyrannosaurus-rex': ['I förstenat bajs från T. rex finns små benbitar kvar. Så vet forskare att den svalde ben.', 'En vuxen kunde nog springa ungefär 22 kilometer i timmen, lika fort som en snabb cyklist.'],
  triceratops: ['Forskare har hittat bitmärken från Tyrannosaurus på Triceratops-ben.', 'Kragen och hornen användes troligen både till försvar och för att visa upp sig för andra Triceratops.'],
  stegosaurus: ['De största plattorna var över en halv meter höga.', 'Några forskare tror svagt, andra tror ungefär som en ko.'],
  velociraptor: ['En Velociraptor hade en benbit från en flygödla i magen när den dog.', 'Den stora klon på varje fot höll nog fast bytet.'],
  diplodocus: ['Svansen hade omkring 80 ben.', 'Svansen kan ha varit ett vapen mot rovdjur.'],
  ankylosaurus: ['Svansklubban var gjord av ben som vuxit ihop.', 'Exakt hur de satt vet ingen, för plattorna hade lossnat från skelettet när man hittade dem.'],
  pteranodon: ['Man har hittat ett halsben från en Pteranodon med en hajtand fastkilad intill. En haj hade bitit den.', 'Tungan kunde nog röra sig mycket, som hos en fågel.'],
  spinosaurus: ['Svansen var platt som en paddel.', 'Forskare är inte överens om hur mycket den simmade och hur mycket den vadade.'],
  allosaurus: ['Den hade tre fingrar med kraftiga klor på varje hand och små horn ovanför ögonen.', 'Några Allosaurus har märken som kan komma från andra Allosaurus tänder, så ibland slogs de nog med varandra.'],
  carnotaurus: ['Carnotaurus hade ett kort, högt huvud.', 'Ingen har hittat underbenen. Forskare får gissa hur de såg ut genom att titta på släktingar.'],
  dilophosaurus: ['Ett skelett har skador på åtta ben i armarna och axlarna.', 'Djuret levde ändå vidare i flera månader, kanske i flera år.'],
  deinonychus: ['Klon på foten var lika lång som ett barns hand.', 'Ungarna åt annan mat än de vuxna. Därför tror en del forskare att de inte jagade i flock som vargar.'],
  gallimimus: ['Gallimimus hade tre fingrar med böjda klor på varje hand och en näbb helt utan tänder.', 'Den kan ha sprungit lika fort som en galopperande häst.'],
  oviraptor: ['Den hade inga tänder, men käkarna var mycket starka.', 'Det var nog sina egna ägg den låg på!'],
  therizinosaurus: ['Klorna kunde bli runt en halv meter långa.', 'Ingen har hittat huvudet. Man har bara armar, bakben och några revben.'],
  microraptor: ['Den bytte vingfjädrar några i taget, precis som flygande fåglar gör i dag.', 'Den kunde glidflyga mellan träden och kanske flaxa lite.'],
  argentinosaurus: ['Lårbenet var ungefär 2,5 meter långt.', 'De allra största dinosaurierna hörde nog bara djupa ljud.'],
  apatosaurus: ['Den hade en enda klo på varje framfot och tre på varje bakfot.', 'Den växte fort. Kanske var den fullvuxen redan vid 10 år. Andra forskare tror att det tog mycket längre tid.'],
  iguanodon: ['En stor växtätare med en vass tagg på varje tumme.', 'Taggen på tummen var kanske ett vapen mot rovdjur.'],
  maiasaura: ['Maiasaura hittades tillsammans med ägg och ungar i olika åldrar.', 'Kanske var benen ändå för svaga för att gå.'],
  pachycephalosaurus: ['Skalltaket på Pachycephalosaurus kunde vara över 20 centimeter tjockt och omgavs av små knölar och taggar.', 'Forskare är inte överens: en del tror att de i stället knuffade varandra i sidan.'],
  plateosaurus: ['Över hundra skelett har hittats.', 'På händerna hade den stora klor, kanske till att försvara sig med.'],
  plesiosaurus: ['Den hade över 30 ben i halsen.', 'Forskare tror att den födde levande ungar, som en släkting gjorde.'],
  ichthyosaurus: ['Man har hittat fossil av mammor med ungar i magen, så ungarna föddes levande i vattnet.', 'Den hörde nog dåligt och kunde troligen inte hitta fisk med ljud, som delfiner gör.'],
  coelophysis: ['Man trodde länge att Coelophysis åt sina egna ungar, men benen i magen visade sig komma från en liten krokodilsläkting.', 'Coelophysis jagade troligen på dagen.'],
  herrerasaurus: ['Herrerasaurus hade starka bakben, korta armar och stora händer med vassa klor.', 'En skalle har bitmärken som troligen kom från en annan Herrerasaurus.'],
  eoraptor: ['Tänderna hade olika form: en del var böjda och sågtandade, andra såg ut som små blad.', 'De är inte överens om den är närmast släkt med långhalsarna eller med rovdinosaurierna.'],
  ceratosaurus: ['Den hade fyra fingrar på varje hand, men bara tre av dem hade klor.', 'Hornet var för tunt för att slåss med, så forskare tror att det användes för att visa upp sig.'],
  kentrosaurus: ['Över 1 200 ben från ungefär 50 djur har hittats.', 'Enligt en uträkning kunde den svepa i en halvcirkel, och spetsen rörde sig kanske lika fort som en bil kör i stan.'],
  baryonyx: ['I magen på det första skelettet hittade forskarna fiskfjäll och ben från en ung släkting till Iguanodon.', 'Den kan ha stått vid flodkanter eller vadat i grunt vatten och fångat byten med klorna.'],
  edmontosaurus: ['Ett fossil som är så fint att det kallas mumie visar att den hade hovar, ungefär som en häst.', 'En Edmontosaurus har ett läkt bett i svansen som troligen kom från en Tyrannosaurus rex.'],
  shonisaurus: ['Bara huvudet var nästan tre meter långt.', 'Forskare tror att de stora kom dit för att föda.'],
  cryolophosaurus: ['Kammen var för tunn för att slåss med.', 'Forskare tror att den användes för att visa upp sig.'],
  anurognathus: ['Huvudet var bredare än det var långt.', 'Runt munnen hade den kanske styva borst, lite som morrhår.'],
  liopleurodon: ['Huvudet upptog nästan en fjärdedel av hela längden.', 'Kanske rusade den fram snabbt för att fånga byten.'],
  amargasaurus: ['De längsta taggarna på halsen var ungefär 60 centimeter, lika långa som två linjaler.', 'Hur taggarna såg ut utanpå är en gåta.'],
  ouranosaurus: ['Ben stack rakt upp från ryggraden. De längsta var över en halv meter höga.', 'Forskare vet inte om huden på ryggen bildade ett tunt segel eller om där fanns en tjockare puckel, som på en kamel.'],
  deinocheirus: ['Fiskben och fiskfjäll låg kvar i magen.', 'Ett skelett hade över 1 400 stenar i magen. De hjälpte kanske till att mala maten.'],
  psittacosaurus: ['På svansen hade den långa borst, som en sopkvast. De var ungefär 16 centimeter, nästan lika långa som en penna.', 'Ett fossil visar ett litet däggdjur mitt i en kamp med en större Psittacosaurus. Forskare tror att däggdjuret anföll.'],
  borealopelta: ['I magen fanns bränt trä.', 'De ljusa taggarna var kanske till för att synas.'],
  tanystropheus: ['Halsen var nästan tre gånger så lång som biten mellan axlarna och höfterna, men hade bara 13 ben i sig.', 'Forskarna är inte överens om hur stel halsen var.'],
  cartorhynchus: ['När de tittade genom stenen med röntgen såg de flera rader runda tänder, bra att krossa mat med.', 'Fenorna var böjliga, så kanske kunde den ta sig upp på land, lite som en säl.'],
  heterodontosaurus: ['Händerna hade fem fingrar, men de två yttersta var mycket små.', 'Betarna hade den kanske för att försvara sig, eller för att visa upp sig.'],
  shunosaurus: ['Den del av tanden som stack upp kunde vara 8 centimeter lång, som ett finger.', 'Med svansen kunde den nog slå mot rovdjur.'],
  monolophosaurus: ['Bara huvudet var ungefär 80 centimeter långt.', 'När någon ritar benen och armarna får de titta på släktingar och gissa.'],
  'yi-qi': ['Fjädrarna liknade små penslar.', 'De tror att Yi qi gled mellan träden, men vet inte exakt hur vingarna såg ut när de var utspända.'],
  epidexipteryx: ['Framtänderna var långa och pekade framåt.', 'Andra små dinosaurier med långa fingrar hade vingar av hud. Kanske hade Epidexipteryx det också.'],
  pachyrhinosaurus: ['På en skalle är knölen på nosen 43 centimeter tvärs över.', 'Unga och gamla djur har hittats tillsammans, så forskare tror att de levde i flock.'],
  einiosaurus: ['Alla vuxna såg inte likadana ut: hos en del böjde sig noshornet nedåt, medan andra hade ett rakare horn.', 'Kanske var det en hel flock som dog på en gång.'],
  kosmoceratops: ['Huvudet hade 15 horn och krokar.', 'Forskare tror att allt det här var till för att visa upp sig.'],
  pterodaustro: ['I underkäken satt ungefär 1 000 tänder. De var tunna som stråna i en tandborste.', 'Den svalde små stenar. De hjälpte nog till att krossa maten i magen.'],
  nyctosaurus: ['På vissa vuxna var kammen nästan tre gånger så lång som skallen.', 'Trots namnet vet ingen om den var vaken på natten.'],
  caudipteryx: ['Vissa av fjädrarna på armarna var ungefär lika långa som en penna.', 'Forskare som har mätt benen tror att den sprang ungefär som fåglar gör i dag.'],
  mononykus: ['På varje hand satt en enda klo. Den var ungefär lika lång som ett finger på en vuxen.', 'Forskare tror att Mononykus bröt upp bon med dem, ungefär som en myrslok.'],
  hesperornis: ['Hesperornis hade lång hals, spetsig näbb och mycket små vingar.', 'Ett av skelettets ben har bitmärken som troligen kommer från ett stort kräldjur i havet.'],
  jakapil: ['Forskarna hittade över 40 bitar av pansaret tillsammans med skelettet.', 'Exakt vilka den var närmast släkt med är osäkert.'],
};

/** How the cards say that something is not certain. */
const UNSURE = { sv: /tror|kanske|nog\b|troligen|kan ha|som kan|ingen|inte (exakt|överens|om)|gissa|gåta|osäkert|uppskattning/i, en: /think|maybe|probably|may have|may come|perhaps|nobody|not (agree|know)|guess|puzzle|uncertain|estimates|argued/i };

test('what we know and what we guess about an animal stands word for word on its card, and only the guess sounds like one', () => {
  assert.deepEqual(Object.keys(CLAIMS), Object.keys(CHECKED));
  for (const [id, checked] of Object.entries(CHECKED)) {
    const d = DINOS.find((x) => x.id === id)!;
    for (const which of [0, 1] as const) {
      const { clue } = claim(d, which);
      assert.equal(clue.sv, checked[which], `${id}: the card says something else now, look at its row in know.ts`);
      for (const lang of ['sv', 'en'] as const) {
        assert.ok([d.short, ...d.facts, d.long, d.sound, ...(d.colourText ? [d.colourText] : [])].some((text) => text[lang].includes(clue[lang])), `${id}: ${clue[lang]}`);
        assert.equal(UNSURE[lang].test(clue[lang]), which === 1, `${id}: ${clue[lang]}`);
      }
    }
  }
});
