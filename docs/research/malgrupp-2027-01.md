# Dinodeck och målgruppen, 2027-01-01

**K** = källans fynd, **B** = min bedömning. Källor märkta * har jag läst som sammanfattning (abstract), inte i fulltext. Koden är läst i `f08e0a8`. Inget är provat med barn.

## 1. Rekommenderade ändringar, störst väntad effekt först

Ordningen är B. "Låst" = strider mot ett låst beslut i CONTEXT.md.

| # | Del | Ålder | Ändra så här | Belägg | Insats | Låst |
|---|---|---|---|---|---|---|
| 1 | Utmaning | 8 till 10 | Ställ faktafrågorna om djur barnet redan har, helst det senast vunna. I dag gäller de kortet man spelar om, som är låst: svaret går inte att läsa i förväg | Kod: `fact(target)`, `meaningQuestion(target)`. B: blir gissning | S | Nej, men CONTEXT säger "från kortet": förtydliga raden |
| 2 | Utmaning | Alla | Förklara svaret i en mening: "Triceratops åt växter, den hade näbb". Vid fel: en ledtråd i stället för bara "försök igen". Uppläst för 3 till 7 | K: [Callaghan*][call], [Outhwaite*][outh], [Tärning*][tarn] | M | Nej, fortfarande inget straff |
| 3 | Utmaning | 8 till 10 | Ny typ, "Vet vi eller gissar vi?": känner forskarna färgen på djuret, eller är den en gissning? Fältet `colour` finns. Visa skälet efteråt | K: [Lgr22][lgr] kräver granskning av information i åk 4 till 6. B: känns vuxet | S till M | Nej |
| 4 | Utmaning, tidslinje | 6 till 10 | Ny typ, "Vem levde först?" och "Kunde de ha träffats?", med svaret visat på tidslinjen. Bara par med god marginal | K: [Trend*][trend], [Lgr22][lgr] | M | Nej |
| 5 | Tidslinje | 5 till 10 | Gör asteroiden tryckbar: varför dog de ut, och varför klarade sig några fåglar? Kort, uppläst, med källa | K: [barnfrågor i But Why][why] | M | Nej |
| 6 | Utmaning | Alla | Ordna omgångens fem frågor från lätt till svår i stället för slumpvis | K: [Callaghan*][call], [Jansen*][jans] | M | Nej |
| 7 | Utmaning | 8 till 10 | Byt hälften av "7 × 8" mot mått från korten: "En Triceratops är 9 m. Hur långa är tre på rad?", dubbelt, hälften, skillnad. Felsvar ur tabellen bredvid, inte ±3 | K: [Lgr22][lgr]. B: gör matten till dinosaurier | M | Nej |
| 8 | Utmaning | 6 till 10 | Ny typ, "Vilken är inte en dinosaurie?", med flygödlor och havsreptiler. `group` finns | K: [Lgr22][lgr]: sortering och gruppering av djur | S | Nej |
| 9 | Utmaning | 3 till 7 | Säg djurets namn när barnet svarat rätt på en bildfråga. Klippen finns | K: namnen är grunden för djupare kunskap, [Palmquist][palm] | S | Nej, det är ingen lyssnafråga |
| 10 | Utmaning | 6 till 7 | Börja med plus och minus inom 10, ta 11 till 20 senare i omgången. I dag kan första frågan vara 17 − 9 | K: [Lgr22][lgr] nämner antal och ordning i förskoleklass, räknesätten först i åk 1 till 3 | S | Nej |
| 11 | Utmaning | 3 till 4 | Räkna 1 till 3 först, sedan 4 och 5. Aldrig 0 som felsvar | K: [Sarnecka*][sarn], [Shusterman*][shus]. B: siffrorna | S | Nej |
| 12 | Kort | 3 till 10 | En rad "Prata om" på baksidan, och för de äldre "Lär en vuxen": något barnet kan förklara | K: [Taylor*][tayl], [Booton*][boot], [Palmquist][palm] | M | Nej |
| 13 | Måla, scen | 3 till 5 | Större träffyta för färger och verktyg (i dag 46 till 48 px), gärna 64 px, och färre färger synliga åt gången | K: [NN/g][nnm] säger 2 cm, ungefär 120 px på en telefon (min omräkning). B: 64 px är en kompromiss | M | Nej |
| 14 | Föräldraläge, startsida | Vuxna | Kort sida "För vuxna": vad barnet övar per nivå, inga konton, köp eller annonser, speltid, utskrifter för förskolan | K: [Broekman][broe], [Cooney Center][coon] | S | Nej |
| 15 | Utmaning | 8 till 10 | Sätt titeln "Forskare" på knappen, behåll åldern | K: barn ratar det som känns för yngre, [NN/g][nnw]. B: titeln | S | Nej, åldrarna står kvar |

Redan i BACKLOG eller konkurrentfilen, och starkare med källorna här: uppläsning av alla kort, djuren i skala efter "Vilken var längst?", svårare frågor när det går bra.

## 2. Vad åldrarna klarar

**3 till 5 år**
- K: I en indisk studie av 90 barn kunde 27 % av 2- och 3-åringarna trycka på avsett ställe. Av 4- till 6-åringarna klarade 57 % att trycka och dra, och 63 % följde en animerad instruktion ([Yadav 2020*][yad]). Handen som pekar är alltså rätt väg, text är det inte.
- K: Förmågan att trycka och dra ökar tydligt från 3 till 6 år ([Vatavu*][vata], 89 barn). Att dra något till en exakt punkt är svårt, och under 5 bör tvåhandsgrepp undvikas ([NN/g][nnm]).
- K: Under 6 år förstår barn inte diskreta miner och ljud som återkoppling ([NN/g][nnk]). Rätt och fel måste synas tydligt.
- K: Många barn svarar med sista räkneordet utan att förstå att det är antalet ([Sarnecka*][sarn]). Mängder upp till fyra klarar även de som inte förstått, fem till nio skiljer grupperna åt ([Shusterman*][shus]).

**6 till 7 år**
- K: 6-åringar förstod lätt ett spel med bild- och ljudinstruktion ([NN/g][nnk]). Läsningen är på väg, så uppläst fråga ska vara kvar (B).
- K: Ovidkommande detaljer i bilder sänkte läsförståelsen i åk 1 och 2 ([Eng*][eng], 60 barn).

**8 till 10 år**
- K: Från ungefär 7 år börjar barn resonera logiskt och dra slutsatser ([NN/g][nnk]). Då räcker det inte att känna igen (B).
- K: Redan en 6-åring avfärdade en sajt som "for babies" ([NN/g][nnw]).

**Svårighet.** K: I ett adaptivt matteprogram (207 barn, åk 3 till 6) löste barnen fler uppgifter och förbättrades mer ju högre andel rätt som ställts in ([Jansen*][jans]). B: sikta på minst 4 av 5 rätt på första försöket. Med tre svar ger ren gissning 1 av 3.

**Tid.** K: Rekommendationen är högst en timme skärm per dag för 2 till 5 år och en till två timmar för 6 till 12. Faktisk tid 2024 var 51 minuter (2 till 4 år) och 1 timme 37 minuter (5 till 8 år) ([Mediemyndigheten][mm]). Jag hittade inget pålitligt mått på hur länge ett barn orkar en app. B: en omgång på 2 till 4 minuter passar.

## 3. Nivåerna mot Lpfö18 och Lgr22

Andelarna är simulerade med appens egen kod, 40 000 frågor per nivå.

| Nivå | Passar | För lätt eller för svårt | Saknas |
|---|---|---|---|
| 3 till 5 | Räkna och plus med figurer (19 %), vems unge (23 %), kött eller växter (24 %), gräv och silhuett (34 %). [Lpfö18][lpfo] nämner antal, ordning, mätning, växter och djur | 4 och 5 är svårt för många 3-åringar | Uppläst namn, ordning efter storlek |
| 6 till 7 | Silhuett (24 %), matte (24 %), unge, kost och längd (18 % var) | Minus upp till 20 är svårt för 6-åringen. Silhuett mellan olika kroppar är lätt för 7-åringen | Gruppering, före och efter |
| 8 till 10 | Liknande silhuetter (31 %), gånger (19 %), längst (24 %) | Längst i bild är lätt, minst 50 % skillnad. Kost och namnets betydelse (20 %) gäller ett låst kort. "När levde" (5 %) går att läsa av på tidslinjen | Resonemang, belägg, tid, samband |

[Lgr22][lgr] för åk 1 till 3: livscykler, anpassningar, gruppering, enkla näringskedjor, skala, dubbelt och hälften, tidslinjer. Åk 4 till 6: evolution, biologisk mångfald, granskning av information. Dinosaurier är ett bra exempel på detta men inget eget mål, så skriv "övar", inte "uppfyller läroplanen" (B).

**Varför 8 till 10 tappar intresset (B):** hälften av frågorna är att känna igen en form eller se vilken som är störst. De som kan mycket om dinosaurier får aldrig visa det. Rad 1, 3, 4 och 7 är därför viktigare än fler spel.

## 4. Vad som drar tillbaka barnet, och vad som stör

- K: Av 133 appar som 3- till 5-åringar använde hade 45,9 % hinder som förlänger spelandet, 45,1 % lockbeten och 17,3 % tidspress ([Radesky][rad]). Daglig belöning räknas där som lockbete.
- B: Dagens ägg ligger nära den gränsen men på rätt sida: ingen räkning av dagar, inget går förlorat. Lägg aldrig till påminnelser eller "kom tillbaka i morgon".
- K: Väntade belöningar för att göra klart något minskar den fria lusten (d = −0,36, 128 studier) ([Deci*][deci]). B: låt det vunna kortet vara belöningen, lägg inte till mynt, märken eller nivåer.
- K: Intressanta men ovidkommande detaljer försämrar lärandet ([Rey*][rey], [Sundararajan*][sund]). För 5- till 6-åringar sänkte de resultatet i en vikuppgift, men inte för åk 3 ([Colliot*][coll]). Animerade bilddetaljer sänkte förståelsen hos förskolebarn utan att göra boken roligare ([Son*][son]).
- B: Lek får vara yvig i scen, bad och natt. Fråga och faktatext ska stå stilla, och rörelse där ska visa svaret.
- K: I en granskning med de fyra pelarna (aktivt, engagerat, meningsfullt, socialt) fick de flesta appar 1 av 3 på varje pelare, och socialt samspel hade näst oftast 0 ([Penn State][psu]). B: socialt är också Dinodecks svagaste pelare. Rad 12 är det billigaste svaret.

## 5. Dinosaurieintresset och barnens frågor

- K: Nästan en tredjedel av små barn har ett mycket starkt intresse, oftare pojkar ([DeLoache*][delo], 177 föräldrar). Bland 211 fyraåringar var intresse för kunskapsområden som dinosaurier sex gånger vanligare hos pojkar ([Johnson*][john]).
- K: Sannolikheten för sådana intressen sjunker när skolan börjar ([Alexander*][alex]). Det stämmer med att 8 till 10 är svårast.
- K: Flickors tidiga intresse för naturvetenskap hängde ihop med bättre resultat vid 8 år ([Leibham*][leib]). B: undvik att se ut som en pojkapp, bad och ungar hjälper.
- K: Föräldrar till dinosaurieexperter samtalade mindre aktivt med barnen än föräldrar till nybörjare ([Palmquist][palm]).
- K: 10- och 11-åringar saknade nästan helt en tydlig ordning i jordens historia och delade in den i "extremt gammalt" och "mindre gammalt" ([Trend*][trend]).
- **Frågorna:** jag hittade ingen studie som räknat dem. I ett avsnitt av barnradion But Why rör minst tio inspelade frågor från barn, ungefär 4 till 8 år, utdöendet: varför, när, hur asteroiden gjorde det, varför andra djur överlevde. Andra gäller släktskapet med fåglar ([utskrift][why]). Urvalet är redaktionens och avsnittets tema var fåglar.
- B: Appen svarar bra på hur stor, vad den åt och hur den lät. Utdöendet är bara ett märke på tidslinjen.

## 6. Vad vuxna letar efter

- K: 600 nederländska föräldrar till barn 3 till 7 år: viktigt att barnet har roligt 96,4 %, förstår appens syfte 90,0 %, klarar den själv 87,3 %, att föräldern kan göra egna inställningar 80,0 %, att barnet lär sig 79,7 % ([Broekman][broe], 2016).
- K: Över 400 amerikanska föräldrar 2014: lärvärde, rätt ålder, integritet, inga annonser eller köp. 49 % satte 3 till 5 på en femgradig skala för hur svårt det är att hitta bra appar ([Cooney Center][coon]).
- K: Oron för medieanvändning ökar, mest bland småbarnsföräldrar ([Mediemyndigheten, 2025][mmp]).
- K: Förskolan ska främst använda analoga lärverktyg ([Skolverket][skv]), och för barn över 2 år ska andra användas med stor restriktivitet ([Lpfö18][lpfo]). B: sälj inte in appen som förskoleapp. Målarbilderna på papper är det förskolan kan använda. Lågstadiet är en rimligare skolmålgrupp.

## Inte verifierat

Om ändringarna gör appen roligare: det kräver barn. Prova rad 1 till 4 med två eller tre barn på 8 till 10 år före större bygge. Flera studier är amerikanska eller äldre än tio år. Meyers originalartikel om de fyra pelarna gick inte att öppna, siffrorna kommer från universitetets pressmeddelande.

[call]: https://consensus.app/papers/details/w:0d4304c3-a21f-484f-8e7e-682733c3b016/?utm_source=claude_code
[outh]: https://consensus.app/papers/details/w:18423e8c-621a-48c0-bf1c-65ac6d15f4e1/?utm_source=claude_code
[tarn]: https://consensus.app/papers/details/w:5274fbd2-e8f3-4dca-9fdb-6b3e16391e41/?utm_source=claude_code
[lgr]: https://skolfs.skolverket.se/api/document/SENASTE_LYDELSE/2010:37/pdf
[lpfo]: https://www.skolverket.se/undervisning/forskolan/laroplan-for-forskolan
[skv]: https://www.skolverket.se/undervisning/forskolan/guide-till-andringar-i-forskolans-laroplan
[trend]: https://consensus.app/papers/details/w:6f0bdc75-7f71-4470-8f0b-4197a2c990b0/?utm_source=claude_code
[why]: https://npr.brightspotcdn.com/b0/c3/a6ae1c6546948e5bca80fdb707a0/butwhy-dinosaurbirds-ep284-transcript.pdf
[jans]: https://consensus.app/papers/details/w:2d3de069-6caa-4ea7-be08-d3e41e9ad848/?utm_source=claude_code
[palm]: https://faculty.weber.edu/eamsel/Classes/Practicum/Treehouse%20Practicum/Papers/Palmquist%20&%20Crowley%20(2007).pdf
[sarn]: https://consensus.app/papers/details/w:6a0ab7fd-cb82-4c9b-af4c-da5ab1d24561/?utm_source=claude_code
[shus]: https://consensus.app/papers/details/w:6cc5ab5a-f3a6-4ad6-99b8-b72f831f1719/?utm_source=claude_code
[tayl]: https://consensus.app/papers/details/w:c1afcfee-275f-48fe-92ce-8a50cccc12b7/?utm_source=claude_code
[boot]: https://consensus.app/papers/details/w:cf9c6ab5-fe2a-4d18-9b19-9ce3b294bdfb/?utm_source=claude_code
[nnm]: https://www.nngroup.com/articles/children-ux-physical-development/
[nnk]: https://www.nngroup.com/articles/kids-cognition/
[nnw]: https://nngroup.com/articles/childrens-websites-usability-issues
[broe]: https://pure.uva.nl/ws/files/16231568/parental_perspective_on_apps_for_young_children.pdf
[coon]: https://joanganzcooneycenter.org/?p=12320
[yad]: https://consensus.app/papers/details/w:e5dab998-e3bd-4bd5-b3c7-61f8f0e72863/?utm_source=claude_code
[vata]: https://consensus.app/papers/details/w:803bae62-7ac8-4b34-b343-627e0aa1d95e/?utm_source=claude_code
[eng]: https://consensus.app/papers/details/w:cc140b80-10e3-4e66-b905-e74c7795b356/?utm_source=claude_code
[mm]: https://mediemyndigheten.se/globalassets/rapporter-och-analyser/ungar--medier/mediemyndigheten-rapport-smaungar-och-medier.pdf
[mmp]: https://via.tt.se/pressmeddelande/4064171/ny-statistik-anvandningen-av-digitala-medier-minskar-bland-yngre-barn
[rad]: https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/
[deci]: https://openalex.org/W2007851141
[rey]: https://consensus.app/papers/details/w:067754e4-6342-456f-99c6-df34d267cb85/?utm_source=claude_code
[sund]: https://consensus.app/papers/details/w:0f80373e-7f11-402b-9849-f2e11ab7ced0/?utm_source=claude_code
[coll]: https://consensus.app/papers/details/w:f38d9d84-fd5d-4d6b-96b7-55d992038bba/?utm_source=claude_code
[son]: https://consensus.app/papers/details/w:58dbd932-5938-493c-b5b9-3c4d8fb7dd81/?utm_source=claude_code
[psu]: https://www.psu.edu/news/research/story/top-educational-apps-children-might-not-be-beneficial-promised
[delo]: https://consensus.app/papers/details/w:cc08bc31-bb5c-4429-b8d5-72a1556c844a/?utm_source=claude_code
[john]: https://consensus.app/papers/details/w:4c6c8b23-9492-4ff7-9044-888e03af69d2/?utm_source=claude_code
[alex]: https://consensus.app/papers/details/w:079b78a8-cdc2-4916-bab4-085bff331f88/?utm_source=claude_code
[leib]: https://consensus.app/papers/details/w:1f95b38b-5fac-4320-be59-adca62203be9/?utm_source=claude_code
