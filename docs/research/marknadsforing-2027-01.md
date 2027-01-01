# Marknadsföring av gratisappen

Läst 2027-01-01. **[S]** = bara sett i sökresultat. **[G]** = min gissning, inte mätt. Dollar räknad till [10,60 kr](https://api.riksbank.se/swea/v1/Observations/Latest/SEKUSDPMI) (2026-12-30).

## Svar

Det finns ingen pålitlig siffra på hur många installationer en gratis svensk barnapp får per kanal. Rangordningen bygger på vad liknande utvecklare berättar och på mina gissningar. De fem dragen, i ordning:

1. **Butikssidan på svenska och engelska.** Görs en gång och arbetar sedan själv.
2. **Gratis målarbilder på egna webbsidor, spridda via Pinterest.** Det enda ni har som folk redan söker efter.
3. **Museer, bibliotek och pedagoger, en i taget,** med ett färdigt utskriftsblad.
4. **Föräldrar ni känner, sedan föräldragrupper** där administratören sagt ja.
5. **Lokalpress, därefter ett annonstest på högst 1 500 kr.**

Stöd: en ensam utvecklare av en ljudapp för barn skriver att [det mesta kom från sök i butiken](https://news.ycombinator.com/item?id=46705676), att föräldrar som tipsar varandra och en recension i en tysk papperstidning hjälpte, att sociala medier gav liten räckvidd och att Reddit inte fungerade. Det är ett enda exempel.

## Rangordning

Installationer under sex veckor. **Alla tal i tabellen är gissningar [G].**

| Drag | Timmar | Kronor | Installationer | Per timme | Per 100 kr |
|---|---|---|---|---|---|
| Butikssida, sv och en | 6 | 0 | 30 till 150 | 5 till 25 | gratis |
| Vänner, familj, kollegor | 2 | 0 | 15 till 40 | 8 till 20 | gratis |
| Föräldragrupper, med lov | 4 | 0 | 10 till 80 | 3 till 20 | gratis |
| Museer, bibliotek, pedagoger | 8 | 100 (utskrift) | 10 till 100 | 1 till 12 | 10 till 100 |
| Målarbilder och Pinterest | 10 | 0 | 5 till 60, växer sedan | 1 till 6 | gratis |
| Lokalpress | 3 | 0 | 0 till 100 | 0 till 33 | gratis |
| Show HN, ett inlägg | 2 | 0 | 0 till 140 | 0 till 70 | gratis |
| Google-annonser | 3 | 1 500 | 60 till 215 | 20 till 70 | 4 till 14 |
| Kort video (TikTok, Reels) | 12 | 0 | 0 till 50 | 0 till 4 | gratis |
| Dinosauriegrupper | 3 | 0 | 0 till 10 | 0 till 3 | gratis |

- Målarbilderna står högt i planen trots låg siffra, eftersom de fortsätter ge besök efter sex veckor. Vännerna behövs ändå, se nästa stycke.
- Show HN når utvecklare, inte familjer. En app fick [cirka 140 installationer på två dagar](https://medium.com/@razvanilin/886f8c152a17) **[S]**. Nya konton kan stoppas. Valfritt extra.
- **Testarna är första draget.** Enligt `BACKLOG.md` kräver Google 12 testare i 14 dagar. Välj föräldrar med barn 3 till 10 år: de blir också de första som kan berätta vidare.

## 1. Butikssidan

- Titel [högst 30 tecken, kort beskrivning högst 80](https://support.google.com/googleplay/android-developer/answer/13393723?hl=en). Förslag:
  - Svenska: `Dinodeck: dinosaurier för barn` (30). `Samla, måla och lär dig om 70 urtidsdjur. Gratis, utan reklam och konto.`
  - Engelska: `Dinodeck: Dinosaurs for Kids` (28). `Collect, paint and learn 70 prehistoric animals. Free, no ads, no account.`
- Skärmbilder med lite text, en version per språk. Visa i ordning: kortet, måla, scenen, utmaningen, föräldraläget.
- **Teacher Approved:** en publicerad app som följer familjereglerna [hamnar i granskningskön automatiskt](https://support.google.com/googleplay/android-developer/answer/10075896), och godkända kan visas på fliken Barn. Svenska finns inte bland språken, men engelska gör det. Den engelska versionen måste därför vara lika bra. Väntetid anges inte.
- "Gratis, utan reklam" skiljer inte ensamt: Yateland har flera dinosaurieappar på svenska som också [säger sig vara reklamfria](https://yateland.com/sv/apps/dinosaur-park) **[S]**. Lyft 70 djur med källor, svensk uppläsning och att barnet målar sitt eget djur.

## 2. Målarbilder och Pinterest

- I dag ligger alla djur bakom `#/`-adresser i en enda sida, och Google kände inte till `/dinodeck/` vid kontrollen 2026-10-27 (`CONTEXT.md`). Sök kan alltså inte hitta "målarbild triceratops".
- Bygg en vanlig webbsida per djur: teckningen som PDF, tre fakta och en länk till appen. Börja med de 10 mest kända. Det är agentarbete, inte Patriks timmar.
- Pinterest når enligt sina annonsverktyg [3,14 miljoner i Sverige, 63,8 % kvinnor](https://datareportal.com/reports/digital-2027-sweden) (sent 2026). Siffran är räckvidd för annonser, inte aktiva användare, och föll 7,1 % mellan juli och oktober.
- En pin kan [få fart efter månader eller år](https://help.pinterest.com/en/business/article/pin-performance-and-distribution). Pinterest råder till nytt innehåll ungefär en gång i veckan. Sökvolym för dinosauriemålarbilder hittades inte.
- Konkurrensen är gratis den också: [Tutkit har runt 113 dinosauriebilder](https://www.tutkit.com/sv/ladda-ner-bilder-grafik-mallar/dinosauriebilder-att-farglagga-gratis) på svenska **[S]**.

## 3. Museer, bibliotek, pedagoger

- **Evolutionsmuseet i Uppsala först.** De har [dinosaurievisning för föräldralediga 27 januari och Dinosauriepåsk 30 mars till 4 april](https://www.uu.se/evolutionsmuseet/program). Adress på sidan: info@em.uu.se. Erbjud ett färgläggningsblad med deras egna djur, med QR-kod, gratis.
- Sedan Naturhistoriska riksmuseet, som hade [dinosaurieprogram på höstlovet 2026](https://www.visitstockholm.com/events/step-into-the-world-of-dinosaurs-this-autumn-break/next/) **[S]**.
- Bibliotek: fråga barnbibliotekarien på hemorten om bladet får ligga framme på sportlovet.
- Pedagoger: ge bort materialet, inte appen. Ett temapaket (fem målarbilder, tidslinje, fem frågor) går att använda utan skärm. Vilka svenska lärarsajter som tar emot material gick inte att slå fast.
- Katalogen Educational App Store [tar en avgift](https://www.educationalappstore.com/blog/submit-adult-learning-apps) utan att ange beloppet där. Hoppa över. Common Sense Media [väljer själva](https://www.commonsensemedia.org/about-us/our-mission/about-our-ratings), ingen inlämningsväg hittad.

## 4 och 5. Grupper, press, video

- Föräldragrupper: läs gruppens regler, fråga administratören, skriv att du gjort appen själv, ett inlägg per grupp. Inga svenska gruppers regler gick att läsa utan inloggning.
- **Dinosauriegrupper: låt bli.** Paleontologer har [protesterat öppet mot AI-bilder av dinosaurier](https://gizmodo.com/paleontologists-upset-ai-generated-art-dinosaurs-1851503634), och Flickrs paleoart-grupp [förbjuder dem](https://www.flickr.com/groups/palaeoart/) **[S]**. Risken är en negativ tråd. Reddits regler är inte lästa (blockerat).
- Lokalpress: vinkeln är en lokal förälder som byggt en gratis dinosaurieapp utan reklam. Skicka till en tidning, med två bilder, veckan före lovet. Säg direkt att bilderna är gjorda med AI.
- Kort video: gör högst tre skärminspelningar (vrålet, måla och ställa ut, vulkanen) och använd dem överallt. Visa inga barn.

## Annonser

| Kanal | Siffra | Vad den gäller |
|---|---|---|
| Apple, Sverige | [0,57 dollar per tryck, 0,99 per nedladdning](https://adapty.io/blog/apple-ads-benchmarks-2026/), cirka 10,50 kr | Alla kategorier, inte barnappar |
| Apple, utbildning | [1,42 per tryck, 2,18 per nedladdning](https://adapty.io/blog/apple-ads-benchmarks-2026/) | Inte bara Sverige |
| Android, utbildning, USA | [1,00 till 3,50 dollar per installation](https://semnexus.com/cpi-benchmarks-app-category-platform-2026/) | Byråblogg |
| Västeuropa mot USA | [cirka 0,65 gånger](https://linkrunner.io/cost-per-install-benchmark) | Källa för talet saknas |

- Googles pris i Sverige blir då **7 till 24 kr per installation [G]** (1,00 till 3,50 x 0,65 x 10,60). Ingen svensk siffra för barnappar hittades.
- Google rekommenderar [en budget på minst 50 gånger budet](https://support.google.com/google-ads/answer/14104492?hl=en), som jag läser som per dag, och inga ändringar före 100 konverteringar. Vid 10 kr är det 500 kr om dagen. Ett hobbytest blir därför tre dagar, 1 500 kr, och ger en prislapp, inte en färdig kampanj.
- **Apple är billigast den dag appen finns där:** nya annonsörer får [100 dollar i kredit](https://ads.apple.com/app-store/help/billing/0032-apple-ads-promo-credit), cirka 1 060 kr eller runt 100 nedladdningar vid priset ovan. Inget skäl i sig att bygga för iPhone.

## Lagliga gränser

- **Rikta allt till föräldern.** Direkta köpuppmaningar till barn under 18 är [förbjudna i alla medier](https://www.konsumentverket.se/marknadsratt-foretag/marknadsforing-till-barn-regler-for-foretag/), även att be barnet övertala en vuxen. Det är punkt 28 i svarta listan. Domstolen har fällt fraser som ["köp här" och "uppgradera nu"](https://lagen.nu/dom/md/2012:14).
- Om regeln träffar "ladda ner gratis" till barn är inte klarlagt. Skriv ändå aldrig så till barn. Skriv: "För dig som har en dinosaurietokig femåring."
- **Boken skärper läget.** Nämn den bara i föräldraläget bakom spärren, aldrig på kort eller i spel.
- Direktreklam till barn under 16 är [förbjuden](https://www.konsumentverket.se/marknadsratt-foretag/marknadsforing-till-barn-regler-for-foretag/). Reklam ska [gå att känna igen och visa avsändaren](https://lagen.nu/2008:486) (9 §). Gäller även egna inlägg i grupper: skriv att appen är din.
- Mejlreklam till privatpersoner kräver [samtycke i förväg](https://lagen.nu/2008:486) (19 §). Skriv till verksamheters officiella adress, en gång, personligt.
- Marknadsföringslagen gäller [näringsverksamhet](https://lagen.nu/2008:486). En ren hobby kan falla utanför, men följ den ändå, särskilt när boken säljs.
- **Förskolor:** ingen nationell regel om reklam till föräldrar hittades. JO säger att [en skola inte är en allmän plats](https://lagen.nu/avg/jo/5566-2008): ledningen avgör och måste vara saklig och opartisk. Uppsalas riktlinjer säger att [en sponsor inte får göra reklam för sina produkter](https://www.uppsala.se/contentassets/25638e5b83cc424399070443cd0de7ce/riktlinjer_for_sponsring.pdf). Fråga rektorn, dela aldrig ut något vid grinden.
- Google: annonser på barninnehåll får [inte vara personanpassade eller uppmana barn att köpa](https://support.google.com/adspolicy/answer/9683742?hl=en). Rikta till vuxna.

## Plan, sex veckor

Förutsätter att appen är godkänd i Google Play. Är den inte det: kör vecka 3 till 6 mot webbversionen och skjut på annonserna.

| Vecka | Gör | Patriks tid |
|---|---|---|
| 3 (18 till 24 jan) | Butikssida på två språk, mätlänkar, be testarna berätta vidare | 3 h |
| 4 (25 till 31 jan) | Tio målarbildssidor live, utskriftsblad klart, mejl till Evolutionsmuseet och biblioteket | 3 h |
| 5 (1 till 7 feb) | Pinterest-konto och tio pins, mejl till fem museer eller bibliotek | 3 h |
| 6 (8 till 14 feb) | Två föräldragrupper med lov, mejl till lokaltidningen | 3 h |
| 7 (15 till 21 feb) | [Sportlov i Göteborg](https://hurbra.se/sportlov-2027/). Annonstest tre dagar, 500 kr per dag | 2 h |
| 8 (22 till 28 feb) | [Sportlov i Malmö och Uppsala](https://hurbra.se/sportlov-2027/). Räkna ihop och besluta | 2 h |

**Stoppregel** (gränserna är mina):

- Annonser: stanna vid 1 500 kr oavsett resultat. Pausa efter 750 kr om priset är över 25 kr per installation. Fortsätt bara under 10 kr, och då efter ett nytt ja.
- Gratiskanal: under 5 installationer efter 4 timmars arbete, sluta med den.
- Helheten: under 100 installationer efter vecka 8, sluta marknadsföra. Låt butikssidan och målarbilderna ligga.

## Mäta utan att spåra barn

- **Ingen mätkod i appen.** Play Console räcker: besök och klick på butikssidan [per land, språk och `utm`-märkt länk](https://support.google.com/googleplay/android-developer/answer/9859173?hl=en). Installationer ligger på sidan Grow users overview.
- En märkt länk och QR-kod per kanal: `utm_source=museum`, `bibliotek`, `pinterest`, `grupp`, `press`. Små källor [slås ihop till "Other"](https://support.google.com/googleplay/android-developer/answer/9859173?hl=en), så räkna med luckor.
- Komplettera med sidvisningar på målarbildssidorna (Cloudflare, utan kakor) och frågan "Hur hittade ni hit?" till vuxna som hör av sig. `BACKLOG.md` föreslår att stänga av Cloudflares mätning under `/dinodeck/`: lägg i så fall målarbilderna på en egen adress.
- För bok varje söndag: kanal, timmar, kronor, klick, installationer. Det är hela analysen.
