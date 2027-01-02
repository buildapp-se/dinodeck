---
schemaVersion: 1
status: active
currentGoal: "70 djur, söt stil i föräldraläget för alla (inte bekräftad av Patrik). Kvar: test på riktig telefon, surfplatta och papper, ungar till resten"
nextAction: "Söta vrål för de 20 djuren i batch 5 (ElevenLabs, `tools/try-elevenlabs.py --cute`), sedan uppläsning för batch 4 och 5 (OmniVoice)"
blockers: []
reviewedAt: 2027-01-02
---

# Handoff: Dinodeck

## 2027-01-02: första start och utmaning, UX och layout (session, gren `claude/ux-start-2027-01-02`, klart, utlagt)

- reviewedAt 2027-01-02. Betyg före (UX/design/layout): första start 8,2/8,2/7,4, utmaning 8,4/7,9/7,2. Ny bedömning ej gjord. Vad som ändrats står i CONTEXT.md, raderna Utmaningar, Dagens ägg och Föräldraläge.
- **Verifierat i Chromium:** `npm test` 257/257, bygget, rundor till vinst på 852x393 och 800x1280 för alla tre åldrarna. **Ej provat:** riktig telefon, Safari, faktafrågan (`know`) på 800, 1280 och 1920, nivå 3 till 5 och 8 till 10 på 360.

## 2027-01-02: målade bilder, hel svensk röst, UX-varv 1 (session, gren `claude/fakta-2027-01-01`, pågår)

- reviewedAt 2027-01-02. Allt nedan ligger på main och live. Alla fjorton delar har fått minst 9 (Scen 9,0), men Patrik underkände skuggbilderna och faktabilderna efter det: de betygen gäller inte bilderna.
- **Bilder:** alla 70 djur från sidan, barnet och 19 saker är målade, och 81 av 193 faktabilder (11 kartor stannar som SVG). Källor och prompter: `img-src/{side,fact,ting}` i huvudmappen, ej i git. Nya bilder in: `tools/make-pictures.py`. **Kvar att måla:** 112 faktabilder (Iguanodon-1 görs om, tanden var för stor), mus, mat (`src/meals.ts`) och djuren efter dinosaurierna (`src/after.ts`). Codex-kvoten tog slut, tillbaka 16:27. Gemini provat: annan stil, används inte. Driver och beskrivningar: `%TEMP%/aifabriken-lanes/dinodeck-nio/bilder/mala.mjs`.
- **Röst:** alla svenska texter och repliker är inlästa, alla 70 namn av kortets röst. Att lyssna på: Parasaurolophus, Baryonyx, Tanystropheus, Monolophosaurus, Kunpengopterus, Deinocheirus, Hesperornis.
- **UX:** varv 1 (elva delar, betyg 7,2 till 8,8) är byggt. Nästa: ny granskare med `dinodeck-nio/ux/RUBRIC-UX.md` när bilderna är klara, tills allt är över 8.
- **Verifierat i Chromium:** `npm test` 258/258, 13 läsknappar på alla 70 sidor live. **Ej provat:** riktig telefon, Safari, lyssning med öron.

## 2027-01-02: Spring, Scen och Bada, varv 3 (session, gren `claude/spel3-2027-01-02`, klart)

- reviewedAt 2027-01-02. Betyg före varvet: Scen 8,8, Spring 8,6, Bada 8,8. Slutrutans knappar är låsta 0,7 s och aldrig längre (förut förlängde varje tryck spärren). Guldbit för tajmat hopp, målade skarvar och hinder, mat till djuret under fingret, sann mening efter badet.
- Repliker saknas, lista i `%TEMP%/aifabriken-lanes/dinodeck-nio/voice-games.md`. En mening där någon replik saknas är tyst.
- **Verifierat i Chromium:** `npm test` 199/199, tre turer Spring med tryck på "Igen" två gånger i sekunden. **Ej provat:** riktig telefon, Safari, ljud med öron.

## 2027-01-02: utmaningen, varv 2 (session, gren `claude/utmaning2-2027-01-02`, klart)

- reviewedAt 2027-01-02. Betyg före varvet: 8,6 (3 till 5), 8,5 (6 till 7), 8,7 (8 till 10). Större svarsbilder, barnets egna djur att räkna, ledtrådar att resonera från (`src/clues.ts`), förklaring av flygödla och havsreptil.
- Ledtrådar och förklaringar sägs när 42 repliker per språk är inlästa, lista i `%TEMP%/aifabriken-lanes/dinodeck-nio/voice-quiz.md`. En mening där någon replik saknas är tyst.
- **Verifierat i Chromium:** `npm test` 197/197, alla nivåer spelade till vinst efter sammanslagningen. **Ej provat:** riktig telefon, Safari, hur namn och fortsättning låter ihop.

## 2027-01-02: Bada, Spring och Scen, varv 2 (session, gren `claude/spel2-2027-01-02`, klart)

- reviewedAt 2027-01-02. Ny lera och nytt fynd per bad, något nytt per löptur, munringen följer nosen (`src/faces.ts`), ätaren fram i scenen, fel mat nobbas, namn sägs. Natten och Måla hade redan 9,1 och 9,0. Repliker som saknas: `jump`, `twice`, `rub`, `rinse`, `dry`, `found-all`.
- **Verifierat i Chromium:** `npm test` 192/192, minst fyra omgångar av bad och löpning på fyra storlekar. **Ej provat:** riktig telefon, Safari, scenen med tangentbord, ljudet.

## 2027-01-02: utmaningen ombyggd för varje ålder (session, gren `claude/nio-2027-01-01`, klart)

- reviewedAt 2027-01-02. Frågor bara om barnets egna kort, från lätt till svår, förklaring med bild efter varje svar, missad fråga kommer tillbaka. Underlag: `docs/research/malgrupp-2027-01.md`. Regler i CONTEXT raden Utmaningar.
- **Verifierat i Chromium:** testerna gröna, 36 000 simulerade frågor med exakt ett rätt svar, alla tre nivåerna spelade till vinst efter sammanslagningen. **Ej provat:** riktig telefon, Safari, barn. 42 röstrepliker saknas, så några frågor är tysta för 6 till 7 tills de är inlästa.

## 2027-01-02: spelen lyfta, varv 1 (session, gren `claude/spel-2027-01-02`, klart)

- reviewedAt 2027-01-02. Natt, Spring, Bada, Scen och Måla byggda efter bedömarens fynd, se CONTEXT raderna. Röstrepliker som saknas: `found-all`, `jump`, `rub`, `rinse` (tysta tills filerna finns).
- **Verifierat i Chromium:** `npm test` 193/193, varje spel spelat på fyra storlekar, gamla målningar ser likadana ut. **Ej provat:** riktig telefon, Safari, ljudet. **Risk:** byts en linjeteckning kan sparade ifyllda delar hamna fel.

## 2027-01-02: träffyta och sann storleksbild (session, gren `claude/tryck-2027-01-02`, klart)

- reviewedAt 2027-01-02. Patrik: tryck på benet gav inget ljud, tryck ovanför djuret gjorde det; siluetten var hälften så lång som måttbandet. Trycket läser nu bildens plats och form (`onAnimal` i `src/picture.ts`), och djur, måttband och saker är lika långa (`23e5637`).
- **Verifierat i Chromium:** `npm test` 184/184. Rutnät av klick: 1 920 px 51/51 på kroppen (före 27/51) och 0 av 378 bredvid (före 146), även 1 280 px och djursidan på 393 px. **Ej provat:** riktig telefon, Safari, kortet på 393 px.
- **Mål som gäller (Patrik 2027-01-01):** rundor av bygge och oberoende bedömning tills varje del får 9/10. Mallar och rapporter i `%TEMP%/aifabriken-lanes/dinodeck-nio` och `dinodeck-info`. Nya texter ligger i `claude/texter2-2027-01-02` och väntar på inläsning.

## 2027-01-01: faktasidorna bedöms och förbättras, prov på målarbok (session, pågår)

- Grenar: `claude/fakta-2027-01-01` (worktree `_wt/dinodeck-fakta`): djurens sidor, kortets baksida och fakta. `claude/malarbok-2027-01-01` (worktree `_wt/dinodeck-bok`): `book/`, ett prov som PDF. Mål: bedömare ger minst 8/10 för faktasidorna.

## 2027-01-01: Mina målade djur (session, gren `claude/malade-2027-01-01`, klart)

- reviewedAt 2027-01-01. Patrik: oklart hur en målning sparas och tas bort. Se CONTEXT raden Måla. En borttagen målning ligger kvar som tom lista i `dinodeck-paint`, det är meningen.
- **Verifierat i Chromium:** `npm test` 169/169, målat två djur, hittat dem i Samling, tagit bort ett, tillbaka till Samling, på 360, 393 och 1 280 px. **Ej provat:** riktig telefon, Safari.

## 2027-01-01: Spring kortare med tydlig mun, piltangenter i kortleken (session, gren `claude/spring-2027-01-01`, klart)

- reviewedAt 2027-01-01. Patriks tre synpunkter: Spring för lång, oklart var maten fångas, piltangenterna döda i kortleken. Se CONTEXT raderna Spring och Bläddring. Fångstfönstret är `near` i `runFrame` (`src/runView.ts`).
- **Verifierat i Chromium:** `npm test` 169/169, fyra turer spelade på 360, 393 och 1 280 px (22 till 25 s, 44 s utan tryck), pilarna före och efter klick på kort och knappar. **Ej provat:** riktig telefon, Safari.

## 2027-01-01: mot Google Play, bedömd i varv (session, gren `claude/play-2027-01-01`, klart)

- reviewedAt 2027-01-01. Betyg av oberoende bedömare, ny för varje varv med samma mall (sju kriterier, mallen låg i `%TEMP%/aifabriken-lanes/dinodeck-play/RUBRIC.md`): **7,2** före ändringarna, **8,1** efter. Därefter rättades fyra av dess fynd: djur utanför scenen (`fitAcross`), klippta knappar på 360 px, "kugghjulet" i föräldratexten, samma frågetyp två gånger i rad. Resten står i BACKLOG under "Bedömningen 2027-01-01".
- **Byggt:** se CONTEXT raderna Utmaningar, Söt stil, Ficklampa, Kortens landskap och Ben som rör sig. Dessutom mönster i Måla, knapp för förra kortet, öppet kort på liggande surfplatta, hand som pekar första gången.
- **Research:** `docs/research/{konkurrenter,google-play,malarbok,marknadsforing}-2027-01.md`. Ingen Android-kod är skriven, den väntar på Patriks svar i BACKLOG, Appbutiker.
- **Nya röstklipp:** svenska med `tools/make-voice-sv.py`, engelska med Piper. Det svenska jobbet tar hela grafikkortet och 4 GB minne: kör det inte när Patrik spelar.
- **Verifierat:** `npm test` 168/168, bygget, utmaningen spelad till tre vinster på varje nivå, scenen mätt på 360, 393 och 1 280 px, allt i Chromium. **Ej provat:** riktig telefon, Safari och Firefox, hur de nya rösterna låter (den egna transkriberingskontrollen avbröts).

## 2026-12-30: granskning av Bada (agent, worktree `_wt/dinodeck-1230fr`, gren `forska15-prov/2026-12-30`, klart)

- reviewedAt 2026-12-30. Hela diffen `b201c2b` till `8e86903` läst: inget nytt beroende, ingen extern adress, inget ändrat i CI, `index.html` eller tjänstarbetaren. Två fel rättade, bevis överst i BACKLOG P3.
- **Verifierat:** `npm test` 163/163, `npm run build`, byggarens `flow.mjs` (Chromium och WebKit) och `all.mjs` (alla 70 djur i båda bildstilarna, Chromium), egna `use.mjs` i `%TEMP%/aifabriken-lanes/forska15-prov-dinodeck/` på 393 och 1 280 px i båda: två händer, hamrande på slutskärmen, 70 slumpade drag, högerklick, vridningar och byten av minskad rörelse, omladdning mitt i, sparat läge från före ändringen och trasigt, bakåt, från mus till tangentbord, engelska på 320 och 640×400. Skärmbilder av badets steg och kortets knappar granskade. **Ej provat:** riktig telefon eller surfplatta, riktig Safari, hur det låter.
- **Fälla för skript:** hamra på slutskärmen högst 0,8 s. Körs flera webbläsare samtidigt drar klicken ut över spärren på en sekund, och då startar "Igen" om med rätta.

## 2026-12-30: Bada (agent, worktree `_wt/dinodeck-1230f`, gren `forska15/2026-12-30`, klart)

- reviewedAt 2026-12-30. **Byggt:** se CONTEXT raden Bada. Ren logik i `src/bath.ts` (rutnätet, vad ett drag gnuggar, faserna), vyn i `src/bathView.ts`, rutten och knapparna i `src/main.ts`, gnuggljudet `scrub` i `src/sound.ts`.
- **Så funkar det:** leran räknas fram ur bildens form (`mudCoat`), inga nya bilder. Bara rutor med lera räknas. Leran och skummet målas i fast storlek (640 px) och sträcks över bilden, så en vriden skärm ändrar inget. Bubblor och droppar är vanliga CSS-animationer, så ingen slinga går medan barnet gnuggar.
- **Hur länge det tar:** 3 till 8 sicksackdrag över bilden. Ett simulerat barn som gnuggar på slumpade ställen, även i luften, blir klart på 45 till 71 s. Styrs av `STROKES` i `src/bath.ts` och `reach` i vyn.
- **Knappen "Gnugga"/"Skölj"** syns bara med tangentbord. I WebKit kan den synas efter ett tryck på en länk, tills barnet rör djuret.
- **Fälla:** WebKit ritar en tom bild på en canvas direkt efter `load`. Vänta på `img.decode()` först, annars blir masken tom (målade djur gick inte att gnugga).
- **Fälla:** `lookOf(img)` utan id sparar en gissad mun för bilden. Behövs bara formen, läs `naturalWidth` och `naturalHeight`.
- **Verifierat:** `npm test` 162/162, `npm run build`, skripten i BACKLOG, skärmbilder granskade på 393 och 1 280 px av lerig, halvt skummad, sköljd och ren. Gnuggljudet renderat och mätt, inte spelat: toppnivå ungefär 0,06 mot plaskets 0,1. 60 bilder per sekund medan man gnuggar, öppningen tar 0,27 s med 4x strypt processor. **Ej provat:** riktig telefon eller surfplatta, riktig Safari, ett barn, hur det låter.

## 2026-12-30: granskning av landskapet (agent, worktree `_wt/dinodeck-1230cr`, gren `forska12-prov/2026-12-30`, klart)

- reviewedAt 2026-12-30. Hela diffen `c45830a` till `791da3f` läst: inget nytt beroende, ingen extern adress, inget ändrat i CI, `index.html` eller tjänstarbetaren. Det som låg ute var samma kod som `main`. Ett fel rättat, bevis överst i BACKLOG P3.
- **Ändrat:** med minskad rörelse har stillbilden en egen `Swell` (`still` i `src/landscapeView.ts`). Ett nytt tryck på samma sak förlänger bilden, ett tryck på något annat byter den.
- **Verifierat:** `npm test` 156/156, `npm run build`, byggarens `flow.mjs` och egna `use.mjs` i `%TEMP%\aifabriken-lanes\forska12-prov-dinodeck\` (Chromium och WebKit: 160 slumpade tryck, matningar, periodbyten, vridningar och byten av minskad rörelse på 393 och 1 280 px, omladdning mitt i, sparat läge från före ändringen och trasigt, nedhållen Enter, valt djur med tangentbord), pekhändelser i Chromium (två händer, glidande finger), skärmbilder i alla perioder. **Ej provat:** riktig telefon eller surfplatta, riktig Safari, hur det låter.
- **Kvar som det var:** högerklick på landskapet räknas som ett tryck, som på djuren.

## 2026-12-30: landskapet svarar på tryck (agent, worktree `_wt/dinodeck-1230c`, gren `forska12/2026-12-30`, klart)

- reviewedAt 2026-12-30. **Byggt:** se CONTEXT raden Scen. Ren logik i `src/landscape.ts` (var allt ligger i målningarna, partiklarna), målandet i `src/landscapeView.ts` (två canvas, en bakom och en framför djuren), trycken i `act` och `stir` i `src/sceneView.ts`, mullret och regnet i `src/sound.ts` (`hush` tystar dem när barnet lämnar scenen).
- **Agentens val, Patrik kan ändra:** utbrott och regn 5 s, regnbågen ungefär 5 s efter regnet, stenras i stället för utbrott i trias, inga blixtar, fisken hoppar av sig själv efter 2,5 s och sedan var tolfte sekund tills första trycket. Djuren tittar upp högst en gång per 1,5 s.
- **Ändrat på vägen:** ett tryck på bakgrunden ritar inte längre om alla djur, det släpper bara det valda. Annars avbröts ett djur i den andra handen eller i luften.
- **Minskad rörelse:** en stillbild tonas in och ut på 2 s, inget rör sig.
- **Bred, låg skärm (1 280×800):** kratern i krita och toppen i trias ligger ovanför kanten. Lavan på sluttningen, dropparna och de rasande stenarna syns ändå.
- **Verifierat:** `npm test` 155/155, `npm run build`, skripten i BACKLOG, förra byggarens `live.mjs` ger samma utfall på bygget före och efter, 60 bilder per sekund med 20 djur under utbrott och regn (30 med 4x strypt processor). Ljuden är renderade och mätta, inte spelade: toppnivå 0,13 (muller) och 0,05 (regn) mot plaskets 0,12. Skärmbilder granskade på 393 och 1 280 px i alla perioder. **Ej provat:** riktig telefon eller surfplatta, riktig Safari, hur det låter (mullret är dovt och kan bli svagt i en telefonhögtalare).
- **Fällor för skript:** klick under den första sekunden efter ett vybyte kan gå till övergången i stället för sidan. Klassen `.back` är kortets spegelvända baksida, använd den inte till något annat. Med minskad rörelse går slingan nu i 2 s efter ett tryck på landskapet.

## 2026-12-29: granskning av Spring (agent, worktree `_wt/dinodeck-1229kr`, gren `forska9-prov/2026-12-29`, klart)

- reviewedAt 2026-12-29. Hela diffen `e9ad631` till `26f9946` läst: inget nytt beroende, ingen extern adress, inget ändrat i CI, `index.html` eller tjänstarbetaren. Två fel rättade, bevis överst i BACKLOG P3.
- **Verifierat:** `npm test` 150/150, `npm run build`, byggarens `flow.mjs` och egna `use.mjs` (Chromium och WebKit: hamrande, sparat läge från före ändringen och trasigt, omladdning mitt i, bakåt), `touch.mjs` (pekhändelser i Chromium: långt tryck, två fingrar, svep), alla 62 djur med knappen till första tuggan i båda bildstilarna, tolv skärmstorlekar från 320×480 till 2 560×700, kortets knappar med ägg och NY-märke på sju storlekar. **Ej provat:** riktig telefon eller surfplatta, riktig Safari, hur det låter.
- **Fälla för skript:** vänta minst en sekund på slutskärmen före klick på "Igen" eller "Ställ ut".
- **Kvar som det var:** på 320×480 (engelska) ligger tipset "Tap to jump!" över djurets huvud tills första trycket.

## 2026-12-29: Spring (agent, worktree `_wt/dinodeck-1229k`, gren `forska9/2026-12-29`, klart)

- reviewedAt 2026-12-29. **Byggt:** se CONTEXT raden Spring. Ren logik i `src/run.ts` (banan, hoppet, vad djuret möter), vyn i `src/runView.ts`, rutten och knapparna i `src/main.ts`.
- **Så funkar det:** banan räknas i millisekunder av springande och höjden i andelar av ett hopp, aldrig i pixlar. Därför når alla djur samma mat, och en vriden skärm ändrar bara `runFrame`. Maten delas ut ur en påse (två låga, två höga, en pöl), så att även den som aldrig trycker blir klar.
- **Munnen** läses med scenens `lookOf`. Lerfläckarna är en egen yta som maskas med djurets bild.
- **Rörelsen:** bilderna står still, så gungningen, hoppet, skuggan, dammet och hoptryckningen vid landning gör hela springandet (`draw`).
- **Minskad rörelse:** inget rullar, varje tryck ger nästa matbit.
- **Verifierat:** `npm test` 149/149, `npm run build`, skripten i BACKLOG i Chromium och WebKit, skärmbilder granskade på 393 och 1 280 px i alla tre perioderna. **Ej provat:** riktig telefon eller surfplatta, riktig Safari, hur det låter.
- **Fälla för skript:** WebKit (Playwright) flyttar inte fokus till länkar med Tab, så provet "Enter on Back goes back" i `flow.mjs` faller där och bara där.

## 2026-12-29: Patriks tre svar (agent, worktree `_wt/dinodeck-1229q`, gren `svar/2026-12-29`, klart)

- reviewedAt 2026-12-29. **Byggt:** det äldsta djuret går ut ur en full scen, och stjärnorna i en påbörjad utmaning sparas. Bevis i BACKLOG P3. **Omskriven fråga:** om spelet alls ska till Google Play (BACKLOG, Appbutiker). Reklambilden väntar på den.
- **Nytt i sparat läge:** `nr` på djur i scenen (räknar uppåt, lägst har stått längst; djur från före ändringen saknar det och räknas som äldst, i listans ordning) och `round` (kort, ålder, stjärnor). En äldre version av appen kastar båda.
- **Agentens val, Patrik kan ändra:** åldersvalet visas fortfarande efter en omladdning, så att ett syskon kan välja sin ålder. En omgång i taget sparas. Utan valt kort leder Utmaning till den påbörjade omgångens kort. Ett djur som skickas till scenen igen räknas som nytt.
- **Borttaget:** texten "Scenen är full" och den nedtonade djurlistan.
- **Verifierat:** `npm test` 141/141, `npm run build`, `use.mjs` i Chromium och WebKit, skärmbilder granskade. **Ej provat:** riktig telefon eller surfplatta, riktig Safari.

## 2026-12-29: granskning av Scenen lever (agent, worktree `_wt/dinodeck-1229ir`, gren `forska6-prov/2026-12-29`, klart)

- reviewedAt 2026-12-29. Hela diffen `aa88dbe` till `db033cb` läst: inget nytt beroende, ingen extern adress, inget ändrat i CI, `index.html` eller tjänstarbetaren. Fyra fel rättade, bevis överst i BACKLOG P3.
- **Nytt i sparat läge:** `unfitted` på ett djur i scenen, tills dess bild laddats en gång.
- **Verifierat:** `npm test` 139/139, `npm run build`, i Chromium och WebKit byggarens `live.mjs` och egna `use.mjs` i `%TEMP%\aifabriken-lanes\forska6-prov-dinodeck\`: 130 slumpade tryck, matningar, vridningar och omladdningar, sparade scener från före ändringen och trasiga, bara tangentbord, kortets knappar på 320, 393, 844 och 1 280 px med ägg och NY-märke. **Ej provat:** riktig telefon eller surfplatta, riktig Safari, hur vrålen låter.
- **Fälla för skript:** körs alla prov i `use.mjs` samtidigt i WebKit stängdes sidan i `monkey` (även på bygget före rättningarna). Ensamt gick det igenom fyra av fyra gånger, liksom på bygget från före Scenen lever.
- **Kvar som det var:** den som kommer till scenen med tangentbord och inte trycker på något mer tappar markeringen efter 5 s, som med finger.

## 2026-12-29: scenen lever (agent, worktree `_wt/dinodeck-1229i`, gren `forska6/2026-12-29`, klart)

- reviewedAt 2026-12-29. **Byggt:** se CONTEXT raden Scen. Ren logik i `src/stroll.ts`, vyn i `src/sceneView.ts` (`wander`, `hail`, `tick`), knappen i `buildCard` och `renderDetail` (`sceneLink` i `src/main.ts`).
- **Så funkar det:** ett djur som strövar har en `Pose` men sparas inte, dess sparade plats är hemmet. Upptagna djur är de som äter eller hålls, inte alla med en `Pose`. Tar barnet tag i djuret blir platsen där det syns den nya. Mat, strövande och släppt markering delar en slinga.
- **Agentens val, Patrik kan ändra:** strövar högst 12 % av scenens bredd hemifrån (`ROAM`), högst hälften åt gången, markeringen släpps 5 s efter sista trycket men inte för den som använder tangentbord, alla vilar efter 60 s utan tryck. Djur från ett kort vrålar när de landar, djur från listan under scenen gör det inte. Gästerna är vanliga sparade djur, krympta så att två får plats på en telefon, och kommer en gång per besök (inte när en annan flik sparar). I en tom scen ställs djuret och gästerna på rad längst fram, minst närmast.
- **Minskad rörelse:** inget strövar, hoppar eller vänder sig, gästerna står där direkt och markeringen ligger kvar som förut.
- **Ändrat på vägen:** med ljudet av hoppar djuret ändå till i scenen. Kort och detaljvy beter sig som förut med ljudet av.
- **Verifierat:** `npm test` 139/139, `npm run build`, `live.mjs` i Chromium och WebKit, delar av förra `flow.mjs` (tre kontroller där faller med flit: de räknar med en tom scen och en slinga som stannar direkt). Skärmbilder granskade på 320, 393, 844 och 1 280 px. **Ej provat:** riktig telefon eller surfplatta, riktig Safari, hur vrålen låter.

## 2026-12-29: granskning av Mata (agent, worktree `_wt/dinodeck-1229fr`, gren `forska3-prov/2026-12-29`, klart)

- reviewedAt 2026-12-29. Hela diffen `c38cb5c` till `a9c8d79` läst: inget nytt beroende, ingen extern adress, inget ändrat i CI, `index.html` eller tjänstarbetaren. Ett fel rättat, bevis överst i BACKLOG P3.
- **Verifierat:** `npm test` 136/136, `npm run build`, egna skript i `%TEMP%\aifabriken-lanes\forska3-prov-dinodeck\`: `use.mjs all` (alla 70 djur äter, båda bildstilarna, 393 och 1 280 px, Chromium), `use.mjs` och `mono.mjs` (Chromium och WebKit: omladdning mitt i, sparad scen från före ändringen, vriden skärm i fyra lägen, bara tangentbord, trasig matbild, full lagring), byggarens `flow.mjs` (Chromium). **Ej provat:** riktig telefon, riktig Safari, hur tuggandet låter.
- **Kvar som det var:** på 1 280×800 går bildrutan för Brachiosaurus och Argentinosaurus 14 till 23 px över scenens kant medan de nickar. Köttätare i havet (Mosasaurus) får fisk, men texten säger "äter kött" som på kortet.

## 2026-12-29: mata djuren i scenen (agent, worktree `_wt/dinodeck-1229f`, gren `forska3/2026-12-29`, klart)

- reviewedAt 2026-12-29. **Byggt:** se CONTEXT raden Mata i scenen. Ren logik i `src/feed.ts`, vyn i `src/sceneView.ts` (`give`, `seat`, `serve`, `tick`), tuggljudet i `chime('munch')`.
- **Så funkar det:** under gången har djuret en `Pose` som bara ritas. Det sparade läget är redan målet, så en omladdning mitt i ger aldrig ett djur utanför bilden. Slingan går bara när det finns mat.
- **Munnen** läses ur bilden (första pixlarna från vänster). För tolv djur når en vinge, klo eller ett horn längre: de står i `MOUTHS`, avlästa för ögat. Ett nytt eller omritat djur med sådan pose behöver en rad där.
- **Matbilderna:** Codex, brief i `docs/food/brief.md`. Originalen ligger i `%TEMP%\aifabriken-lanes\forska3-dinodeck\food\`, inte i `img-src/` (agenten fick inte röra huvudkopian).
- **Agentens val, Patrik kan ändra:** fullt vrål efter varje måltid, kött på ben, växelvis från höger och vänster så att nya djur inte hamnar i en hög, nya djur krymps så att huvudet syns.
- **Fälla för skript:** flera sidor som använder musen samtidigt i Firefox (Playwright) stör varandra. Kör dem en i taget. WebKit på Windows saknar Web Audio, så där hämtas inget vrål.
- **Verifierat:** `npm test` 136/136, `npm run build`, `flow.mjs` (Chromium, delar i WebKit och Firefox), målarvyns gamla skript gröna, skärmbilder granskade på 320, 393, 844 och 1 280 px. **Ej provat:** riktig telefon eller surfplatta, riktig Safari, hur tuggandet låter.

## 2026-12-29: granskning av Måla (agent, worktree `_wt/dinodeck-1229ar`, gren `forska-prov/2026-12-29`, klart)

- reviewedAt 2026-12-29. Hela diffen `69e1ad6` till `e6cd468` läst: inget nytt beroende, ingen extern adress, inget ändrat i CI eller tjänstarbetaren. Två fel rättade, bevis överst i BACKLOG P3.
- **Verifierat:** `npm test` 129/129, `npm run build`, egna skript i Chromium och WebKit (`long.mjs`, `again.mjs`, `look.mjs` på fem storlekar från 320 till 1 280 px) och byggarens `edge.mjs`, `flow.mjs`, `tabs.mjs`. **Ej provat:** riktig telefon, riktig Safari, hur vrålet låter.
- **Kvar som det var:** en sparfil från före målningarna tar bort dem när den läses in (den ersätter hela samlingen).
- **Fälla för skript:** speltidsprovet i `edge.mjs` faller om det körs inom tio minuter före midnatt, eftersom speltiden börjar om en ny dag. Ge låtsasklockan en fast tid.

## 2026-12-29: måla på skärmen (agent, worktree `_wt/dinodeck-1229a`, gren `forska/2026-12-29`, klart)

- reviewedAt 2026-12-29. **Byggt:** penselknapp på varje öppet kort och knappen "Måla" i detaljvyn leder till `#/mala/<id>`. "Klar" går till `#/scen/<id>/min`: djuret faller in, vrålar och går att flytta som andra. Står det redan en målad kopia där väljs den i stället. Målade djur ligger först i djurlistan.
- **Kod:** `src/paint.ts` (ren: streck, gräns, tolkning, lagring), `src/paintView.ts` (vyn och bilden till scenen), `mine` på `SceneItem`. Sparfilen har fältet `paint`, nollställning tar bort målningarna.
- **Agentens val, Patrik kan ändra:** färgerna och penslarna (`COLOURS`, `WIDTHS`; lägg nya färger sist, strecken sparar numret), Klar utan målning ställer ut den vanliga bilden, en hink som målar hela djuret.
- **Ändrat på vägen:** vrålets lilla hopp flyttade ett djur i scenen i sidled (`composite: 'add'` i `roar`). På kort lägre än 760 px börjar bilden under knapparna, annars täckte de huvudet på långhalsade djur. Samlingens menynamn för skärmläsare är nu den synliga texten.
- **Fälla:** efter ett snabbt streck slukade Chromium (Playwright, pekhändelser via CDP) nästa tryck, även på en tom sida. `preventDefault` på `touchstart` i målarbilden löser det.
- **Verifierat:** `npm test` 126/126, `npm run build`, skript i `%TEMP%\aifabriken-lanes\forska-dinodeck\`: `flow.mjs` (kort till scen och omladdning, Chromium, Firefox, WebKit), `edge.mjs`, `tabs.mjs`, `shots.mjs` (åtta storlekar, axe 0 fel). Skärmbilder granskade på 393 och 1 280 px. **Ej provat:** riktig telefon eller surfplatta, riktig Safari, hur vrålet låter.

## 2026-12-28: tre fel Patrik sett när barn spelar (agent, `main`)

- **Grävfrågan rullade:** svaren får sin plats från början (`.options.waiting`), bilden krymper i stället för att sidan växer, och `#view` är låst medan stenen ligger kvar. Lyssna och "Försök igen!" delar rad (`.ask`), och under 620 px höjd är allt tätare.
- **Radbrytningar:** `nameHtml` håller ihop namn och skiljetecken, rubrikerna balanseras, prickarna står i rader om fem.
- **Dubbletter:** `freshQuestion` minns de tio senaste frågorna, även mellan omgångar. Samma djur som skugga och under sten räknas som samma fråga, liksom 1 + 3 och 3 + 1. Minnet försvinner när sidan laddas om.
- **Verifierat:** `npm test` 117/117. Chrome i 360×560, 375×547, 390×664 och 390×844 med ljud på: ingen frågetyp rullar (förut upp till 128 px), och ett simulerat finger utanför stenen flyttar inget. Ej provat: riktig telefon, Safari.

## 2026-12-26: kvotbatch, fynd från en Codex-granskning (agent, worktree `_wt/dinodeck-1226c`, gren `kvot/2026-12-26`, klart)

- reviewedAt 2026-12-26. Scope: sparning med två flikar, utmaningens bildväntan, föräldraknappen, full scen, scenens tangentlyssnare. Alla fem fynden återskapade och rättade, lista och bevis överst i BACKLOG P3.
- **Sparning:** allt i `src/main.ts` sparar via `update()` (`updateState` i `src/state.ts`), som först läser in vad en annan flik sparat. Inget lås: två flikar som sparar i exakt samma ögonblick kan i teorin krocka. Scenen sparas hel, den senaste vinner.
- **Agentens val:** djuret som kommer in i en full scen är inte valt, annars tar ett dubbeltryck på krysset bort det också. Ersatt 2026-12-29: det äldsta djuret går ut.
- **Verifierat:** `npm test` 114/114, `npm run build`, `probe.mjs` på gamla och nya bygget. Sparat läge från gamla bygget (vinst, unge, scen) är oförändrat i det nya. Full scen granskad på 320, 393, 852 (liggande) och 1 280 px. Ej provat: riktig telefon, Safari, Firefox.

## 2026-12-23: round 5 review, granskning av dagens ändringar (agent, worktree `_wt/dinodeck-1223m`, gren `kvot5/2026-12-23`, klart)

- reviewedAt 2026-12-23. **Läst:** hela diffen `636dbab` till `5bbde6f` i `src/`, `index.html` och `tools/`, med omgivande kod och anropare. `package-lock.json` bara översiktligt (versioner).
- **Rättat:** sex fel, fem commits, lista och bevis överst i BACKLOG P3. Viktigast: appen var helt tom i Safari före 16.4.
- **Granskat utan fynd:** sparat läge och `later`, vinst som sparas direkt, svepet, tidslinjens layout (högst 62 px per miljon år), förväxlingsgrupperna, tillbaka till rätt plats i samlingen, service workerns sidhämtning. Inget återtaget.
- **Verifierat:** `npm test` 110/110, `npm run build`, `oldsafari.mjs` och `sus.mjs`, omgång 3:s `bugs.mjs` och omgång 4:s `probe.mjs` gröna, skärmbilder på 393 och 1 280 px. Nedhållen Enter, sovskärmen och `aria-pressed` har bara Playwright-skript (DOM-kod). Ej provat: riktig telefon eller iPad.
- **Metod, gammal Safari:** `npm i playwright-core@1.22.2` i en egen mapp och `npx playwright-core install webkit` med egen `PLAYWRIGHT_BROWSERS_PATH` ger WebKit 15.4 (43 MB). Dagens Playwright visar inte sådana fel. Den kan redan `overflow: clip`, så just den raden är bara kontrollerad i den byggda CSS-filen.

## 2026-12-23: kvotbatch omgång 4, appen som användare (agent, worktree `_wt/dinodeck-1223i`, gren `kvot4/2026-12-23`, klart)

- reviewedAt 2026-12-23. **Rättat:** sju saker, fem commits, lista och bevis överst i BACKLOG P3. Viktigast: med mus nådde man bara cirka 10 av 70 djur i scenen, och två fingrar på kortet kastade iväg det.
- **Nytt i sparat läge:** `later`, id:n som den här versionen inte känner. Visas aldrig, nollställs med samlingen.
- **Nya tester:** `src/deck.test.ts` (svepet hade inget test: tryck, 35 %, snabbt kast, två fingrar, nedhållen tangent), `src/dragScroll.test.ts`, `keepInView`, `later`. Sju avsiktliga fel i koden gav alla rött.
- **Verifierat:** `npm test` 106/106, `npm run build`, `%TEMP%\aifabriken-lanes\kvot4-dinodeck\` (`probe.mjs`, `shots.mjs` på 640×400 som är 200 % zoom på 1 280 px och 320 px, `axe.mjs` 0 fel på scen, samling och kortlek), förra omgångens `bugs.mjs` och `more.mjs` gröna. Tillbaka till rätt plats i samlingen och tangentbordsval i scenen har bara Playwright-skript (DOM-kod). Ej provat: riktig telefon, Safari, Firefox.
- **Inte gjort:** granskning av diffen av en annan agent (sessionen saknar verktyget).
- Full scen och omladdning mitt i en utmaning: besvarade och byggda 2026-12-29.

## 2026-12-23: kvotbatch omgång 3, hela koden läst (agent, worktree `_wt/dinodeck-1223e`, gren `kvot3/2026-12-23`, klart)

- reviewedAt 2026-12-23. **Läst i sin helhet:** `src/` med tester, `tools/`, `vite.config.ts`, `index.html`, `integritet.html`, manifestet, deploy-workflowen. **Inte läst rad för rad:** katalogtexterna i `src/dinos.ts` och `src/dinos-won.ts` (data; siffrorna jämförda mellan sv och en med skript, inga skillnader) och `docs/research/`.
- **Rättat:** nio fel, en commit per fel, lista och bevis överst i BACKLOG P3. Viktigast: speltiden somnade om varje ny dag, och ett dubbelklick på Nollställ tömde samlingen.
- **Nytt test:** `src/sw.test.ts` kör den riktiga `src/sw.js` med låtsasnät och låtsascache. Övriga rättningar i vyerna är DOM-kod och har bara Playwright-skript.
- **Verifierat:** `npm test` 97/97, `npm run build`, `%TEMP%\aifabriken-lanes\kvot3-dinodeck\`: `bugs.mjs` (tio kontroller, röda före, gröna efter; nio av dem även mot buildapp.se efter deploy), `more.mjs` (fientlig sparfil, tre nivåer till vinst med mus och tangentbord, 393 och 1 280 px), `off.mjs` (servern avstängd). Ej provat: riktig telefon, Safari, Firefox.
- **Inte gjort:** granskning av diffen av en ny underagent (verktyget fanns inte i sessionen); diffen är granskad av samma agent.
- **Fälla för skript:** Playwrights `ctx.route` är inget bevis för offline, stäng av servern i stället.

## 2026-12-23: kvotbatch omgång 2 (agent, worktree `_wt/dinodeck-1223b`, gren `kvot2/2026-12-23`, klart)

- **De fem godkända förslagen** var redan byggda (2026-12-03, id och commit i BACKLOG). Tiden gick till det som batch 5 gav: tidslinjens längd, avhuggna namn, likadana silhuetter, "50 kort" i beskrivningen, svar i ord på telefon. Detaljer och mätvärden överst i BACKLOG P3.
- **Agentens val:** med fyra rader får ett kort på tidslinjen stå upp till 90 px (cirka 1,7 miljoner år) från sitt datum, i stället för en dubbelt så lång remsa. Vilka djur som räknas som förväxlingsbara är bedömt för ögat på ett ark med alla 70 silhuetter.
- **Audits:** npm audit pass (0), internet.nl mätt (73 %, allt i Cloudflare-zonen), mutation på fyra filer. **Search Console** ej mätt: verktyget svarade inte på 30 minuter, raden från 2026-10-27 står kvar. **Git history** orörd: kräver omskriven historik.
- **Beroenden:** vite 8.4.5, @types/node 26.6.12, TypeScript 7.1.2 (bara låsfilen).
- **Verifierat:** `npm test` 94/94, `npm run build`, Playwright i Chromium. Ej provat: riktig telefon, Safari, Firefox.
- **Fälla för skript:** `won` med alla id:n räknar även startkorten ("70 / 62"); använd `unlockAll` i stället.

## 2026-12-22: batch 5 klar, 70 djur

- Alla 20 målningar, söta bilder och linjeteckningar låg klara i `img-src/` sedan 2026-10-29, bara konverteringen saknades. Körd nu, varje bild granskad på översiktsark. Kort, söta bilder och målarbilder finns för alla 70 djur.
- **Fälla:** `img-src/ids6.txt` har Windows radslut (CRLF), så sista djuret på varje rad "saknas" om listan läses rakt av i bash. `convert-art.py` underkänner Tanystropheus (täckning 14 %, gränsen är 15), men bilden är rätt: det är halsen.
- **Kvar:** söta vrål för de 20 nya (`CUTE_ROAR_LATER` spelar filmvrålet så länge) och uppläsning för batch 4 och 5 (OmniVoice).

## 2026-10-29: söta ungar live, batch 5 pausad på grenen `batch-5`

- **Live (`5bf44f2`):** de 12 kläckta ungarna i söt stil (`babySrc` i `src/cute.ts`, källor `img-src/cute/baby/`, brief `img-src/cute/BRIEF-baby.md`).
- **Grenen `batch-5`, ej mergad:** 20 nya djur (research `docs/research/batch-5a.md`, `batch-5b.md`), data, vrål, läten, namn, alla 20 målningar, 8 av 20 söta bilder. Tidslinjens skaltak 120 (`MAX_PX_PER_MYA`). Söta vrål väntar på ElevenLabs 2026-11-06: `CUTE_ROAR_LATER` spelar filmvrålet så länge.
- **Pausad av Patrik:** en annan agent har förtur på Codex. Starta inte förrän han säger till. Då: `bash img-src/run-art6b.sh` (gör bara saknade söta bilder och alla 20 målarbilder), sedan `tools/convert-art.py` och `tools/make-outlines.py`, tester, merge och push.

## 2026-12-09: nattpass 13, tomma lägen och fellägen (agent, worktree `_wt/dinodeck-1209g`, gren `natt13/2026-12-09`, klart)

- **Backloggen** har inga `[ready-for-agent]`-punkter. Appen kördes med Playwright (Chromium, 390 px) mot `vite preview` i lägen en riktig besökare hamnar i: första besöket med tomt `localStorage` och med `localStorage` som kastar (privat läge) på alla vyer plus en utmaning, Samlingens sökning utan träffar och med extrem text (2 000 tecken, regextecken, emoji, bara mellanslag), Slow 3G första besök, bilder som aldrig svarar, nätet borta efter laddning (utmaning på tre nivåer, kortlek, tidslinje). Inga sidfel; "Inga djur passar" visas när sökningen inte träffar.
- **Rättat** (BACKLOG P3): utmaningen väntade på alla bilder innan första frågan, 19 s på Slow 3G och för alltid om en bild inte svarar (`1054973`); ett öppet kort utan bild visade ett hänglås (`214da36`).
- **Inte ändrat:** en sökning med bara tecken som inte är bokstäver eller siffror (`.*(`, emoji) visar alla 50 djur, eftersom `filterDinos` jämför bara bokstäver och siffror. Dagens ägg-knappen är en tom cirkel när äggbilden inte laddats (samma läge, nätet borta före första bilden).
- **Verifierat:** `npm test` 85/85, `npm run build`; i `%TEMP%\aifabriken-lanes\natt13-dinodeck\`: `slow.mjs` och `ph.mjs` röda före och gröna efter, `kinds.mjs` (silhuett och gräv kommer fortfarande på vanligt nät), `probe.mjs` och `net.mjs` utan sidfel.
- **Rättat i dokumenten:** sökvägar i nattpass 5, 7 och 10 där bakåtsnedstrecken blivit radbrytning, tabb och sidmatning (`natt10-dinodeck`, `natt5-dinodeck\fit.mjs`, `natt7-dinodeck\win.mjs`).
- **Fälla för skript:** ett bakåtsnedstreck i text som skrivs via heredoc i Bash-verktyget kan försvinna; skriv filen med Write-verktyget och bygg sökvägen med `String.fromCharCode(92)`.

## 2026-12-09: nattpass 10 (agent, worktree `_wt/dinodeck-1209d`, gren `natt10/2026-12-09`, klart)

- **Backloggen** har fortfarande inga punkter en agent kan göra ensam. Appen kördes med Playwright mot `vite preview` där tidigare pass inte gått: 200 % text (Chromium) och Firefox på det som byggts efter 2026-11-25 (Samlingens filter, föräldralägets nya rader, sovskärmen, alla frågetyper på tre nivåer) på 360, 390 och 1 440 px, sv och en; bara tangentbord i Chromium och Firefox på sju vyer; Slow 3G första besök (gränssnittet efter cirka 4,2 s, första bilden 7 till 14 s, inga fel).
- **Rättat** (BACKLOG P3, `498fe34`): föräldraläget trycktes ihop och speltidsknapparna låg utanför sin rad, en följd av `dceb631`.
- **Inte ändrat:** i Firefox hamnar ett fokuserat kort i Samling delvis under menyn på 360 px (ovankanten och fokusringen syns, Firefox rullar inte fram ett delvis synligt element); WCAG 2.4.11 kräver bara att det inte döljs helt.
- **Verifierat:** `npm test` 85/85, `npm run build`, `timer.mjs` i `%TEMP%\aifabriken-lanes\natt10-dinodeck\` rött före och grönt efter, `big.mjs`, `kb.mjs`, `natt5-dinodeck\fit.mjs` och `natt7-dinodeck\win.mjs` gröna.
- **Fälla för skript:** en annan sessions server kan lyssna på samma port på `127.0.0.1` medan `vite preview` lyssnar på `[::1]`; Firefox valde den andra servern. Använd `http://[::1]:<port>/`.

## 2026-12-09: nattpass 7 (agent, worktree `_wt/dinodeck-1209a`, gren `natt7/2026-12-09`, klart)

- **Backloggen** har fortfarande inga punkter en agent kan göra ensam. Appen kördes med Playwright mot `vite preview` i Chromium och WebKit: alla vyer på 360, 390, 667×375, 844×390, 820×1180 och 1 440 px (sv och en), vinstskärmen till slut på fem storlekar (ryms överallt), och funktionerna sedan WebKit-passet 2026-11-25: Samlingens sök och filter, spara och läsa in samlingen, gräv. Två fel rättade (BACKLOG P3): en dålig sparfil efter en bra lät knappen ersätta samlingen med den första filen (`c052d8b`), dold länk fick tangentbordsfokus på liggande telefon (`048d0ee`).
- **Inte ändrat:** länkarna Integritet och Licenser i föräldraläget är 22 px höga, men står i en textrad med mellanrum (WCAG 2.5.8 undantag).
- **Verifierat:** `npm test` 85/85, `npm run build`, `load2.mjs` och `focus.mjs` i `%TEMP%\aifabriken-lanes\natt7-dinodeck\` röda före och gröna efter; `win.mjs`, `explore.mjs`, `flows.mjs` gröna.
- **Fälla för skript:** utmaningens knappar animeras (skakning, puls), så Playwrights `click` väntar på "stable" tills tiden går ut; klicka med `force: true`.

## 2026-12-08: nattpass 2 (agent, worktree `_wt/dinodeck-1208q`, gren `natt5/2026-12-08`, klart)

- **Backloggen** har fortfarande inga punkter en agent kan göra ensam, så appen kördes med Playwright mot `vite preview` på små telefoner (360×640, 375×667), 390×844, liggande och 1 440 px. Två fel rättade (BACKLOG P3): silhuettfrågans svar under menyn på liten telefon (`dceb631`), engelska periodnamn kapade i scenen (`0f08db4`).
- **Verifierat:** `npm test` 85/85, `npm run build`, `fit.mjs` och `seg.mjs` i `%TEMP%\aifabriken-lanes\natt5-dinodeck\` röda före och gröna efter. Inte mätt: vinstskärmen på liten telefon.
- **Fälla för skript:** sätt `localStorage` och ladda om sidan innan hashbyten; ett hashbyte läser inte om det sparade läget.

## 2026-12-08: nattpass (agent, worktree `_wt/dinodeck-1208m`, gren `natt2/2026-12-08`, klart)

- **Backloggen** saknar punkter en agent kan göra ensam (alla öppna kräver Patrik, riktig enhet, lyssning, nya bilder eller källsatt research), så appen kördes med Playwright mot `vite preview` och två fel rättades (BACKLOG P3): söt stil saknades i räkning, plus, tidslinje och sovskärm (`0105ad8`), och sökningen i Samling hittade inte "T. rex" (`ec6c110`).
- **Inte ändrat, Patriks val:** grävfrågan i söt stil visar målningens linjeteckning under stenen men leksaksfigurer som svar. Antingen får de söta bilderna egna linjeteckningar (Codex, `img-src/BRIEF-line.md`, granskas för ögat), eller så ligger den söta bilden i färg under stenen, eller så får det vara (linjeteckningen visar den riktiga formen, som målarbilderna).
- **Verifierat:** `npm test` 85/85, `npm run build`, `cute.mjs` och `search.mjs` i `%TEMP%\aifabriken-lanes\natt2-dinodeck\` rött live och grönt lokalt.

## 2026-12-06: plus med figurer för 3 till 5 år (Claude, worktree `C:\dev\dinodeck-add`, gren `feat/addition`, klart)

- **Byggt:** frågetypen `add` i `src/challenge.ts`: två grupper T. rex med ett plustecken emellan (`.count.add` i `src/style.css`), summan 2 till 5, samma uppläsning som räkning (`say: 'count'`). Tar hälften av räknefrågorna på 3 till 5 år. Önskemål från familjen: addition på nästa nivå var för svårt.
- **Verifierat:** `npm test` 84/84, `npm run build`, Playwright mot `vite` i 375×667 och 844×390 (grupper och plustecken syns, svaren stämmer). **Ej provat på telefon.**

## 2026-12-03: de fem godkända förslagen (agent, worktree `_wt/dinodeck-1203c`, gren `ja/2026-12-03`, klart)

- **Byggt**, en commit per förslag, detaljer och bevis i BACKLOG under "Godkända förslag 2026-12-02": `tools/check-facts.py` (`bee1762`), beständig lagring och sparfil (`1f036f9`), speltid (`bab9862`), Samling med sök och filter (`92b535e`), frågetypen gräv (`3f8438a`). CONTEXT uppdaterad: Sparande, Samling, Utmaningar (fyra typer), Föräldraläge.
- **Nytt i sparat läge:** `timer` (0, 10, 20, 30) och `sleptOn` (lokalt datum). Nollställning behåller båda. Integritetssidan nämner vald speltid.
- **Agentens val:** gräv delar nivå 3 till 5 lika med silhuett och räkning; stenen räknas på ett rutnät 8×6 i stället för pixlar (ett mycket snabbt drag räknar bara ändpunkterna, markerat `ponytail:`); filterknapparna tar ett val per sort; speltidens räknare ligger i minnet.
- **Patrik:** läs de 11 flaggorna från `check-facts.py` (BACKLOG); prova på telefon: gräv med finger, sparfilen i Safari, speltiden.
- **Verifierat:** `npm test` 84/84, `npm run build`, fyra Playwright-skript mot `vite preview` i `%TEMP%\aifabriken-lanes\ja-dinodeck\` (`save.mjs`, `timer.mjs`, `collection.mjs`, `dig.mjs`), `uv run tools/check-facts.py --selftest` och en full körning mot PBDB.
- **Fälla:** en knapp som göms tappar fokus direkt, så flytta fokus innan `hidden` sätts (`stone` i `src/challengeView.ts`). `.options` har `display: grid`, så `hidden` kräver en egen CSS-regel.

## 2026-12-02: funktionspass (agent, worktree `_wt/dinodeck-1202a`, gren `feat/2026-12-02`, klart)

- **Ingen produktkod ändrad.** De tolv förslagen för Dinodeck i `elwyn-dash/docs/proposals.json` saknar alla svar (`verdict` tomt), och inget av dem finns i koden (sökt i `src/`: ingen `storage.persist`, ingen frågetyp `listen` eller `dig`, inget Trumf, ingen speltimer, inga stavelser). Inget byggt utan ja.
- **Backloggen:** varje öppen punkt kräver Patrik, riktig enhet, lyssning, nya Codex-bilder eller källsatt research (P2 alla sex, P3 cacheregeln, Appbutiker, ungar till 24 djur, ungarnas målarbilder). Mindre bilder för scenens fält är avskrivet två gånger 2026-11-25 (BACKLOG P3) och rördes inte.
- **Verifierat:** `npm test` 76/76 och `npm run build` gröna på `31b824d`.

## 2026-11-25: inställningar och språk (agent, worktree `_wt/dinodeck-1125t`, gren `prefs/2026-11-25`, klart)

- **Kört** (playwright-core ur aifabriken, `%TEMP%\aifabriken-lanes\prefs-dinodeck\prefs.mjs`, tio vyer: kortlek, baksida, favoriter, utmaning, fråga, scen, tidslinje, detaljvy, föräldraläget, integritetssidan): mörkt läge, minskad rörelse, 200 % text på 1 280 och 390 px, 200 % zoom och `forced-colors`. Appen har inget mörkt läge (färgerna lika med och utan mörkt läge); minskad rörelse stoppar animationerna, ingen mjuk scroll.
- **Rättat** (se BACKLOG P3): långa namn utanför rutan med stor text, menyetiketter på bred skärm, tidslinjens rutor, kanter och valt läge i kontrastläge, Maiasauras namnbetydelse lika på kortet och i ungens text.
- **Språk:** all svensk text i `src/text.ts`, katalogen (alla 50 djur och 12 ungar), vyerna, `index.html`, `integritet.html` och manifestet genomläst. Inga andra klara fel: decimalkomma, tusentalsmellanrum och datum stämmer, inga tankstreck (testerna fäller dem redan).
- **Agentens val:** tidslinjens texter har ett tak (15 till 18 px) i stället för att remsan görs om; på 390 px bryts menyetiketterna mitt i ordet med 200 % text, eftersom fem flikar inte rymmer dem hela.
- **Verifierat:** `npm test` 76/76, `npm run build`, skriptet grönt lokalt mot `vite preview`.

## 2026-11-25: webbläsarpass WebKit och Firefox (agent, worktree `_wt/dinodeck-1125x`, gren `xb/2026-11-25`, klart)

- **Kört** (playwright-core 1.64.1 ur aifabriken: WebKit 27.2, Firefox 157.0, Chromium 156; skript i `%TEMP%\aifabriken-lanes\xb-dinodeck\`, `xb.mjs`): WebKit (Playwright) med iPhone 13-profilen, Chromium med Pixel 7, Firefox, WebKit och Chromium i 1 440×900. Flöden: första laddning, vändning och dold sida `inert`, svep till favorit, utmaning till vinst, scen (lägg till, dra, större), tidslinje till kort, detaljvy, föräldraspärren (fel och rätt svar, källan öppnas), föräldraläget med 3 s tryck och språkbyte, sparat läge efter omladdning, dagens ägg, snabba flikbyten med vyövergångar, offline via service workern (639 filer, servern avstängd: kortlek, tidslinje, scen, integritetssidan). Intl (`12 500,5`, datum, byggtid) lika i alla tre. Appen har inga datum-, tid- eller decimalfält, ingen urklipps- eller delningsknapp, ingen IndexedDB.
- **Rättat:** WebKit (Playwright) saknar `AudioContext`, och ett tryck på en åldersknapp kastade då ett fel så att ingen fråga kom. `audioCtx()` i `src/sound.ts`: utan Web Audio blir det tyst. `src/sound.test.ts` rött före, grönt efter. En riktig iPhone har `AudioContext`; ändringen gör bara appen tålig där det saknas.
- **Fälla, inte ett fel i appen:** WebKit (Playwright) på Windows följer inte `backface-visibility: hidden`, så kortets baksida syns spegelvänd genom framsidan. Samma fel med ett minimalt exempel utan appens CSS (`bf.mjs`); Chromium och Firefox visar framsidan. Skärmbilder av kortleken i den byggen säger alltså inget om Safari.
- **Inte testat:** riktig iPhone eller iOS, riktiga pekhändelser (svep och långt tryck kördes som mus i en touch-profil), utskrift i WebKit och Firefox, ljud i WebKit.

## 2026-11-25: funktionspass P3 (agent, worktree `_wt/dinodeck-1125p`, gren `p3/2026-11-25`, klart)

- **Byggt:** "Vunna senaste veckan" i föräldralägets sammanfattning (BACKLOG Design, `76e3a39`). Nytt fält `wonOn` i det sparade läget; gamla vinster saknar datum.
- **Inte byggt:** målarbilder av ungarna (kräver Codex-teckningar och ett val om knappens plats), övriga P3 kräver Patrik eller är avskrivna i BACKLOG.
- **Verifierat:** `npm test` 75/75, `npm run build`, `%TEMP%\aifabriken-lanes\p3-dinodeck\week.mjs` mot `vite preview` (8 av 8).

## 2026-11-25: scenarier i flera steg (agent, worktree `_wt/dinodeck-1125c`, gren `scen/2026-11-25`, klart)

- **Körda** (Playwright mot `vite preview`, skript i `%TEMP%\aifabriken-lanes\scen-dinodeck\`): en vecka i ett svep (`s1-week.mjs`: favoriter, vinst, NY-märke, scen med storlek, vändning, ta bort och lägg tillbaka, rensa favoriter, föräldraläget med språkbyte och nollställning, samma kort vunnet igen), två kopior samtidigt (`s2-two-tabs.mjs`, `s3-egg-two-copies.mjs`), stor och gammal sparad data (`s4-volume.mjs`: 50 vunna och favoriter med dubbletter och okända id, 60 scendjur, ett sparat läge utan de senare fälten; 390 och 1 440 px), gårdagens installerade bygge som står öppet medan dagens installeras och nätet sedan försvinner (`s6-upgrade.mjs`), bredd- och vridbyte mitt i utmaning, scen, detaljvy, vänt kort och tidslinje (`s7-width.mjs`, 390×844, 844×390, 1 440×900, 360×640). Inloggning och import/export finns inte i appen.
- **Rättat** (se BACKLOG P3): en sparning i den andra kopian tömde en pågående utmaning, nollställning där lämnade kortleken full av silhuetter, dagens ägg gav två ungar om det var öppet i båda kopiorna.
- **Inte ändrat:** mindre bilder för scenens fält (BACKLOG P3, samma filer som kortleken). Lagring som tar slut mitt i en session ger inga sidfel, men det sparas inte; som tänkt.
- **Verifierat:** `npm test` 73/73, `npm run build`, alla sex skript gröna. Inga nya enhetstester: rättningarna är DOM-kod i `src/main.ts` som `node --test` inte kör.

## 2026-11-25: fart, tillgänglighet och metadata (agent, worktree `_wt/dinodeck-1125s`, gren `speed/2026-11-25`, klart)

- **Mätt live** före och efter deploy med Playwright (Slow 4G, 4x CPU, 390 px; och 1 440 px utan strypning), kall cache, service worker avstängd, sju vyer. Före och efter per vy och rättningarna: BACKLOG P3, raderna Speed och WCAG i CONTEXT. Skripten: `%TEMP%\aifabriken-lanes\speed-dinodeck\` (`measure.mjs` med axe ur aifabriken, `flow.mjs`, `tl.mjs`).
- **Rättat:** tidslinjens bilder laddas när de rullas fram, scenens periodknappar har egna små bilder (`public/img/bg-*-thumb.webp`, gjorda en gång med Pillow ur bakgrunderna: görs bakgrunderna om, gör om dem i 120×80), tre axe-fel, canonical och djurantalet i beskrivningen.
- **Inte ändrat:** bilder utan `width`/`height` (CLS högst 0,033 ändå, rutorna har fast storlek i CSS), `fetchpriority` på scenens bakgrund (provat, ingen mätbar skillnad: fältets djurbilder delar samma bandbredd), cachetiden för `assets/` (Cloudflare-regel, Patriks beslut).
- **Fälla:** porten 6743 var upptagen av en annan session; kontrollera med `netstat` före `--strictPort`.

## 2026-11-24: andra felsökningen som användare (agent, worktree `_wt/dinodeck-1124k`, gren `hunt2/2026-11-24`, klart)

- **Gått igenom** (Playwright mot `vite preview`, 390 och 1440 px, sv och en): alla 50 detaljsidor, okända adresser (`#/xyz`, och `#/dino/`, `#/utmaning/`, `#/scen/` med okänt id), föräldraläget och dess länkar, alla kort vunna, trasigt sparat läge, bilder och ljud som inte laddas, service worker-uppdatering mellan två byggen och offline efter installation. Alla 50 källänkar ger 200 med djurets namn i titeln (NHM:s "undefined"-fälla kontrollerad), buildapp.se-sidorna 200. Inga sidfel, inga trasiga bilder, inget vågrätt spill, ingen decimalpunkt i svensk text, siffrorna i katalogen lika på sv och en.
- **Rättat** (se BACKLOG P3): "Tillbaka" efter omladdning, föräldraadressen och okänt kort (de två första parkerade av första felsökningen), integritetssidan och licenserna offline, integritetssidans text om nollställning.
- **Verifierat:** `npm test` 73/73, `npm run build`, skripten i `%TEMP%\aifabriken-lanes\hunt2-dinodeck\` (`walk.mjs`, `flows.mjs`, `back.mjs`, `offline.mjs`, `update.mjs`). Inga nya enhetstester: DOM- och service worker-kod som `node --test` inte kör.
- **Fälla:** Playwrights `waitForFunction` med en `async`-funktion väntar inte, löftet räknas som sant direkt. Polla med `evaluate` i en slinga.

## 2026-11-24: felsökning som användare (agent, worktree `_wt/dinodeck-1124h`, gren `hunt/2026-11-24`, klart)

- Alla flöden körda med Playwright mot `vite preview` på 390 och 1440 px, svenska och engelska: kortlek, utmaning till vinst, scen, tidslinje, favoriter, föräldraläge, dagens ägg, källfrågan (tom, 0, -1, decimalkomma), bakåt och omladdning, bara tangentbord, offline via service workern. Inga sidfel, inget vågrätt spill, offline fungerar på alla fem flikar.
- **Rättat** (se BACKLOG P3): kortets dolda sida nåbar med Tab, scenens djur gick inte att flytta med tangentbord, dialoger låg kvar modala efter bakåt. Varje fel sett rött live och grönt lokalt med samma skript. Inga enhetstester: rättningarna är DOM-kod som `node --test` inte kör.
- **Fynd, inte rättat:** omladdning på `#/foralder` visar kortleken med föräldraadressen kvar (föräldraläget kräver avsiktligt 3 s tryck); omladdning på ett kort öppnat från tidslinjen gör att "Tillbaka" leder till favoriterna (`backTo` i `src/main.ts` sparas inte). Båda ofarliga.

## 2026-11-24: funktionspass (agent, worktree `dinodeck-1124f`, gren `feat/2026-11-24`, klart)

- **Scenen döljer djur som blivit låsta igen** (`2b824e7`): ett djur som ställts ut medan "Alla kort öppna" var på stod kvar i färg, och i scenens målarbild, när brytaren slogs av. Nu döljs det men ligger kvar i det sparade (`shownItems` i `src/sceneView.ts`). Valt av agenten: dölja, inte ta bort, så att brytaren går att slå på igen utan förlust. Dolda djur räknas fortfarande mot taket på 20.
- **Dagens ägg efter midnatt** (`9c9a606`): en app som återupptas utan omladdning visade inget nytt ägg förrän ett flikbyte. `visibilitychange` ritar om kortleken när äggets läge ändrats.
- **Verifierat:** `npm test` 73/73, `npm run build`, Playwright-skript mot `vite preview` (scen och utskrift med brytaren av och på, ägg med låtsasklocka över midnatt och kläckning). Inte testat: riktig telefon.
- **Backloggen rättad:** de tre scenbakgrunderna finns sedan 2026-10-03, alternativ bildstil är söt stil (2026-10-28).

## 2026-11-24: djupsvep (agent, worktree `dinodeck-deep-1124`, gren `deep/2026-11-24`, klart)

- **Backlog:** npm audit-raden stängd (`npm audit`: 0 sårbarheter med samma picomatch 4.0.7). Pteranodons 25 kg håller mot kortets källa (Wikipedia citerar Witton och Habib 2010: övre gräns 20 till 35 kg), inte ändrad. Innehållsraden (dubbletter, kannibalraden) lämnad: omskrivna rader måste läsas in på nytt av OmniVoice och avlyssnas, och kannibalraden är Patriks val.
- **Mutation** (Stryker 10, command-löparen med filens egen test, concurrency 2): `text.ts` 24,71 till 100 % (tester i `text.test.ts`, två oanvända UI-nycklar borttagna), `babies.ts` och `scale.ts` 100 % redan, `sceneView.ts` 4,10 till 6,31 %: `startSize` exporteras och testas, all ren logik dödad. De 297 överlevarna är `renderScene`, DOM-kod som `node --test` inte kör utan ett DOM-bibliotek; inget tillagt för det.
- **UX-granskning:** 7 av 7 skriptkontroller på alla fem flikar, skärmbilder telefon och dator. Inget fynd att rätta. Fälla: Git Bash gör om `"#/utmaning"` till en Windows-sökväg, kör `ux-checks.mjs` med `MSYS_NO_PATHCONV=1`; portarna 5287 och 5391 var upptagna av andra sessioners servrar, kontrollera att det är den egna bygget som svarar (asset-hash).

## 2026-11-24: djupsvep, andra varvet (agent, samma worktree och gren, klart)

- **Fel rättat:** två flikbyten snabbare än vyövergången kastade ett ofångat `Transition was skipped` (sett live i Chromium, 9 fel på 5 snabba byten; `ready` avvisas när en ny övergång tar över). `ready.catch` i `hashchange` i `src/main.ts`; lokalt bygge 0 fel på tre körningar med samma skript.
- **Mutation:** `cute.ts` 33,33 till 100 % (en mutant med tom sökväg klarade `existsSync('public/')`, nu testas exakta sökvägar), `state.ts` 94,48 till 94,80 % (återställningstestet kontrollerar att söt stil faktiskt lästes in). De 9 överlevarna i `state.ts` är ekvivalenta typvakter.
- Resten av backloggen kräver Patrik, riktig enhet, lyssning, nya bilder eller källsatt research (ungar till 24 djur).

## 2026-11-24: backlogsvep (agent, worktree `dinodeck-sweep-1124`, gren `sweep/2026-11-24`, klart)

- **Dagens ägg** sitter uppe till höger i kortleken (täckte ljudknappen uppe till vänster); NY-märket på översta kortet flyttar ned under ägget. Mätt i Chromium på fyra storlekar med ett Playwright-skript: krock med ljudknappen före på alla fyra, ingen krock efter. Placeringen är agentens val.
- **Silhuettfrågan:** de fyra små tvåbenta (Coelophysis, Herrerasaurus, Eoraptor, Compsognathus) blir fel svar till varandra bara när inget annat djur finns (`LOOKALIKES` i `src/challenge.ts`). Nytt test sett rött före rättningen.
- **Pteranodons källa:** AMNH och Museums Victoria ger CAPTCHA även i Chromium. UCMP Berkeley prövad, inte bytt (saknar vingfingret, vikten avviker), se BACKLOG P2.
- Kvar i P2 kräver Patrik, riktig enhet, lyssning eller nya bilder.
- Batch 5 ligger på grenen `batch-5` i huvudkopian, orörd av svepet.

## 2026-11-18: backlogsvep (agent)

- Manifestet har `screenshots` (tre för telefon, två breda, WebP i `public/screenshots/`, 195 kB, följer med i service workerns cache). `src/manifest.test.ts` fäller om en bild saknas eller har annan storlek än manifestet säger; sett rött med fel storlek. Chromium tolkar manifestet utan fel. Featuregrafiken väntar på Patrik (BACKLOG `[needs-info]`).
- Pteranodons museikälla: ingen som går att kontrollera hittad, sökningen står i BACKLOG P2.
- Fynd, inte rättat: dagens ägg täcker kortets ljudknapp (BACKLOG P2).

## 2026-11-17: uppdateringsrunda

- vite 8.3.8 och @types/node 26.6.6 inom intervallen. `npm test` 64/64 och `npm run build` gröna. Kvar 4 high i dev-kedjan (picomatch, ingen fix finns), se BACKLOG P3. Pushad till main, som deployar.

## 2026-10-30: flera målarbilder på en gång

- **Live:** föräldraläget har "Skriv ut målarbilder": en utfällbar lista med djuren barnet har öppna (som på kortet, låsta visas inte), favoriterna förvalda, knapparna Alla och Inga, en utskriftsdialog för hela valet.
- **Så funkar det:** `printSheet(...sheets)` lägger varje ark i en egen `.print-sheet`. `tall` sitter nu per ark, så varje djur väljer riktning själv. Valet sparas inte: omritning av vyn (en brytare) nollställer till favoriterna.
- **Testfälla:** `page.pdf` utlöser `afterprint`, som tar bort `colouring`. Andra PDF:en i rad skriver därför ut appen: bygg arket på nytt före varje PDF.
- **Verifierat:** `npm test`; riktigt flöde i Chromium (håll knappen, välj, skriv ut, inga konsolfel); PDF med blandade djur: 4 sidor, rätt riktning per sida, också med `size` borttagen ur `@page`.
- **Inte verifierat:** riktig telefon, skrivare och papper, och utskrift av alla 50 på en gång.

## 2026-10-30: målarbilden vrids på stående papper

- **Problem (Patrik):** på mobilen blev utskriften stående fast den ska vara liggande. Webbläsare som struntar i `@page size` ger stående papper. Vilken telefon det gällde är inte känt.
- **Lösning:** `style.css`, `@container (max-width: 200mm)` på `body`: blir sidan smal vrids det breda arket 90 grader. Höga djur (`.tall`) rörs inte.
- **Fälla:** `@media print and (orientation)` följer pappersinställningen, inte `@page`: Chromium svarar `portrait` på en liggande sida. Vridning via mediefrågan hade förstört datorutskriften. Mätt med PDF.
- **Verifierat:** PDF i Chromium med telefonbredd, tittat på resultatet: med `@page` som förut (T. rex och scen liggande, Brachiosaurus stående), utan `size` i `@page` (simulerar telefonen) ligger T. rex och scen vridna på stående A4, en sida var. `npm test`, `npm run build`.
- **Inte verifierat:** riktig telefon. iOS och Android har egna utskriftsdialoger, och reglen hjälper bara om deras layout faktiskt blir stående bredd.
- **Linjetjocklek:** 1,1 till 2,3 mm på papper, median 1,8 mm över 50 djur (uppmätt på `public/img/line/`). Avsiktligt: briefen ber om 1 % av bildbredden, `make-outlines.py` förtjockar ytterligare. Oförändrat.

## 2026-10-28: söt stil, och tio nya djur på en gren

- **Live (22:06, verifierat på buildapp.se):** föräldraläget har "Söta dinosaurier". På: varje kort, scenen och utmaningarna visar leksaksfiguren (`public/img/cute/<id>.webp`) och spelar ett sött vrål (`public/audio/cute/<id>-roar.mp3`). Storleksjämförelsen och målarbilderna behåller målningen. Valet överlever nollställning. `src/cute.ts`, `cute.test.ts` kräver båda filerna för varje djur i katalogen. **Inte avlyssnat eller provat av Patrik.**
- **Bilder:** Codex i stilen `r2-f-vinyl-toy` (stilrunda 2), brief `img-src/cute/BRIEF-all.md`, färger från varje djurs målning. Körs i batchar med en mapp per jobb (`img-src/cute/b<n>/`) via `img-src/cute/run-batches.sh`. "Selected model is at capacity" hos OpenAI: kör om batchen, det är inte kvoten.
- **Vrål:** ElevenLabs, `uv run tools/try-elevenlabs.py --cute` (2 utkast à 2 s). **Fälla: "baby" eller "toddler" i prompten gav gråtande människobebisar** (10 av 15, Patrik hörde det); prompter per djurtyp gav 67 av 70 dinosaurieljud. Varje utkast klassas av `tools/review-cute-roars.py` (dinosaurie, människobebis eller annat), sedan väljer `tools/judge-roars.py --cute`. Valda filer i `audio-src/elevenlabs-cute-roars/`. Gratisplanen: cirka 530 krediter kvar, återställs 2026-11-06 20:56. Söta vrål för nya djur är pausade tills dess (Patrik).
- **Batch 4, live 2026-10-29 (sammanslagen från grenen `batch-4`):** tio djur ur `docs/research/batch-4.md` (Codex med webbsök, höjder uppskattade som i batch 3): data, målning, söt bild, vrål och läte (`make-sounds.py`, 101/101 par), uttal (Piper; Piper skrev om befintliga namnklipp byte för byte, de återställdes, bara nya behölls), sött vrål. `when()` klarar ett enda datum (Shonisaurus 227) och skriver decimalkomma (Anurognathus 150,8). Målarbilderna gjordes 2026-10-29 när kvoten var tillbaka; `make-outlines.py` underkände Cryolophosaurus första försök (Codex flyttade och skalade om djuret), omgjort med uttrycklig instruktion att behålla målningens inramning. Saknas: uppläsning (OmniVoice, `tools/make-read-sv.py`). Inga ungar: researchen hittade inget säkert.
- **Batch 5:** `docs/research/BRIEF-batch-5.md` och `run-batch-5.sh` (två jobb, trias och jura respektive krita). Avbröts av kvoten: `batch-5b.md` på grenen har 4 djur som utkast, 5a inget.

## 2026-10-28: uppläsning för alla 40 djur

- **Live:** alla 40 djur läses upp på svenska (ingress, Visste du?, ungen, färg, Mer att läsa), 172 klipp, 12 MB (appen 23 MB offline). 29 av 40 namn i kortets röst.
- **Geminis lyssning** (`check-read.py`, svar sparas i `audio-src/read/checked.json`): 52 av 172 klipp flaggade, 6 fick inget svar. Lista i `audio-src/read/check.log` (gitignorerad). Vanligast: "växtätare" och "köttätare" med dubbel konsonant, enstaka upprepade ord ("att att", "hade lång hal had lång hals" i Plateosaurus Mer att läsa).
- **Fällor:** MMS-alignern körs på CPU (på grafikkortet bredvid Whisper: out of memory); Whisper behöver `chunk_length_s=30` för klipp över 30 s; `check-read.py` måste skriva UTF-8, annars läser `retake-read.py` fel ord.
- **Ej verifierat:** omtagningen (`tools/retake-read.py`), ordmarkeringen för örat, riktig telefon.

## 2026-10-27: uppläsning med ordmarkering, prov på T. rex

- **Live:** T. rex detaljsida på svenska, högtalarknapp efter ingressen och varje faktarad; orden lyser (ockra) medan OmniVoice läser. Knapparna döljs när ljudet är av. Andra djur och engelska visar texten som förut.
- **Hur:** `tools/make-read-sv.py` gör klipp (`public/audio/read/`) och ordtider (`src/read-sv.json`, importeras av `main.ts`, `readable()`); texterna samlas av `tools/read-texts.ts`. Ordtider med MMS-alignern; första försöket (orden fördelade efter bokstäver) drev upp till en sekund i långa texter. `SAY` stavar om feluttalade ord ("banaan"). `play()` i `src/sound.ts` ger nu en klocka till den som vill följa ljudet.
- **Verifierat:** Playwright på buildapp.se: orden tänds i ordning och pausen mellan meningarna hålls. Ej verifierat: att markeringen följer rösten för örat, på riktig telefon.
- **Fälla:** KB-Whispers ordtider (`return_timestamps="word"`) ger CUDA out of memory i WSL fast 7 GB är ledigt; vanlig transkribering fungerar.

## 2026-10-27: filmvrål från ElevenLabs, alla 40 live

- Utkast (3 per djur, Brachiosaurus 9) i `audio-src/elevenlabs/` (gitignorerad, `listen.html` där). `tools/try-elevenlabs.py` gör utkast, gratisplanen, ca 3 300 krediter totalt. Beslut och licens: CONTEXT, raden Ljud. Källraden står i föräldraläget, `integritet.html` och `licenser.txt`.
- Valt utkast ligger i `audio-src/elevenlabs-roars/<id>.mp3`; `tools/make-sounds.py` använder det i stället för receptets vrål.
- **Patrik valde 7:** T. rex 1, Triceratops 2, Stegosaurus 1, Diplodocus 3, Ankylosaurus 1, Pteranodon 2, Velociraptor 6 (Brachiosaurus 1-6 underkända).
- **Gemini valde 22** (`tools/judge-roars.py`, gemini-4-argon via OpenRouter, tre röster per djur, ca 1,5 öre per djur). Kalibrering mot Patriks sju: samma val på 1 av 7, alltså ingen smakdomare, bara en spärr mot trasiga utkast (två djur, konstiga slut). Valen: Allosaurus 1, Apatosaurus 1, Archaeopteryx 1, Argentinosaurus 1, Baryonyx 2, Brachiosaurus 7, Carnotaurus 2, Ceratosaurus 2, Coelophysis 2, Compsognathus 2, Deinonychus 2, Dilophosaurus 1, Edmontosaurus 1, Eoraptor 2, Gallimimus 2, Giganotosaurus 1, Herrerasaurus 3, Ichthyosaurus 2, Iguanodon 2, Kentrosaurus 1, Maiasaura 2, Microraptor 2.
- **Gemini valde de sista 11** samma kväll (Patriks "fixa allt"): Mosasaurus 1, Oviraptor 3, Pachycephalosaurus 3, Parasaurolophus 2, Plateosaurus 2, Plesiosaurus 1, Protoceratops 2, Quetzalcoatlus 2, Spinosaurus 2, Styracosaurus 1, Therizinosaurus 2.

## 2026-10-27: ungen hoppar, ny kläckning

- **Ungen:** ett gemensamt `hop()` i `src/main.ts` (pip plus hopp med huk, sträckning och landning) på kortleken, i detaljvyn och i kläckdialogen. Före: detaljvyn och dialogen gjorde ingenting vid tryck, kortleken hoppade bara 14 %.
- **Kläckningen:** oregelbunden spricka (`CRACK` i `src/main.ts`, skalhalvornas `clip-path` i `src/style.css` följer samma punkter) som växer från mitten, grenar vid tryck två, ägget gungar hårdare för varje tryck och vickar av sig själv innan första trycket. Överskalet flyger av, ungen poppar upp ur underskalet, glöd och konfetti med skalbitar (`burstHtml` delas med utmaningsvinsten). Ägget storleksätts på höjd i äggets form och dialogen förankras uppifrån i stående läge, så ägget står still när texten kommer.
- **Verifierat:** `npm test` och bygget gröna. Playwright 390×844, 375×667, 844×390: ungen piper och animeras vid tryck (touch) på kortleken, i detaljvyn och i dialogen, kortet vänds inte; ingen rullning i dialogen; ägget flyttas högst 2 px. Animationen är granskad som frysta bildrutor (Playwright-fönstret renderade 2 bilder/s), inte i full fart: **Patrik provar på telefon**.

## 2026-10-27: mutation-tester

Mutation-lanes under dygnet (Gemini 3.8 Flash och Gemini 4 Argon skrev tester, Stryker 10 mätte, Claude granskade): bara testfiler ändrade om inget annat sägs, inga tester borttagna, repots kontrollkedja grön. Poängen per fil står på Mutation-raden i CONTEXT. Auditsvep inför LinkedIn: UX, WCAG (axe plus tangentbord), Lighthouse, Markup, Headers, TLS och OG image alla pass; källänken på kortet höjd från 40 till 44 px (`src/style.css` `.link`). Faktagranskning (Gemini 3.8 Flash, granskad av Claude): Edmontosaurus maginnehåll står nu som osäkert (omtvistat enligt Wikipedia "Edmontosaurus"; lanens källa Uhl 2020 kunde inte bekräftas), Quetzalcoatlus vingar mäts från vingspets till vingspets. Baryonyx "liknade en gavials" avvisat, korrekt svenska. Argon-granskningen föll på kvoten.

## 2026-10-03: projektstart, steg 1

- **Byggt:** kortlek med svep (höger = favorit, vänster = nästa), vändning, baksida med fakta, favoritlista med detaljvy, språkbyte sv/en, 8 startkort med text på båda språken.
- **Filer:** `src/dinos.ts` (katalog och typer), `src/deck.ts` (svep, portat från Sipdeck), `src/state.ts` (localStorage, rena funktioner), `src/text.ts` (gränssnittstexter och format), `src/main.ts` (vyer och hash-rutter `#/`, `#/favoriter`, `#/dino/<id>`).
- **Verifierat:** `npm test` (typkontroll + 4 tester) och `npm run build` gröna. I Chromium 390×844 mot `vite preview`: tryck vänder, hjärtknapp och svep höger sparar, vänster sparar inte, favoritlista, detaljvy, språkbyte, ingen sidledes scroll.
- **Inte verifierat:** riktig telefon eller surfplatta, Safari, Firefox.
- **Bilder saknas.** Korten visar en platshållare (🦕) tills `public/img/<id>.webp` finns.

## 2026-10-03: steg 2, utmaningar och låsta kort

- **Byggt:** katalogen är 30 djur (`src/dinos.ts` 8 startkort, `src/dinos-won.ts` 22 som vinns, ihopsatta i `src/catalog.ts`). Låsta kort visas mörka med "Vinn mig". Utmaning: åldersval, 5 rätt vinner kortet, fel ger "Försök igen" utan straff. `won` sparas i state.
- **Frågetyper** (`src/challenge.ts`, rena funktioner): räkna (3 till 5), plus och minus (6 till 7), gånger och faktafrågor om kost, period och längst (8 till 10). **Silhuett-para** finns i koden men slås på av sig själv först när minst tre bilder finns i `public/img/`.
- **Verifierat:** `npm test` (typkontroll + 6 tester, 1 200 slumpade frågor kontrollräknade). I Chromium 390×844: låst kort går inte att vända eller spara, en utmaning per nivå spelad till vinst, vunnet kort öppet och överst i leken, detaljvy efter vinst.
- **Inte verifierat:** silhuettfrågor i webbläsare (inga bilder finns), riktig telefon.

## 2026-10-03: bilder till alla 30 djur

- **Alla 30 djur och tre scenbakgrunder ligger i `public/img/`.** 28 djur genererades i tre Codex-omgångar med T. rex och Velociraptor som stilreferens.
- **Granskning:** Claude gick igenom alla mot anatominoterna i liten storlek (400 px). Apatosaurus (för kort hals, ingen pisksvans) och Mosasaurus (stjärtfena som på en haj) gjordes om en gång och godkändes. Detaljer som antal fingrar och klor är inte kontrollerade i full storlek.
- **Silhuettfrågor** verifierade i Chromium: mörk form, tre färgbilder att välja mellan, rätt svar godkänns. De använder bara öppna kort, så låsta djur inte avslöjas i färg.
- **Storlek:** 30 djur 70 till 150 kB styck, bakgrunder 260 till 310 kB, hela `dist/` ca 4 MB.
- **Fälla:** bakgrundsborttagningen i `convert-art.py` tar ca 10 sekunder per bild (flodfyllning i ren Python). 28 bilder tar flera minuter: kör i bakgrunden.

## 2026-10-03: scenen

- **Byggt** (`src/sceneView.ts`, rutt `#/scen`): välj period, tryck på ett djur i listan för att ställa ut det, dra för att flytta, knappar för större, mindre, vänd och ta bort. Sparas i `state.scene` med lägen som andelar av scenens storlek, så den ser likadan ut på mobil och surfplatta.
- **Val av Claude:** djur börjar i skalenlig storlek (Diplodocus mycket större än Velociraptor), det som står längre ned ritas framför, högst 20 djur. Bara öppna kort som har bild går att ställa ut.
- **Ljud i scenen (tillagt senare samma dag):** två snabba tryck på ett utställt djur ger dess vrål. Räknas för hand i `pointerup`, eftersom webbläsarens `dblclick` inte går att lita på för ett finger på något som också dras. Ett tryck markerar bara, drag ger inget ljud, ljud av gäller här också.
- **Tangentbord (2026-10-26):** Delete eller Backspace tar bort markerat djur, samma väg som ta bort-knappen. Bara ett djur kan vara markerat åt gången.
- **Bakgrunder:** färgfält tills `public/img/bg-<period>.webp` finns. Brief: `img-src/BRIEF-bg.md`.
- **Verifierat** i Chromium 390×844: lägga till, dra, större, vända, byta bakgrund, ta bort, sparat efter omladdning. **Inte verifierat:** riktig pekskärm, surfplatta i liggande läge.
- **Fälla:** `vite preview` kan ligga kvar på porten efter att den stoppats, och webbläsaren kan visa gammal `index.html`. Ladda med `?v=N` och jämför skriptnamnet mot `dist/assets/` innan ett testresultat tros.

## 2026-10-03: tidslinjen

- **Byggt** (`src/timeline.ts` rena funktioner, `src/timelineView.ts`, rutt `#/tidslinje`): remsa i linjär skala, 20 px per miljon år, från 252 miljoner år sedan till idag. Djuren står vid mitten av sin tid, i rader så att inga krockar. Tryck på öppet djur ger kortet, tryck på låst ger utmaningen om just det djuret.
- **Poängen** visas i en fast översikt ovanför remsan: hela tiden på en skärmbredd, Stegosaurus och T. rex utsatta, och två streck med siffror ur katalogen (77 respektive 66 miljoner år). Rutan i översikten visar var i remsan man är.
- **Val av Claude:** första besöket öppnar vid äldsta djuret, inte vid tom trias. Läget i remsan minns man tills sidan laddas om. "Tillbaka" på ett kort leder till listan man kom från (favoriter eller tidslinje). Märken: asteroiden vid 66 och "Idag" vid 0. Periodgränser 252, 201, 145, 66 (avrundade).
- **Verifierat** i Chromium 390×844 och 1024×768 liggande, mot `vite preview`: 30 djur, 22 låsta som silhuett, tryck öppet och låst, tillbaka med bevarat läge, engelska, ingen sidledes scroll på sidan, fem poster får plats i navigeringen. `npm test`: 9 tester, bland annat att inga djur krockar i en rad och att varje djur ligger inom sin period.
- **Inte verifierat:** svep med finger på riktig pekskärm (remsan rullar med webbläsarens egen sidledes rullning), drag med mus.
- **Känt:** på liggande surfplatta blir djuren små (8 rader på 530 px höjd). Långa namn kortas med tre punkter.
- **Fälla:** Playwright-MCP:n delas mellan sessioner och svarar "Browser is already in use" om en annan session har den. Chrome DevTools-MCP:n med `isolatedContext` fungerar parallellt.

## 2026-10-03: föräldraläget

- **Byggt** (`src/parentView.ts`): kugghjulet uppe till höger hålls in i 3 sekunder (knappen fylls med färg under tiden). Kort tryck visar bara "Håll in i 3 sekunder". Innehåll: alla kort öppna (av och på), ljud (av och på), språk, nollställ samlingen.
- **Val av Claude:**
  - Språkknappen i sidhuvudet är borttagen, språk byts bara i föräldraläget. Första språket följer webbläsarens språk som förut.
  - "Alla kort öppna" är en strömbrytare (`state.unlockAll`), inte en engångshandling: vunna kort ligger kvar i `state.won`, så att slå av den ger tillbaka läget före.
  - Nollställning kräver två tryck och tar bort vunna kort, favoriter och scen. Språk och ljudval ligger kvar.
  - Adressen `#/foralder` öppnar inte läget, bara trycket gör det.
- **Verifierat** i Chromium 390×844 och 1024×768: kort tryck, 2 sekunder (öppnar inte), 3 sekunder (öppnar), alla fyra val sparas i `localStorage`, kortlek och tidslinje utan låsta kort när allt är öppet, nollställning i två steg. `npm test`: 10 tester.
- **Inte verifierat:** riktigt finger. Ett långt tryck på telefon kan ge markering eller meny i vissa webbläsare, spärrat i CSS och med `contextmenu`, men inte provat på enhet.
- **Känt:** slås "alla kort öppna" av igen ligger favoriter och scendjur som blev låsta kvar. I favoritlistan leder de då till utmaningen.

## 2026-10-03: offline och installation

- **Byggt:** `src/sw.js` (service worker), `public/manifest.webmanifest`, ikoner i `public/icons/` och `public/favicon.png` (gjorda av `tools/make-icons.py` ur T. rex-bilden). Inget nytt beroende.
- **Så fungerar versionsbytet:** `vite.config.ts` stämplar varje bygge med en tid (`__BUILD__`) och skriver `dist/sw.js` med stämpeln och listan över alla filer i `dist/` överst. Ny deploy ger alltså en ny `sw.js`, webbläsaren ser att filen ändrats, sparar allt på nytt under ett nytt cachenamn (`dinodeck-<stämpel>`) och tar bort det gamla.
  - **Sidan (`index.html`) hämtas från nätet först**, med sparad kopia som reserv efter 4 sekunder eller utan nät. Därför syns en ny version redan vid första laddningen efter deploy, inte vid andra.
  - **Allt annat hämtas ur cachen först.** Skript och stilmall har namn som ändras med innehållet. Bilder och ljud har fasta namn och byts när den nya service workern har sparat klart, alltså vid laddningen efter.
  - Versionen står längst ned i föräldraläget (byggtid, svensk tid).
- **Hur fort en deploy slår igenom, uppmätt live 2026-10-03:** sidan och appkoden direkt, vid första laddningen (även när den gamla service workern styr sidan). Offlinekopian senare: `sw.js` har fast namn och låg kvar i gammal version på CDN-kanten i ungefär 10 minuter efter deployen, och först när webbläsaren får den nya filen sparas allt på nytt.
- **Cloudflare ligger framför GitHub Pages** på buildapp.se (`Server: cloudflare`, bara som mellanlager, inga Workers). Filer med ändelse som `.js`, `.webp`, `.mp3` får `Cache-Control: max-age=14400` till webbläsaren (4 timmar), HTML får 600 sekunder. Det är förklaringen till fällan med gammal `index.html` längre ned.
  - Därför hämtar service workern varje fil med `?v=<stämpel>` och `cache: 'reload'` när den sparar: annars kunde en ny version spara förra deployens bild eller ljud för gott.
  - `curl` mot en fil utan fråga i adressen visar alltså inte säkert senaste deployen. Lägg på `?v=$RANDOM`.
- **Fälla, kostade en felsökning:** `<script crossorigin>` skickar en `Origin`-rubrik som installationen inte skickade, och en server som svarar `Vary: Origin` (`vite preview` gör det) får då cachen att missa just skript och stilmall. Sidan laddades offline men var tom. Lösning: `ignoreVary: true` i uppslagningen. Syntes bara med servern helt avstängd.
- **Fälla:** domänen delas med andra appar på buildapp.se. Service workern raderar bara cachar som börjar på `dinodeck-`. Rör aldrig `caches.keys()` utan det filtret.
- **Fälla för lokala prov:** service workern registreras även mot `vite preview` (inte mot `npm run dev`). Gammalt innehåll i en lokal webbläsare kan alltså komma ur cachen. Sidan själv är alltid färsk när servern är uppe, bilder först efter en laddning till.
- **Verifierat** lokalt i Chromium: 42 filer sparade, favicon och manifest svarar 200, nytt bygge visas vid första laddningen och gamla cachen tas bort, och med **servern avstängd** laddas kortlek, tidslinje och scen med alla bilder utan konsolfel.
- **Verifierat live** (buildapp.se, Chromium): en webbläsare med service workern från 10:56 fick nya appkoden vid första laddningen efter varje deploy, och bytte sedan själv till cachen från 11:18 med alla 162 filer och tog bort den gamla. Ljud levereras ur cachen (`deliveryType: cache-storage`). Inga konsolfel, favicon ger inte längre 404.
- **Inte verifierat:** live helt utan nät (verktygens offline-läge stryper sidan men inte service workern, så provet säger inget; lokalt är det provat med servern avstängd). Installation på hemskärm på riktig telefon (Android och iOS). Safari.

## 2026-10-03: ljuden

- **Byggt:** 60 ljud i `public/audio/` (`<id>-roar.mp3` och `<id>-call.mp3`, 1,3 MB totalt), `src/sound.ts` (uppspelning), `src/picture.ts` (träffar trycket själva djuret?), `tools/make-sounds.py`.
- **INTE AVLYSSNAT.** Claude kan inte höra. Ljuden är kontrollerade med mätning (längd, ljudnivå, och att tyngre djur blir djupare i alla 17 jämförbara par), inte med öron. Patrik behöver lyssna igenom dem. Ändra i tabellen `RECIPES` i skriptet och kör om.
- **Så låter ett djur:** varje ljud är ett recept av ett eller flera lager (källa, vilken stark passage, tonhöjdsknuff, volym). Tonhöjden följer vikten: uppspelningshastighet = (inspelat djurs vikt / dinosauriens vikt) upphöjt till 0,18, mellan 0,45 och 2,2. Längden följer också vikten, 0,9 till 3 sekunder. Vikterna läses ur katalogen.
- **Källor (9 filer, `audio-src/`, incheckade):** alligator, elefant, lejon, bison, duva, gråtrut, trana, korp, järpe. Alla från Wikimedia Commons, CC0 eller public domain (flera från amerikanska National Park Service och Fish and Wildlife Service). Sida, upphovsperson, licens, kontrollsumma och datum står per fil i `audio-src/sources.json`.
  - **Licensspärr i skriptet:** det vägrar köra om en källa har annan licens än CC0 eller public domain, eller om filens kontrollsumma inte är den som antecknades när licensen lästes.
  - **Struts och kasuar** (nämnda i beslutet) finns inte fritt på Commons. xeno-cantos sök-API kräver nyckel sedan version 3, Freesound kräver konto. Ersatta av duva (kuttrar med stängd näbb, som forskarna tror om de stora) och järpe (trummande, till Gallimimus).
  - Duvan är Commons egen mp3-version av filen: originalet har ett format som `soundfile` inte läser. Antecknat i källistan.
- **Första avlyssningen (Patrik, T. rex-vrålet):** ett farligt ljud och ett mesigt pip i samma fil. Pipet var elefanttrumpeten som lager: elefanten väger 4 ton, så viktregeln sänker den knappt (hastighet 0,88 mot lejonets 0,51), och den är bara 1,6 s lång. Borttagen som lager ur fyra vrål (T. rex, Triceratops, Therizinosaurus, Plesiosaurus), ersatt av lejon eller mer alligator. Regeln står som kommentar vid `RECIPES`.
  - **Inte avlyssnat efter rättningen.** Elefanten är fortfarande huvudröst i nio ljud (vrålen för Brachiosaurus, Diplodocus, Argentinosaurus, Apatosaurus, Plateosaurus, Iguanodon, Parasaurolophus, Maiasaura, och Maiasauras läte). De har 1 500 till 3 400 Hz i tyngdpunkt och kan låta lika ljusa.
- **Parasaurolophus** läte är syntetiskt (funktionen `horn`): en lång och en kort ton kring 100 Hz med övertoner, som en trombon. Ingen inspelning, alltså ingen licens.
- **I appen:** tryck på själva djuret på framsidan ger vrål och ett litet hopp, tryck utanför bilden, på namnet eller på vändknappen vänder. På baksidan och i detaljvyn finns "Lyssna" under "Hur lät den?", med raden "Ingen har hört djuret på riktigt. Ljudet är en gissning." Låsta kort låter inte. Med ljudet av (föräldraläget) försvinner knapparna och tryck på djuret vänder.
- **Val av Claude:** Web Audio i stället för `<audio>`, eftersom Safari ber om ljudfiler i delar och en fil sparad av service workern inte svarar på det. Ljuden sparas för offline tillsammans med allt annat (102 filer).
- **Verifierat** i Chromium 390×844 och 1024×768: tryck på djuret spelar rätt fil utan att vända, tryck ovanför bilden och på namnet vänder, "Lyssna" spelar lätet, svep sparar favorit utan ljud, ljud av döljer allt. `npm test`: 13 tester.
- **Inte verifierat:** hur det låter. Riktig telefon, särskilt iPhone (ljud kräver ett tryck först, och tyst läge kan stänga av Web Audio). Djupa läten kan bli svaga i en telefonhögtalare: alligatorbaserade läten har bara omkring 30 % av energin över 300 Hz.

## 2026-10-03: uttal av namnen

- **Byggt:** 60 klipp i `public/audio/` (`<id>-say-sv.mp3`, `<id>-say-en.mp3`, 638 kB), knapp med högtalare vid uttalsraden på kortets baksida och i detaljvyn, `tools/make-names.py`.
- **Ingen tjänst, inget konto.** Talsyntesen är Piper (`piper-tts` 1.8.0, GPL-3, körs bara som verktyg på den här datorn och följer inte med appen). Villkor lästa 2026-10-03 i varje rösts `MODEL_CARD`:
  - Svenska `sv_SE-nst-medium`: tränad från grunden av KB-labb på NST-databasen, **CC0**.
  - Engelska `en_GB-cori-high`: tränad från grunden på inspelningar från LibriVox, **public domain**.
  - Förrådet med röster (`rhasspy/piper-voices`) är MIT. Klippen får publiceras och kräver ingen källhänvisning. Röster som är finjusterade från `lessac` valdes bort: den datamängden har hårdare villkor.
- **Fälla: ge inte rösten namnet som text.** Svenska rösten lägger då trycket på första stavelsen i alla namn och säger sj-ljud i Brachiosaurus och Pachycephalosaurus. Engelska rösten får Deinonychus, Maiasaura, Iguanodon och Plateosaurus fel. Uttalet står därför som fonetisk skrift (IPA, så som espeak-ng skriver den) per namn och språk i tabellen `NAMES`, och matas in med `[[ ... ]]`. Det följer uttalshjälpen i katalogen (`pronounce`).
- **INTE AVLYSSNAT.** Claude har granskat den fonetiska skriften, inte ljudet. Skriptet kontrollerar att rösten har alla tecken och att längden är rimlig per ljud. Låter ett namn fel: ändra raden i `NAMES` och kör om.
- Röstmodellerna (177 MB) laddas ned vid första körningen till `audio-src/voices/`, som är gitignorerad.
- **Verifierat** i Chromium 390×844 och 1024×768: knappen spelar rätt fil på svenska och engelska, på kortets baksida och i detaljvyn, och döljs med ljudet av. Offline sparas nu 162 filer, `dist/` är 6,8 MB.

## 2026-10-03: bilden täckte namnet på bred skärm

- **Fel** (Patrik såg det på Triceratops i detaljvyn): på surfplatta och dator rann bilden ut över namn och uttalsknapp, upp till 226 px (Brachiosaurus). Syntes inte i 390 px bredd, där bilden blir lägre än rutan.
- **Orsak:** `.art` är ett rutnät, och en rad med standardvärdet `auto` växer med bildens egen höjd i stället för att hålla sig till rutans. `height: 100%` på bilden hjälper då inte.
- **Rättning:** `grid-template: minmax(0, 1fr) / minmax(0, 1fr)` på `.art`, alltså en cell som är exakt så stor som rutan. Rättat i den delade klassen, så kortlek, favoritrutor, utmaning och detaljvy får samma beteende.
- **Verifierat** i 390×844 och 1024×768 på sju djur med olika bildformat, plus kortlek, favoritruta och utmaning.
- **Lärdom:** höga bilder i bred ruta ska alltid provas i 1024, inte bara 390. Batchen mätte överlapp bara i mobilstorlek.

## 2026-10-03: storleksjämförelse och dragbar översikt

- **Storleksjämförelse** (detaljvyn, alltså kortet från favoriter och tidslinje): djuret som mörk silhuett och ett barn på 1,2 m på samma marklinje, i samma skala. Raden under säger höjd och längd. `src/scale.ts` räknar pixlar per meter, vyn ligger i `renderDetail`.
- **Fälla som kostade ett varv:** första versionen skalade bilden efter kroppslängd. Bilderna är målade snett framifrån, så bildens bredd är mycket mindre än längden, och Triceratops blev 6,8 m hög, Argentinosaurus 27 m. Den versionen lades aldrig ut. Nu skalas bilden efter **höjd**.
- **Nytt fält `heightM`** på alla 30 djur: från marken till högsta punkten så som djuret står på bilden (huvud, plattor, segel eller kam). Skrivna av Claude ur minnet efter att ha tittat på varje bilds pos, inte hämtade ur källan. Patrik stickprovar.
  - Mest ungefärliga: Pteranodon (flyger, 4 m är posens höjd), Mosasaurus och Plesiosaurus (simmar), Microraptor (glidflyger), Argentinosaurus (halsens vinkel avgör). För de som inte står på marken säger raden bara längd eller vingbredd.
  - Byts en bild mot en med annan pos ska `heightM` ses över.
- **Översikten på tidslinjen går att dra i.** Tryck eller drag flyttar remsan så att den punkten hamnar i mitten. Patrik läste den som ett handtag, och det var den inte.
- **Verifierat** i Chromium 390×844 och 1024×768: barn och djur har samma skala (nio djur mätta), står på samma linje och ryms i rutan. Översikten: tryck, drag, släpp. `npm test`: 16 tester.
- **Inte verifierat:** riktigt finger på översikten.

## 2026-10-03: omfärgning av kortbilderna

- **Varför:** alla 30 djur blev orange och ockra. Patrik bestämde variation som huvudregel. Färg per djur: `docs/research/dinosaur-colour.md` avsnitt 6. Briefer: `img-src/BRIEF-recolour.md` och `BRIEF-recolour-redo.md`.
- **Gjort:** 26 djur omfärgade av Codex (`$imagegen` i EDIT-läge med originalet som mål, alltså samma teckning i ny färg). Inte omfärgade: Microraptor, Archaeopteryx, Mosasaurus, Plesiosaurus.
- **Mappar (`img-src/`, bara på den här datorn):** `v1/` original (rör aldrig), `v2/` första omfärgningen, `v2b/` andra omgången för sju djur, `img-src/<id>.png` det som faktiskt konverterades, `review/` kontaktark.
- **Omgång 3 kördes aldrig om.** Den avbrutna körningen hade redan genererat alla åtta bilder, det var bara kopieringen till `v2/` som dog av minnesbrist. De hämtades ur `~/.codex/generated_images/` enligt Codex egen slutrapport i `img-src/recolour-run.log`. Läs loggens sista rader innan en avbruten körning görs om.
- **Andra omgången, sju djur:** allosaurus, argentinosaurus, carnotaurus, diplodocus, plateosaurus, protoceratops, therizinosaurus var fortfarande gyllenbruna. Orsak: briefens ord ("tawny", "sandy", "ochre", "mid brown") landar i samma ton som originalen. Omgörningen förbjöd orange och gult helt och slog över: sju grå djur.
  - **Valt ur omgång 2 (kallare än researchfilens palett):** argentinosaurus (blek sten, brun sadel), diplodocus (mörk valnöt), plateosaurus (grädde med längsgående ränder), protoceratops (blek, mörk mask och kragkant).
  - **Behållna ur omgång 1:** allosaurus (grå versionen gick inte att skilja från giganotosaurus), carnotaurus (enda gula med grå prickar), therizinosaurus (brunt stöds av släktingen, grå liknade gallimimus).
  - Byta tillbaka ett djur: kopiera önskad fil från `v2/` eller `v2b/` till `img-src/<id>.png` och kör `convert-art.py <id>`.
- **Kontroller (båda skriver en rad per bild och avslutar med fel):**
  - `uv run --with pillow img-src/check-recolour.py`: kontur mot `v1/` (snitt genom union av de frilagda formerna, gräns 90 %) och kontaktark `img-src/review/sheet.png`. `V2=v2b` eller `V2=.` väljer mapp. Resultat: 26 av 26, lägst 96,4 %.
  - `uv run --with pillow img-src/check-cards.py`: kortbildens silhuett mot den incheckade, och ark på mörk bakgrund `img-src/review/cards-dark.png`. Resultat: 26 av 26, lägst 94 %, bildstorlek inom 1 %.
- **Fälla:** måttet "andel orange" i `check-recolour.py` räknar även brunt (samma färgton, bara mörkare). Det duger för att se att något hänt, inte för att godkänna. Ögat avgör.
- **Fälla:** "inget orange alls" ger grått. Nästa gång: namnge den färg som ska in (blågrå, mossgrön, valnöt), inte den som ska bort.
- **Granskat av Claude i liten storlek** (380 px per bild): inga tappade horn, plattor, klor eller fjädrar, ingen mark eller bakgrund. Inte granskat i full storlek. Patrik har inte sett bilderna.
- **Verifierat live** (buildapp.se, bygge 16:06 svensk tid, commit `0b6897b`): kontrollsumman för alla 26 bilder är samma som lokalt, både med `?v=<slump>` och med vanlig adress, och `sw.js` är den nya versionen. `npm test` 16 tester, `npm run build` grönt.
- **Inte verifierat:** en webbläsare med appen redan sparad (gammal service worker). Enligt mätningen i avsnittet om offline får den gamla bilder vid första laddningen och nya vid nästa. Den som hämtade en bild direkt, utan service worker, under de senaste fyra timmarna före deployen kan ha den kvar i webbläsarens cache lika länge.
- **Inte gjort:**
  - **Ikonerna och `og.png`** gjordes om ur den omfärgade T. rex samma kväll (21:43). Kontrollerat 2026-10-25: `tools/make-icons.py` ger byte för byte samma filer.
  - **`heightM`** behöver inte ses över: posen är densamma.
  - **Versionerade bildnamn.** Bilderna har fasta namn, så en besökare med appen installerad får gamla bilder vid första laddningen efter en deploy och nya vid nästa (se avsnittet om offline). Den riktiga lösningen är att låta Vite ge bilderna innehållshash i namnet: flytta `public/img/` till `src/img/` och hämta adresserna med `import.meta.glob('./img/*.webp', { eager: true, query: '?url', import: 'default' })`. Det rör sju ställen i `src/` och två skript i `tools/`, och gjordes inte här eftersom sessionen bara fick röra bilder och dokument.

## 2026-10-06: nattbatch på grenen `batch/2026-10-06`

Tre punkter ur backloggen, byggda och committade på grenen. **Sammanslaget med `main` och utlagt 2026-10-07 på Patriks order.** Arbetskopia: `C:\dev\.worktrees\batch-2026-10-06\dinodeck`.

- **Färgraden** (`14286bd`): ny rubrik "Vilken färg hade den?" på kortets baksida och i detaljvyn, mellan ljudet och "Mer att läsa". Nivå per djur i fältet `colour` (`known`, `relatives`, `guess`), extra mening via `colourDisputed`. 2 kända, 12 från släktingar, 16 gissning.
  - **Val av Claude:** rubrikens ordalydelse. Raden syns även med ljudet av (ljudets gissningsrad döljs då, den här inte). Gallimimus räknas som gissning: tabellen säger "Plausible guess (feathers informed by relatives)", och raden handlar om färg.
  - **Verifierat:** `npm test` (nivåerna jämförs mot tabellen i researchfilen, 22 tester totalt efter batchen). Chromium 390×844 och 1024×768 mot `vite preview`: rätt text på svenska och engelska för alla tre nivåer och båda oeniga djuren, i detaljvyn och på kortets baksida, ingen sidledes scroll.
- **Rättigheter i `deploy.yml`** (`d5f4d06`): `permissions: {}` på workflow-nivå, `contents: read` på bygget, `pages: write` och `id-token: write` på utläggningen, `persist-credentials: false` vid utcheckningen.
  - **Verifierat:** `uvx zizmor --offline`: excessive-permissions (2) och artipacked (1) är borta. Kvar: unpinned-uses (4), ny punkt i backloggen.
  - **Verifierat 2026-10-07:** utläggningen går igenom på GitHub. Deploy-workflowen gick grön på `main` efter sammanslagningen, med rättigheterna på jobbnivå.
- **Målarbilder** (`54ddbc8`): knappen "Skriv ut och färglägg" i detaljvyn (ett djur med namn) och en skrivarknapp bredvid periodvalet i scenen (bakgrunden och de utställda djuren på sin plats).
  - **Så görs konturerna:** `uv run --with pillow tools/make-outlines.py` läser varje bild i `public/img/` och skriver `public/img/line/<samma namn>` (33 filer, ca 560 kB). Skillnaden mellan två oskärpor ger linjerna, bildens frilagda kant ger en sluten ytterkontur. Djuren är vita inuti och genomskinliga utanför, så de täcker bakgrundens linjer i scenen. **Byts en bild ska skriptet köras om**, annars visar målarbilden den gamla teckningen. Testet kontrollerar bara att filen finns.
  - **Så skrivs det ut:** `src/print.ts` lägger arket i `#print`, sätter klassen `colouring` på `<html>` och anropar webbläsarens utskrift. Utskriftsstilmallen i `src/style.css` döljer allt annat. Klassen tas bort vid `afterprint`, så en vanlig utskrift från webbläsarens meny ger appen som förut.
  - **Val av Claude:** färdiga filer i stället för att räkna fram konturen i webbläsaren (fungerar offline och lika i alla webbläsare, kostar 560 kB i offlinekopian, `dist/` är nu ca 6,7 MB). Knapparna syns för barnet, inte bara i föräldraläget. Den utskrivna scenen visar hela scenen i 3:2, även det som på en stående telefon ligger utanför bild.
  - **Verifierat:** `npm test`. Chromium med utskriftsläge påslaget och PDF i A4: bara arket syns, konturfilerna används, lägen och storlekar i scenen stämmer med det sparade, 33 konturfiler finns med i service workerns lista. Claude har tittat på alla 33 konturer i liten storlek och på de två PDF:erna.
  - **Inte verifierat:** riktig skrivare och papper, utskrift från telefon eller surfplatta (iOS och Android öppnar egna utskriftsdialoger), Safari och Firefox. Bakgrunderna blir täta av små streck på marken: om det är roligt att färglägga avgör Patrik. Tätheten styrs av de tre talen i `backdrop()` i skriptet.
- **Överhoppat, kräver Patrik:** `promoteDeck` (villkorad av ett hopp som bara syns på riktig telefon), palett och typsnitt (smak), uppläsning av texter (omfång och röst, och ingen har lyssnat på det som redan finns), alternativa bildstilar (nya bilder), struts och kasuar (inga fria inspelningar hittade förra gången, och ett byte ändrar ljud som ingen kan lyssna på i natt).
- **Pteranodons källa, inte bytt:** American Museum of Natural History har en sida (`amnh.org/explore/news-blogs/pteranodon-longiceps`), men den svarar 403 på både hämtverktyg och `curl`, så innehållet gick inte att kontrollera mot kortet. Öppna den i en webbläsare och jämför innan länken byts.

## Köra

- `npm run dev`: utvecklingsserver.
- `npm test`: typkontroll och tester. Läs exit-koden, inte bara utskriften.
- `npm run build`: bygger till `dist/`, och skriver `dist/sw.js`.
- `uv run --with pillow tools/make-icons.py`: gör om ikoner och favicon.
- `uv run --with pillow tools/make-outlines.py`: gör om konturerna till målarbilderna (`public/img/line/`). Körs efter varje bildbyte.
- `uv run --with soundfile --with numpy tools/make-sounds.py`: bygger om alla 60 läten. En rad per kontroll, felkod om något ser fel ut.
- `uv run --python 3.12 --with piper-tts --with soundfile --with numpy tools/make-names.py`: bygger om de 60 namnklippen.
- Push till `main` bygger och lägger ut via `.github/workflows/deploy.yml`.

## Bildpipeline

Codex CLI körs härifrån: `codex exec --skip-git-repo-check -s workspace-write -C /c/dev/dinodeck "<prompt>"`, med `$imagegen` i briefen. Resultaten hamnar i `C:\Users\patri\.codex\generated_images\` och kopieras till `img-src/`.

**Vald stil: `03-gouache-picturebook` ur stilrunda 1.** Arbetsgång per djur:

1. **Generera.** Mall, anatominot och färger per djur står i `img-src/BRIEF-art.md`. Referensbilderna `img-src/tyrannosaurus-rex.png` och `velociraptor.png` bifogas varje körning. Prompten måste stå före `-i`, annars sväljer flaggan den: `codex exec ... "<prompt>" -i a.png -i b.png`.
2. **Granska** bilden mot anatominoten. Gör om bara det som är fel.
3. **Konvertera:** `uv run --with pillow tools/convert-art.py <id>`. Tar bort vit bakgrund (eller behåller genomskinlighet som redan finns), beskär och sparar `public/img/<id>.webp`, längsta sida 900 px. Skriptet avslutar med fel om en bild ser fel ut.

- Codex ger ibland genomskinlig bakgrund och ibland vit, trots samma instruktion. Skriptet klarar båda.
- Vitt som är helt inneslutet av kroppen tas inte bort (markerat `ponytail:` i skriptet).
- `img-src/` är gitignorerad: källbilder och briefer finns bara på den här datorn.
- **Stilrunda 1** (`img-src/style-round/sheet.png`): åtta stilar i en och samma Codex-session blev nästan samma teckning i olika färg. Claude underkände rundan, Patrik valde ändå en av dem.
- **Stilrunda 2** (`sheet2.png`): en Codex-session per stil gav sju tydligt olika stilar. Sparade som kandidater till alternativa stilar (backlog P3).
- **Fälla:** Codex bearbetade alla PNG i mappen, även en fil som inte var dess egen. Briefen måste säga vilka filer som får röras.
- **Fälla:** skalets säkerhetsspärr stoppar omdirigering till dynamiskt filnamn (`> "x-$key.log"`). Använd fast filnamn och `>>`.

## De 30 djuren

- **Startkort (8, i katalogen):** Tyrannosaurus rex, Triceratops, Stegosaurus, Brachiosaurus, Velociraptor, Diplodocus, Ankylosaurus, Pteranodon.
- **Vinns (22, i katalogen):** Spinosaurus, Allosaurus, Giganotosaurus, Carnotaurus, Dilophosaurus, Deinonychus, Compsognathus, Gallimimus, Oviraptor, Therizinosaurus, Archaeopteryx, Microraptor, Argentinosaurus, Apatosaurus, Iguanodon, Parasaurolophus, Maiasaura, Pachycephalosaurus, Protoceratops, Plateosaurus, Mosasaurus, Plesiosaurus.

## Fakta och källor

Mått (även `heightM`), årtal och fakta i katalogen är avrundade mittvärden skrivna av Claude ur minnet, inte hämtade rad för rad ur källan. Innehållet är inte jämfört mot källsidorna. Patrik stickprovar.

Källänkarna: 27 djur pekar på NHM Dino Directory, Pteranodon, Mosasaurus och Plesiosaurus på Wikipedia (de finns inte i NHM:s katalog). Kontrollerade 2026-10-03 genom att djurets namn står i sidans `<title>`.

**Fälla:** nhm.ac.uk svarar HTTP 200 även för sidor som inte finns (titeln blir då "undefined | Natural History Museum"). En statuskod bevisar alltså ingenting där, kontrollera titeln.

## Automated audit batch, 2026-10-06

Cross-project run from elwyn-dash with aifabriken `tools/audit-suite.ts` (headers, npm audit, secrets, Actions, markup, axe at one mobile viewport; TLS and Lighthouse not run). Results are the `(automated)` lines under `## Audits` in CONTEXT.md, findings under `## Granskning 2026-10-06` in BACKLOG.md. Only the local checks ran (no address in the audit inventory): npm audit pass, secrets pass, Actions fail (2 high, 1 medium in `deploy.yml`). No application code or deployment changed. `reviewedAt` was left alone: the goal and next action above were not reviewed.

## Beroendeuppdatering 2026-10-17

- vite 8.3.4, @types/node 26.6.5 (bara låsfilen). `npm test` och `npm run build` gröna före och efter, `npm audit` 0. Inte pushat: en push till `main` deployar.

## 2026-10-25: chunk med Patriks önskemål

Allt på `main`, utlagt. Commits `e70909b` till `bce5181`.

- **og-bilden** var redan rätt (live, 200 för FB, LinkedIn, Slack och X, byte för byte samma som `make-icons.py` ger). Tillagt: `og:site_name`, `og:image:type`, `twitter:image` och alt.
- **Actions pinnade på commit-hash** (samma huvudversioner). `uvx zizmor --offline`: inga fynd. Deploy grön efteråt.
- **Tidslinjen kapades av bottenfältet** på telefon med webbläsarens fält synliga (prov 390×664): remsan hade `min-height: 400px`, fem rader behöver ca 570 px. Nu mäts remsan efter ritning, och får den inte plats med fem rader blir det fyra (`timelineView.ts`). Radhöjden krymper dessutom i CSS om det ändå är trångt.
- **Favoriter:** hjärtat i detaljvyn är helrött när kortet är favorit, vitt med röd kant annars (`aria-pressed`). "Ta bort alla favoriter" under listan, två tryck som nollställningen i föräldraläget.
- **Storleksjämförelsen finns nu även på kortets baksida** i kortleken. Den låg bara i detaljvyn: inget beslut hade tagits emot baksidan, den byggdes bara där. `scaleHtml` och `fitScale` i `main.ts` delas av båda, `ResizeObserver` eftersom ett kort byggs innan det finns på sidan.
- **Carnotaurus:** armarna hade en stor krökt rovklo och vänsterfoten fyra framåtriktade klor. Rättat av Codex i EDIT-läge (original i `img-src/v3/carnotaurus-before.png`): små stumparmar med trubbiga fingrar, tre tår plus sporre. Silhuett mot förra kortbilden 98,9 %.
- **Målarbilderna omgjorda.** Kantdetektering på gouache gav prickig hudtextur och fläckig mark, grå gröt på papper. Nu ritar Codex om varje målning som ren linjeteckning (brief `img-src/BRIEF-line.md`, resultat `img-src/line/`), och `tools/make-outlines.py` förtjockar linjerna, gör utsidan genomskinlig med flodfyllning, ger ytterkonturen extra tyngd och beskär exakt som kortbilden. Utskriften är liggande A4.
  - **Kontroller i skriptet:** fylld yta mot målningens silhuett 85 till 120 % (fångar läckage genom ett glapp i konturen), bläckandel 5 till 40 %.
  - **Verifierat:** PDF i A4 från appens egen utskrift, ett djur och en scen, granskat i 300 dpi. Alla 43 konturer granskade på kontaktark.
  - **Inte verifierat:** riktig skrivare och papper.
  - `public/img/line/` växte från ca 560 kB till 3,5 MB (1 200 px, mjuka kanter). `dist/` är 11 MB.
- **10 nya djur** (research `docs/research/batch-3.md`, agentens tvivel står sist i filen): Coelophysis, Herrerasaurus, Eoraptor (trias), Ceratosaurus, Kentrosaurus, Ichthyosaurus (jura), Baryonyx, Styracosaurus, Edmontosaurus, Quetzalcoatlus (krita). Alla vinns i utmaningar. Bilder (BRIEF-art batch 4a och 4b), målarbilder, läten (`make-sounds.py`), uttal (`make-names.py`), färgnivå (rad 31 till 40 i `dinosaur-colour.md` avsnitt 6).
  - **Tidslinjen:** slutet av krita trängs. Skalan får nu gå upp till 70 px per miljon år (förut 50): fem rader från 32, fyra från 56. Remsan är 8 300 px med fem rader, 14 300 med fyra. Den döda `layoutTimeline` togs bort.
  - **Namnklippen för de 30 gamla** blev annorlunda vid omkörning (troligen nyare Piper), så de gamla ligger kvar oförändrade. De nya ligger i `git stash` (`stash@{0}`) och kan släppas.
  - **Val av Claude:** Ichthyosaurus fick `colourDisputed` (två pigmentstudier säger olika). Baryonyx datering 130 till 125 miljoner år behölls, nyare datering kan vara 126 till 121.
  - **Risk:** tre tvåbenta triasdjur (Coelophysis, Herrerasaurus, Eoraptor) och Compsognathus kan vara svåra att skilja i silhuettfrågan.
  - **Inte verifierat:** ljuden och uttalet (ingen har lyssnat), Eoraptors fingrar och Kentrosaurus taggpar är inte helt rätt enligt Codex egen granskning, syns knappt i kortstorlek.

### Kväll 2026-10-25: Patriks fynd

- **Dubbla ljud:** recepten blandade två inspelningar (Diplodocus elefant + bison m.fl.), det hördes som två djur. Nu en röst per ljud, `make-sounds.py` stoppar annars. Ett avsnitt med paus i hördes också som två läten: `longest_call` behåller bara det längsta. Fem fågelläten blev för korta och fick annan källa. 80 ljud, 128/128 tyngre-är-djupare. Inte avlyssnat.
- **Ta bort alla favoriter:** smal och längst ner (`.row.danger` från föräldraläget vann på specificitet). CSS-ändringen hamnade i ljudcommiten `48d6c95`.
- **T. rex-meningen** (kort och tidslinje) betydde bara "T. rex levde senare". Nu: "Det är kortare tid mellan T. rex och oss än mellan T. rex och Stegosaurus."
- **Pteranodon:** tappen bakom höften (såg ut som en penis) borttagen av Codex i bild och målarbild, original i `img-src/v3/`.

### Granskning med fyra agenter, 2026-10-25 kväll

Buggjakt i webbläsare, kodgranskning, innehåll och språk, appbutiker och barn-UX. Rättat och live (`80587e7`, `3b27d9e`), verifierat i webbläsare:

- **Utmaningen** ritade över nästa vy om barnet tryckte i menyn inom 700 ms (fastnade, eller vinstskärmen över kortleken). Räknaren visade "/ 22" fast 32 ska vinnas. Med alla kort vunna "vanns" alltid T. rex, och med "Alla kort öppna" sa den "Du har vunnit alla". Nav-tryck på sidan som redan visas ritar nu om (vinstskärmen, sedan Utmaning, gjorde förut ingenting).
- **Scenen** fick en ny kopia vid bakåt eller omladdning av `#/scen/<id>`. På 360×640 låg brickan bakom menyn och verktygsraden ovanpå det nya djuret: verktygen sitter nu i scenens överkant, scenen krymper i stället för brickan.
- **Service workern** sparar varje fil under sin innehållshash och kopierar oförändrade filer från förra cachen. En deploy laddade förut ner alla 262 filer (11 MB) på varje enhet; vid prov 2. `AbortSignal.timeout` (Safari 16) bytt mot `AbortController`, 5xx på sidan ger sparad kopia.
- **Ljud:** senaste trycket vinner (förut kunde ett långsamt ljud klippa ett nytt), högst 24 avkodade ljud i minnet.
- **Tidslinjen** öppnar på äldsta djuret (förut 650 px förbi Eoraptor), ritas om när en surfplatta vrids.
- **Övrigt:** långa namn i svarsknappar bryts (Parasaurolophus gick utanför 360 px), fisk räknas som kött i "Vad åt?", räknefrågan frågar "Hur många T. rex?" som bilden visar, dubbeltryck räknas inte som bekräftelse på "Ta bort alla favoriter", låsta favoriter visas som silhuett, fokus stannar på hjärtat, storleksbilden hoppar inte (CLS 0,44).
- **Innehåll:** ca 40 rättelser i fakta och språk, bl.a. Triceratops tänder klippte (malde inte), Brachiosaurus näsborrar, Archaeopteryx hade ingen näbb, inga kända Argentinosaurus-ägg, Baryonyx 126 till 122 milj. år, Protoceratops 85 kg (läten omgjorda), "för 68 till 66 miljoner år sedan", Quetzalcoatlus betyder fjäderklädd orm.

**Inte rättat, kräver Patrik** (står i BACKLOG under Appbutiker): Cloudflare Web Analytics laddar `static.cloudflareinsights.com/beacon.min.js` på live-sajten (verifierat 2026-10-25). Inga kakor, men tredjepartsanalys stoppar Apples Kids-kategori. Ändras i Cloudflare-zonen buildapp.se, som delas med andra projekt. Patrik tar det själv om det blir butiksappar. Källänken och integritetspolicyn är gjorda, se nedan.

### Natt 2026-10-25/26: resten av granskningen och designrunda

Live (`06db28a` till `65b5f59`), verifierat i Chromium mot `vite preview` på 390×844, 844×390, 667×375, 820×1180 och 1440×900:

- **Målarbilder:** tolv konturer gick ut i kanten (svansspetsar, nosar), omritade av Codex med marginal (`img-src/v3/line-edge/`). `make-outlines.py` beskär efter teckningens egen ram och jämför täthet, inte yta. Höga djur (Brachiosaurus, Quetzalcoatlus, Therizinosaurus) skrivs ut på stående A4, `print.ts` väljer; resten liggande. Prövat som PDF, en sida var.
- **Föräldraspärr:** källänken öppnas efter en multiplikationsfråga (6 till 9) i en `<dialog>`. **Integritetspolicy:** `public/integritet.html` (sv/en), länkad från föräldraläget, nämner Cloudflare-räkningen på webbversionen.
- **Övrigt:** sidtiteln följer språket, manifest med `id`, `categories`, `orientation: any`. Tio dubblettfakta utbytta. Fokus följer med till nästa kort med tangentbord, `storage`-händelsen synkar två öppna kopior, ResizeObserver kopplas bort.
- **Design** (tre granskningsagenter: visuellt, flöde, rörelse och layout):
  - Liggande telefon: menyn som list till vänster, kortet efter höjd (4:3), scenens fack i två kolumner bredvid, utmaningen utan scroll. Tidslinjen behåller minst fyra rader (tre får inte plats med 40 djur).
  - Surfplatta och dator: kortet 3:4 och centrerat, utmaningen centrerad (sjönk förut till botten), favoritrutnätet max 1100 px.
  - Utmaning: syntetiserade ljud (Web Audio, inga filer) för rätt (ett tonsteg högre per stjärna), fel och vinst; vibration på Android; fel knapp skakar; vrålet kommer med färgen; större skur och glöd; "En till" spelar nästa kort på samma nivå. Frågorna läses upp på nivå 3-5 och 6-7 (Piper, `prompt-*.mp3`, 10 klipp) med högtalarknapp. Stapel bredvid "8 / 32".
  - Rörelse: nästa kort glider fram, kastkurvan behåller fingrets fart, vyer tonar över (View Transitions), alla knappar ger efter vid tryck. Scroll nollställs mellan vyer (detaljvyn öppnade förut halvvägs ner).
  - Scenen: verktygen som ikoner på ljus platta, nya djur sprids från mitten i stället för samma punkt.
- **Beslut tagna utan Patrik:** spärren som multiplikation; kortlekens ordning orörd (öppna först); vänsterpilen på hoppa över-knappen behålls (samma håll som svepet).
- **Inte verifierat:** riktig telefon (vibration, `:active` i iOS Safari, View Transitions i Safari), skrivare, ljuden och uppläsningen avlyssnade.

### 2026-10-26: Dagens ägg, kortleksordning, föräldrasammanfattning

- **Dagens ägg** (Patriks idé): ett ägg uppe till vänster på kortleken när det finns en unge att kläcka. Tre tryck knäcker det (spricka, knäckljud, vibration), en unge till ett av de öppna korten kommer ut med ett faktum och flyttar in på kortet: liten bild nere till höger på framsidan och i detaljvyn, faktat under "Ungen" på baksidan. Tryck på ungen piper. Ett ägg per lokalt datum (`state.eggDay`); ägget räknas som använt först vid tredje trycket. Inget ägg om inget öppet kort har en okläckt unge.
- **Tolv ungar:** de åtta startkorten plus Maiasaura, Protoceratops, Parasaurolophus och Oviraptor. Målade av Codex (`img-src/BRIEF-baby.md`, vuxenbilden som referens), konverterade med `convert-art.py baby/<id>` till 480 px. Fakta granskade av en agent mot källor, sju omformulerade (`docs/research/babies.md`). Havsreptilerna får aldrig ägg (födde levande, testat).
- **Kortleken:** bara de tre nästa att vinna ligger i leken, varvade med öppna kort (`deckOrder`). Nästa att vinna = kort med unge först, sedan katalogordning. Utmaningen utan valt kort tar nästa i tur i stället för slump.
- **Föräldraläget:** sammanfattning överst (vunna kort och kläckta ungar med stapel, favoriter, tre senast vunna).
- **Ikon:** Dinodeck har egen ikon (buildapp.se:s hus är sajtens). 1024 px för App Store i `store/icon-1024.png`.
- **Beslut tagna utan Patrik:** ungen kommer bara till kort barnet redan har (ägget delar inte ut vinstkort); vilken unge slumpas bland de möjliga; ägget ligger på kortleken, inte i menyn.
- **Inte verifierat:** riktig telefon (knäckljud, vibration), Protoceratops-ungens krage är nästan vuxen.
- **Visuell putsning** (agent i egen worktree, sammanslagen): faktaruta på kortets baksida och i detaljvyn, "Skriv ut och färglägg" är detaljvyns enda fyllda knapp, appikonen som märke i sidhuvudet, tidslinjens rader centrerade och perioderna som piller, korten bakom det översta lätt vridna, en radieskala (`--r-s` 8 till `--r-pill`), gamla CSS-lagret ihopslaget (712 till ca 650 rader, beräknade stilar jämförda före och efter). Ägget döljs när kortet är vänt (täckte namnet). Inga överflöden eller konsolfel på 390×844, 844×390, 667×375, 820×1180, 1440×900.
- **Ungarnas pip** (Patrik 2026-10-26): `peep()` i `src/sound.ts`, syntetiskt som klangerna. Två till fyra snabba "piip" som stiger och faller, mönstret bestämt av djurets id (samma unge låter alltid likadant), tonhöjden efter den vuxnas vikt (ca 1 700 Hz för Brachiosaurus, ca 3 300 Hz för Velociraptor). Piper när ungen kläcks och när man trycker på den. Inte avlyssnat av människa.
- **Hjärtknappen på kortleken** är ifylld när översta kortet redan är favorit (`fillDeck`, `aria-pressed`). Provat genom tolv kort.
- **Remote med kontonamn:** `origin` är `https://Elwyndaz@github.com/buildapp-se/dinodeck.git`, så push fungerar oavsett vilket gh-konto som är aktivt (fackligastudier-ui används av affisch och projekt).

### 2026-10-26: svenska frågorna med OmniVoice

- Räknefrågan heter nu "Hur många dinosaurier?" (Patrik: man ser knappt vilken art det är).
- Patrik jämförde ElevenLabs (Alice och Jessica), OmniVoice och Piper. Han valde OmniVoice utan referens i tempo 0,75 (`audio-src/omnivoice-ref.wav`). De fem svenska `prompt-*-sv.mp3` är gjorda med `tools/make-voice-sv.py`, med det valda klippet som referens. Alla fem transkriberades tillbaka ordagrant av KB-Whisper, och de har samma tempo som det valda klippet. Ingen har lyssnat på de färdiga klippen.
- Fälla: med `speed=0.75` kom två gånger ett helt tomt klipp. Längd per klipp (`duration`) och omförsök gav rätt alla fem.
- Namnen och engelskan stannar hos Piper. Patrik researchar talsyntes med en annan agent.
- Licens för Boson Higgs Audio 2 (OmniVoices tokenizer) läst i sin helhet: attributionsraderna finns i `public/licenser.txt`, länkade i föräldraläget. Utökad licens krävs först över 100 000 användare per år.
- ElevenLabs-prov kostade cirka 0,008 USD från OpenRouter-saldot.
