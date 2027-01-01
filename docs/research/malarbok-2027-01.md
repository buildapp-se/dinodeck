# Målarboken: tryck, betalning och marknad

Läst 2027-01-01. Varje siffra har en länk eller en uträkning. **[S]** = bara sett i sökresultat, sidan gick inte att öppna. **[G]** = gissning. Kurser från Riksbanken 2026-12-30: [USD 10,60](https://api.riksbank.se/swea/v1/Observations/Latest/SEKUSDPMI), [EUR 11,23](https://api.riksbank.se/swea/v1/Observations/Latest/SEKEURPMI), [GBP 13,46](https://api.riksbank.se/swea/v1/Observations/Latest/SEKGBPPMI) kr.

## Svar

**Börja med Amazon KDP, en svensk utgåva, pris 129 kr i butik.** Ingen startavgift hittades, Amazon tar betalt och trycker, och boken säljs på Amazon.se. Du får cirka 45 kr per bok före skatt. Räkna med få sålda: butiken har redan svenska dinosauriemålarböcker för under 60 kr. Boken är ett test, inte en inkomst.

Två saker måste lösas först:

1. **Vrålen i appen.** De är gjorda på ElevenLabs gratisplan, som [bara får användas icke-kommersiellt](https://elevenlabs.io/terms-of-use), och `CONTEXT.md` bygger på att Dinodeck saknar intäkter. En app som gör reklam för en bok till salu kan falla utanför (min tolkning). Säkrast: gör om vrålen på [Starter, 6 dollar i månaden](https://elevenlabs.io/pricing), innan boken nämns i appen eller QR-koden trycks.
2. **Upplösningen.** Teckningarna räcker inte till 300 dpi som de är. Lagningen är gratis, se nedan.

## Jämförelse

Bok: 80 sidor, svartvit inlaga, mjukband, 8,5 x 11 tum (BoD: A4).

| Tjänst | Vem tar betalt | Når svenska köpare | Startkostnad | Tryck per bok | Du får vid 149 kr i butik |
|---|---|---|---|---|---|
| **Amazon KDP** | Amazon | Ja, [Amazon.se för mjukband](https://kdp.amazon.com/en_US/help/topic/A1W2W9A0UKZHAA) | Ingen hittad | [27,67 kr](https://kdp.amazon.com/en_US/help/topic/G201834340) | **56,67 kr** |
| **BoD** (svensk sajt, tyskt bolag) | Bokhandeln eller BoD Bokshop | Ja, [bokhandel och nätbokhandel](https://www.bod.se/priser) | [1 199 kr, ISBN ingår](https://www.bod.se/priser) | [69,54 kr](https://www.bod.se/priser) för egna exemplar | 23,20 kr i handeln, 34,80 kr i BoD:s butik |
| **Lulu**, egen butik | Lulu | Ja, Sverige finns som leveransland, frakt tillkommer (belopp ej läst) | Ingen | [5,05 euro](https://www.lulu.com/pricing), 57 kr | cirka 67 kr |
| **Lulu** via andra butiker | Butiken | Via Amazon och Ingram | [4,99 euro plus provexemplar](https://www.lulu.com/pricing) | 57 kr | cirka 11 kr |
| **IngramSpark** | Återförsäljaren | Via grossist, svensk täckning ej kontrollerad | [Gratis sedan 2023](https://www.ingramspark.com/blog/a-note-from-the-director-of-ingramspark-no-more-book-setup-fees) | Ej läst | Ej räknat. Avgift 1,875 % av priset **[S]** |
| **Bookvault** | Du, via egen butik | Osäkert: [prisverktyget täcker UK, USA, Kanada, Australien](https://help.bookvault.app/how-much-does-it-cost-to-print-and-ship-my-book) | [19,95 pund](https://bookvault.app/cost-to-print-your-book/), 269 kr | Ej läst | Ej räknat |
| **Gelato** | Du, via egen butik (t.ex. Etsy) | Ja, [tryck i Sverige](https://www.gelato.com/se/print-on-demand/sweden) **[S]** | Ej läst | Ej läst, sidan nekade (403) | Ej räknat |

- BoD-siffrorna kommer ur deras prisräknare (21 x 29,7 cm, 80 sidor, vitt 90 g). Vid 179 kr blir det 39,71 kr i handeln. Startavgiften är intjänad efter 52 böcker vid 149 kr (1 199 / 23,20).
- Lulu: 80 % av vinsten i egen butik. I andra butiker går [hälften av intäkten till kanalen först](https://help.lulu.com/en/support/solutions/articles/64000255464). Räknat på 149 kr minus 6 % moms, med antagandet att Lulus pris är utan moms.
- Gelato och Bookvault kräver att du själv är säljare, med kundtjänst, ångerrätt och moms. Fel väg för ett första test.
- **BoD är steg två.** Där finns [120-gramspapper](https://www.bod.se/priser), bättre för tuschpennor, och vägen till svensk bokhandel. Värt 1 199 kr först när KDP visat att någon köper.

## Räkneexempel, KDP på Amazon.se

Royalty = procentsats x pris utan moms, minus tryck ([formeln](https://kdp.amazon.com/en_US/help/topic/G201834330)). Satsen är 60 % från 110 kr, 50 % till och med 109 kr. [Priset anges utan moms](https://kdp.amazon.com/en_US/help/topic/G8BKPU9AGVZSF9QF), och [målarböcker för barn har 6 % moms](https://www.skatteverket.se/foretag/moms/saljavarorochtjanster/momssatspavarorochtjanster.4.58d555751259e4d66168000409.html).

| Pris i butik | Utan moms | Sats | Minus tryck | Du får |
|---|---|---|---|---|
| 59 kr | 55,66 kr | 50 % | 27,67 kr | 0,16 kr |
| 99 kr | 93,40 kr | 50 % | 27,67 kr | 19,03 kr |
| 119 kr | 112,26 kr | 60 % | 27,67 kr | 39,69 kr |
| **129 kr** | 121,70 kr | 60 % | 27,67 kr | **45,35 kr** |
| 149 kr | 140,57 kr | 60 % | 27,67 kr | 56,67 kr |

- **Sidor är gratis upp till 110.** Priset är fast för [24 till 110 sidor](https://kdp.amazon.com/en_US/help/topic/G201834340). Gör 108 sidor, inte 80: 50 djur med fakta till vänster och teckning till höger, plus åtta sidor för titel, innehåll och provrutor.
- Alla 70 djur på samma sätt är 148 sidor: 8,37 + 148 x 0,179 = 34,86 kr i tryck, 38,16 kr kvar vid 129 kr. Spara 20 djur till en andra bok i stället.
- USA vid 9,99 dollar: 0,60 x 9,99 - 2,84 = 3,15 dollar. Vid 7,99 dollar: 1,16 dollar.
- Utbetalning till svenskt konto går [i kronor](https://kdp.amazon.com/en_US/help/topic/GJD7DFFX6X88AK46), [cirka 60 dagar efter månadens slut](https://kdp.amazon.com/en_US/help/topic/GK2MKZUL6U3SFBPZ).
- Frakten kan avgöra köpet. Gränsen för fri frakt var 229 kr vid lanseringen **[S]**, dagens gräns är inte kontrollerad.

## Tryckkrav (KDP)

- Bilder: [minst 300 dpi, linjer minst 0,3 mm](https://kdp.amazon.com/en_US/help/topic/G201857950).
- Marginaler vid 24 till 150 sidor: [9,6 mm mot ryggen, 6,4 mm utåt](https://kdp.amazon.com/en_US/help/topic/GVBQ3CMEQW3W2VL6) utan utfall. Ritytan blir då 7,875 x 10,5 tum.
- Utfall: omslaget kräver alltid 3,2 mm. Inlagan slipper om ingen bild går ut i kanten, och djuren är frilagda. Välj **utan utfall**.
- Svenska [stöds för mjukband](https://kdp.amazon.com/en_US/help/topic/G200673300).

## Räcker teckningarna?

Mätt i `public/img/line/`: 70 djur där längsta sidan är 1 200 pixlar, och 3 bakgrunder på 1 536 x 1 024. Originalen i `img-src/line/` är 1 254 x 1 254, med djuret 1 007 till 1 246 pixlar brett (median 1 230). **Rättat 2027-01-01:** originalen ska ändå användas. Appens webp-filer ger igentäppta ögon och tänder och trappiga linjer när de förstoras, originalen ger rena. Alla 70 är förstorade och granskade utan underkända (`book/`).

| Placering | Bredd på papperet | Upplösning | Behov vid 300 dpi |
|---|---|---|---|
| Stående sida | 7,875 tum | 152 dpi | 2 363 pixlar |
| Liggande, vriden på sidan | 10,5 tum | 114 dpi | 3 150 pixlar |
| Utan åtgärd, skarpt | 4 tum | 300 dpi | finns |

**Billigaste lagning: förstora med skript, 0 kr.** Bilderna är rena svarta linjer utan gråskala, så de tål det. Testat på Triceratops: förstorad till 3 000 x 2 142 pixlar, lätt utjämnad och gjord helt svartvit. Utsnittet i närbild är rent, utan suddiga kanter. Att rita om bilderna behövs inte.

Kvar: köra alla 70, granska varje bild (ögon och klor är trängst) och beställa ett provexemplar. Vektorisering (`vtracer`, gratis) är ett alternativ som inte är provat. Omslaget i färg är en egen bild och är inte mätt.

## ISBN och AI-regler

- KDP kräver ISBN för målarböcker. De [räknas normalt inte som "low-content"](https://kdp.amazon.com/en_US/help/topic/GGE5T76TWKA85DJM). KDP:s [gratisnummer gäller bara på KDP](https://kdp.amazon.com/en_US/help/topic/G201834170), och förlaget visas som "Independently published".
- Eget svenskt ISBN är [gratis hos KB](https://www.kb.se/in-english/about-us/isbn-sweden.html) **[S]**. Villkor för privatpersoner och pliktexemplar är inte lästa (KB:s sida nekade).
- **AI måste anges till Amazon.** Bilder som ett AI-verktyg skapat ska [uppges vid publicering, även efter stora ändringar](https://kdp.amazon.com/en_US/help/topic/G200672390). Svara ja för bilderna, och för texten om den är AI-skriven.
- OpenAI: [du äger resultatet, men får inte påstå att en människa gjort det](https://openai.com/policies/row-terms-of-use/). Skriv öppet i boken: "Bilderna är gjorda med AI, fakta är kontrollerade mot källor."
- EU:s produktsäkerhetsregler: enligt författarförbundet ALLi [behöver KDP-författare inte göra något](https://selfpublishingadvice.org/gpsr/), Amazon visar sina egna uppgifter. Säljer du själv via Gelato eller Bookvault är ansvaret ditt. Om en målarbok räknas som leksak är inte utrett.

## Skatt i stora drag (inte skatterådgivning)

- **Hobby** passar ett litet test utan vinstsyfte. [Överskottet skattas som tjänst på blankett T2](https://skatteverket.se/privat/skatter/arbeteochinkomst/inkomster/hobby), med egenavgifter på 28,97 % för födda 1959 eller senare (2026). Underskott får sparas i fem år mot samma hobby.
- Av 1 000 kr i överskott blir cirka 527 kr kvar: egenavgifter 225 kr, skatt 248 kr. Antaget 32 % kommunalskatt, ingen statlig skatt.
- **Enskild firma** blir aktuellt när verksamheten är [självständig, varaktig och drivs för vinst](https://www.skatteverket.se/foretag/drivaforetag/startaochregistrera/fskatt.4.58d555751259e4d661680006355.html). Ingen beloppsgräns avgör. Fråga Skatteverket om fler böcker planeras.
- Moms: registrering [kan bli aktuell över 120 000 kr per år](https://skatteverket.se/privat/skatter/arbeteochinkomst/inkomster/hobby). Amazon lägger på läsarens moms.
- **USA:** utan giltigt intyg dras [30 % på tryckta böcker sålda på Amazon.com, .ca, .com.au och .co.jp](https://kdp.amazon.com/en_US/help/topic/G201274690). Amazon.se står inte i listan. Fyll i W-8BEN i KDP:s skatteintervju med personnumret som skattenummer. Avtalet säger att royalty [beskattas endast i hemlandet](https://lagen.nu/1994:1617) (artikel 12), alltså 0 %. Intyget förfaller efter tredje kalenderåret.

## Marknaden är trång

| Bok | Pris | Innehåll |
|---|---|---|
| [Målarbok för Barn: Dinosaurier](https://www.amazon.se/M%C3%A5larbok-f%C3%B6r-Barn-Daniel-Staszkiewicz/dp/B0CLRVTTC3), egenutgiven, svenska | 58,66 kr **[S]** | 106 sidor |
| [Under the Cover Press](https://www.amazon.se/Dinosaur-Colouring-Book-colouring-prehistoric/dp/B08SB9WB4N), engelska | 87,05 kr **[S]** | 50 bilder och fakta |
| [Müller, 50 söta bilder](https://www.bokus.com/bok/9783986572136/dinosauriemalarbok-for-barn-4-8-ar-med-50-sota-bilder-att-farglagga), svenska | 113 kr Amazon.se, 129 kr Bokus **[S]** | 50 bilder |
| [Målarbok Dinosaurier, Toystation](https://www.toystation.se/produkt/malarbok-dinosaurier/) | 49 kr | 48 sidor, slut i lager |
| [Awesome Dinosaurs, Rockridge](https://www.target.com/p/awesome-dinosaurs-coloring-book-for-kids-by-rockridge-press-paperback/-/A-90345271), engelska | 7,01 dollar | 76 sidor, 70 dinosaurier |
| [My Busy Dinosaur, Tiger Tales](https://penguinrandomhouse.com/books/714320/my-busy-dinosaur-coloring-book-by-tiger-tales-illustrated-by-cathy-hughes), engelska | 8,99 dollar | 192 sidor |

58,66 kr är exakt KDP:s lägsta tillåtna pris inklusive moms (27,67 / 0,50 x 1,06). Den säljaren tjänar alltså inget per bok. Priskrig går inte att vinna. Antalet träffar på Amazon är inte räknat, sidan nekade (503).

**Vad som inte skiljer ut boken:** 70 djur, "fakta" eller "svenska" var för sig. Allt finns redan.

**Vad som kan göra det, i ordning:**

1. **Svensk faktabok att färglägga.** En faktasida per djur med källor: när det levde, hur stort det var bredvid ett barn, vad det åt, hur namnet uttalas. Underlaget finns i appen.
2. **QR-kod per djur till gratisappen**, där barnet hör vrålet och målar samma djur. Kräver en fast länk per djur som aldrig ändras. Rikta texten till den vuxna.
3. **Djur andra saknar**, med havsreptiler och flygödlor rätt märkta som "inte en dinosaurie".
4. **Engelsk utgåva som bok två.** Större marknad, men hårdare konkurrens och lägre pris.

## Test och stoppregel

1. Lös vrålens licens och förstora teckningarna.
2. Sätt 108 sidor, ladda upp, ange AI, beställ provexemplar. Färglägg med krita och tusch innan boken släpps.
3. Släpp svensk utgåva på 129 kr. Inga annonser för boken.
4. **Efter 90 dagar:** under 10 sålda till okända, låt den ligga och gör inget mer. Över 30, gör engelsk utgåva och överväg BoD. Gränserna är mina.

Väntat utfall: 0 till 30 böcker på ett halvår **[G]**, alltså högst cirka 1 360 kr före skatt.
