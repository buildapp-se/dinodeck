# Dinodeck: kontext

Dinosauriekort för barn 3 till 10 år, som också ska hålla som litet uppslagsverk. Syskon till Sipdeck (`C:\dev\sipdeck`): samma kortlek med svep och vändning, annat innehåll.

## Låsta beslut (grillning 2026-10-03)

| Område | Beslut |
|---|---|
| Publik | Byggs som publik: inga konton, ingen persondata, inga annonser. Lanseras tyst. |
| Sparande | Bara `localStorage` (nyckel `dinodeck`, målningarna i `dinodeck-paint`). Ingen backend, ingen Cloudflare. Efter varje vinst ber appen webbläsaren behålla lagringen (`navigator.storage.persist()`), och föräldraläget kan spara samlingen som en fil och läsa in den igen (2026-12-03). |
| Språk | Svenska och engelska från start. Varje text i katalogen är `{ sv, en }`. |
| Ålder | 3 till 10 år. Kort barntext överst, längre text under. Uppläsning av texter är v2. |
| Urval | 70 djur (30 från start, 10 tillagda 2026-10-25, 10 tillagda 2026-10-29 och 20 tillagda 2026-12-22, underlag i `docs/research/batch-3.md`, `batch-4.md`, `batch-5a.md` och `batch-5b.md`). Flygödlor och havsreptiler är med, märkta "inte en dinosaurie". |
| Låsning | 8 startkort öppna, 62 vinns i utmaningar. Låsta kort visas som silhuett med "Vinn mig". Föräldraläge kan låsa upp allt. Kortleken visar bara de tre nästa att vinna, varvade med öppna kort (2026-10-26). |
| Dagens ägg | Ett ägg per dag (lokalt datum) kläcker en unge till ett kort barnet redan har; ungen syns på kortet med ett faktum. Ingen streak, missad dag kostar inget. Havsreptiler får inget ägg (födde levande). Kort med unge vinns först. (Patrik 2026-10-26) |
| Bläddring | Som Tinder: höger = favorit, vänster = nästa. Inget kort försvinner, det läggs sist. Tryck på djuret ger vrål, tryck på resten av kortet eller vändknappen vänder. Med ljudet av vänder även tryck på djuret. |
| Scen | Bara öppna eller vunna djur. Tre bakgrunder (trias, jura, krita). Flytta och ändra storlek. Sparas lokalt. Djuren lever (2026-12-29): de strövar korta bitar kring sin plats, och ett tryck ger vrål medan de andra vänder sig dit och hoppar till, ingen flyr. Knappen "Ställ ut" på varje öppet kort och i detaljvyn skickar dit djuret (det målade om det finns), högst en kopia den vägen. En tom scen får besök av två av barnets egna landdjur, som stannar. Strövandet ritas bara, det sparas aldrig. Högst 20 djur: kommer ett till går det som stått där längst ut, och scenen säger vem (Patrik 2026-12-29). |
| Mata i scenen | Tre runda knappar i scenen: kött, växter, fisk (2026-12-29). Ett tryck räcker, det går också att dra. Närmaste djur som äter det går dit av sig självt, tar tre tuggor, hoppar och vrålar. Äter ingen i scenen det kommer ett av barnets egna öppna djur in från kanten och stannar. Kortets kost avgör (`eats` i `src/feed.ts`): allätare får bara växter, köttätare i havet får fisk. Ingen hunger, inga ledsna djur, ingen tid. Maten sparas aldrig. |
| Samling | Fliken Favoriter heter Samling (2026-12-03): alla djur i ett rutnät, låsta som silhuett som leder till utmaningen, räknare, sökfält och knappar för favoriter, djurgrupp, period och kost. Adressen är kvar (`#/favoriter`). |
| Måla | Barnet målar djurets linjeteckning med fingret i appen (2026-12-29, `#/mala/<id>`), och "Klar" ställer det målade djuret i scenen. Bara där: kort, silhuetter, utmaningar, storleksjämförelsen och utskrifterna behåller sina vanliga bilder. Bara öppna kort. Målningen sparas som streck, inte som bild, i en egen nyckel (`dinodeck-paint`), en målning per djur. |
| Tidslinje | Vågrät remsa trias, jura, krita, djuren där de levde, "idag"-märke. Tryck öppnar kortet. |
| Utmaningar | Fem typer: para silhuett, matte, faktafråga från kortet, gräv fram djuret (bara 3 till 5 år, tillagd 2026-12-03: stenen över en linjeteckning skrapas bort, sedan väljs rätt djur av tre öppna kort), och plus med figurer (bara 3 till 5 år, tillagd 2026-12-06: två grupper dinosaurier med ett plustecken emellan, summan högst 5, hälften av räknefrågorna; barnet kan räkna en i taget men ser grupperna). Plus med siffror ligger kvar på 6 till 7 år. Nivåer 3 till 5, 6 till 7, 8 till 10, vald med tre knappar vid varje start. 5 rätt vinner ett kort. Fel ger "försök igen", inget straff. En påbörjad omgång sparas: stjärnorna syns på åldersknappen och samma ålder fortsätter (Patrik 2026-12-29). |
| Profiler | En gemensam samling per enhet. Inga profiler. |
| Föräldraläge | Lås upp allt, nollställ, språk, ljud av, söt stil, speltid (av, 10, 20 eller 30 minuter, sedan sover dinosaurierna resten av dagen tills kugghjulet hålls in), spara och läs in samlingen som fil. Öppnas med 3 sekunders tryck på kugghjulet uppe till höger. Språkbytet finns bara här. |
| Ljud | Två per djur: filmvrål när man trycker på djuret, och "så här tror forskare att den lät" på baksidan. Byggs av fria inspelningar av nutida djur, pitchade efter kroppsvikt. Bara CC0 eller public domain, antecknat per källfil i `audio-src/sources.json`. Parasaurolophus läte är ett syntetiskt horn. **Undantag från 2026-10-27:** filmvrålet ska låta kul, spännande och farligt som i Jurassic Park, och får därför komma från ElevenLabs Sound Effects (utkast via `tools/try-elevenlabs.py`, Patriks val i `audio-src/elevenlabs-roars/<id>.mp3`). Gratisplanen: Dinodeck räknas som icke-kommersiellt (gratis, ingen reklam, inga intäkter) och vrålen krediteras elevenlabs.io i föräldraläget, integritetssidan och `licenser.txt`. Släpps appen kommersiellt måste vrålen göras om på en betalplan, gamla gratisljud kan inte uppgraderas. Lager av flera djur i ett vrål är tillåtna när de smälter ihop till ett djur. Lätet på baksidan förblir CC0. |
| Uttal | Färdiga ljudklipp, 40 namn × 2 språk. Ingen tjänst och inget konto: Piper körs lokalt med rösterna `sv_SE-nst` (CC0) och `en_GB-cori` (public domain). Klippen får publiceras utan källhänvisning. Uttalet skrivs som fonetisk skrift i `tools/make-names.py`, inte som text. Samma verktyg gör de fem upplästa utmaningsfrågorna på engelska (`prompt-*-en.mp3`). De svenska frågorna läser OmniVoice, också lokalt (`tools/make-voice-sv.py`, i WSL). Patrik valde rösten på gehör 2026-10-26, eftersom Pipers svenska lät dålig. OmniVoice tar ingen fonetisk skrift. Patrik ville ändå ha kortets röst på namnen (2026-10-27): 29 av 40 svenska namn läses nu av OmniVoice (21 i första omgången, 8 efter fler tagningar 2026-10-28), de utkast som Gemini godkände i alla tre lyssningar (`OMNI` i `tools/make-names.py`, utkast från `tools/make-names-sv-omni.py`, kontroll `tools/check-read.py --names`). Övriga svenska namn och alla engelska stannar hos Piper. Kontrollen är lika sträng mot Pipers klipp (23 av 40). Dess tokenizer kräver en attributionsrad, som finns i `public/licenser.txt` och länkas från föräldraläget. Rätt-, fel- och vinstljuden syntetiseras i `src/sound.ts` (`chime`), inga filer. |
| Fakta | Varje kort har källa i datat. Osäkert (färg, läte, fjädrar) skrivs som "forskare tror". Patrik stickprovar. |
| Bilder | En frilagd bild per djur. Används på kort, i scen och som silhuett (silhuetten görs i CSS). |
| Bildstil | Patrik valde `03-gouache-picturebook` ur stilrunda 1 (2026-10-03): detaljerad, naturtrogen bilderboksmålning. Referensbilder för teckningen är T. rex och Velociraptor. **Färg (Patrik 2026-10-03): variation mellan djuren är huvudregeln**, historiskt rätt är bra men inte nödvändigt. Den första uppsättningen blev orange och ockra rakt igenom och färgades om: varje djur har en egen palett (brunt, grått, blågrått, grönt, svart, vitt, med färg på kammar, kragar och plattor), som utgår från `docs/research/dinosaur-colour.md` avsnitt 6. Teckningen ändras inte vid omfärgning, så silhuetterna ligger fast. En alternativ "söt" stil som går att välja i appen ligger i backloggen, mycket senare. |
| Söt stil | Val i föräldraläget (2026-10-28): leksaksfigurer i stilen `r2-f-vinyl-toy` och söta vrål från ElevenLabs (samma licensvillkor som filmvrålen) för varje djur. Storleksjämförelsen och målarbilderna visar alltid målningen, eftersom de ska visa djurets riktiga form. Ett nytt djur kräver söt bild och sött vrål (`cute.test.ts`). |
| Stack | Vite + TypeScript `strict`, inget ramverk. Tester med `node --test`. |
| Host | GitHub Pages, `buildapp.se/dinodeck/`, repo `buildapp-se/dinodeck`. Bara den hosten. |
| Storlek | Detaljvyn visar djuret som silhuett bredvid ett barn på 1,2 m, i samma skala. Djuret skalas efter höjd (`heightM`), inte längd: bilderna är målade snett framifrån. |
| Offline | Ja, service worker som sparar app, data, bilder och ljud. Själva sidan hämtas från nätet först, så en ny version syns vid nästa laddning. Inget tillägg, egen `src/sw.js`. |

## Ordlista

- **Startkort:** de 8 djur som är öppna från början (`starter: true` i `src/dinos.ts`).
- **Vunnet kort:** ett av de 62 övriga, upplåst genom en utmaning.
- **Frilagd bild:** djuret utan bakgrund (genomskinlig), `public/img/<id>.webp`.
- **Stilrunda:** samma två djur (T. rex, Velociraptor) ritade i flera stilar för jämförelse. Ligger i `img-src/style-round/`, som inte checkas in.

## Från Sipdeck, värt att minnas

- Subpath-host kräver relativa sökvägar överallt (`base: './'` i `vite.config.ts`).
- Svep: klassen för vändning sätts på det levande elementet, och ett kort som flyger iväg får aldrig ritas om.
- `touch-action: pan-y` ska sitta på själva scrollbehållaren.
- `img-src/` är gitignorerad: källbilderna finns bara på den här datorn.

## Audits
- OWASP Top 10: 2026-12-23, pass, Claude read all of `src/`, `tools/`, the service worker and `deploy.yml`; 0 high, 0 medium. Injection: every id from storage or a save file is checked against the catalogue, a save file with HTML in every field ran nothing (Chromium, local build). Integrity: save file checked before it replaces anything, Actions pinned by hash. Components: npm audit 0. Secrets: pattern search of tracked files, none; tools read keys from the environment. Not applicable: accounts, server, database. No CSP (GitHub Pages sends none), not probed live
- Mutation: 2026-12-23, warn, Stryker (command runner, each file's own test): timeline 100,00 %, text 100,00 %, challenge 96,86 % (the add and dig questions came after the 98,48 % of 2026-10-27), collection 96,43 % (first run). Unchanged since 2026-11-24: babies, scale, cute 100,00 %, state 94,80 % (9 equivalent), picture 100,00 %, print 97,50 %, sceneView 6,31 % (the 297 survivors are `renderScene`, DOM code that `node --test` cannot run without a DOM library: the reason for warn)
- UX: 2026-11-24, pass, 7 of 7 script checks pass on all five tabs (local `vite preview` of the build, --interact), screenshot review phone and desktop (deck, card back, challenge with a wrong answer, scene, timeline, empty favourites): no open finding (2026-10-27: pass, 7 of 7). Second pass same day: tab changes faster than a view transition threw an uncaught "Transition was skipped" on every rapid change (live, Chromium); fixed
- WCAG 2.2 AA: 2026-11-25, pass, axe 4.14.0 (wcag2a/aa, 21, 22aa, best-practice) 0 violations on buildapp.se/dinodeck, all five tabs, a detail page and `integritet.html`, at 390 and 1440 px (before: level buttons label-content-name-mismatch 3, `.stage` aria-allowed-attr 1, `integritet.html` landmark-one-main 1 and region 17). Keyboard pass 2026-10-27 on all five tabs: every control reached, focus visible (the card's ring sits on `.face`)
- Speed: 2026-11-25, warn, live, Playwright with Lighthouse Slow 4G and 4x CPU at 390 px, cold cache, service worker off: LCP 1,2 to 3,0 s on every view except the scene (6,3 s, was 9,0 s; 1 112 kB, was 1 620 kB); timeline 3 952 to 506 kB; CLS at most 0,033 everywhere. Hashed `assets/` get `max-age=14400` (4 h) from GitHub Pages behind Cloudflare, not immutable
- Lighthouse: 2026-10-27, pass, mobile: performance 92, a11y 100, best practices 100, SEO 100
- Markup: 2026-10-27, pass, W3C 0 errors, 0 warnings, 0 broken links on buildapp.se/dinodeck
- Headers: 2026-10-27, pass, 6 of 6 on buildapp.se/dinodeck, Observatory B+ on buildapp.se
- TLS: 2026-10-27, pass, SSL Labs A+ on all four buildapp.se endpoints (GitHub Pages)
- OG image: 2026-10-27, pass, 1200x630 PNG, https://buildapp.se/dinodeck/og.png, checked by eye
- Search Console: 2026-10-27, warn, /dinodeck/ is in the buildapp.se sitemap but unknown to Google (URL inspection 2026-10-27); sitemap resubmitted 14:00
- Git history: 2026-10-27, warn, public repo; no names of children or third parties in any commit, but the author email patz.lofgren@gmail.com is on 31 older commits (the 57 newer use the GitHub noreply address) and the first name Patrik appears in docs (owner, deliberate); cleaning the email needs a history rewrite, not done
- npm audit: 2026-12-23, pass, 0 vulnerabilities (dev chain included), vite 8.4.5
- Secrets (automated): 2026-10-06, pass, 2 targets; 0 failed, 0 blocked; evidence C:/dev/aifabriken/.runs/audits/2026-10-06-batch-b/dinodeck.json
- Database: 2026-10-25, none, localStorage
- Actions: 2026-10-26, pass, zizmor 0 high, 0 medium, 0 low
- ZAP baseline: 2026-10-27, n/a, static site on GitHub Pages with no server, cookies or forms; headers, TLS and markup are covered by their own columns, so a passive ZAP scan would repeat them
- Dependabot: 2026-10-30, pass, 0 open alerts
- internet.nl: 2026-12-23, warn, buildapp.se web 73 % (https://internet.nl/site/buildapp.se/4522957/): DNSSEC missing, HSTS shorter than 1 year, weak cipher suites and key-exchange hash accepted, no CAA. All of it is set in the shared Cloudflare zone, nothing in this repo
