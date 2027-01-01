# Dinodeck på Google Play: krav, väg och kostnad

Läst 2027-01-01 på källornas egna sidor. Inget är byggt eller provat på en telefon. Radnummer gäller `main` (`3898b35`); arbetsgrenen ändrar `main.ts` och `style.css`, så sök på texten om raden inte stämmer.

## Kort svar

1. **Väg:** Capacitor 9 med `dist/` inbakat, byggt i GitHub Actions. Inget behöver installeras på datorn.
2. **Störst påverkan:** boken. Appen som ren hobby visar namn, land och e-post. Den som deklarerar sig som näringsidkare (trader) får **adress och telefonnummer visade för alla**, från 1 mars 2027.
3. **Tidsspärr:** 12 testare som är anslutna 14 dagar i sträck, sedan granskning (oftast högst 7 dagar).
4. **Ljud:** 90 ElevenLabs-klipp från gratisplanen måste göras om före bokreklam. Starter, 6 dollar per månad, räcker. Gamla klipp kan inte uppgraderas.
5. **Kod:** fyra saker måste ändras: service worker av, utskrift, spara fil, bakåtknapp.

## 1. Krav just nu

| Krav | Vad som gäller | Källa |
|---|---|---|
| Konto | 25 dollar en gång, minst 18 år. Giltig legitimation och kort i eget namn kan krävas, avgiften återbetalas inte om uppgifterna är ogiltiga. | [Kom igång](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) |
| Telefon | Privatkonto måste bekräfta en riktig Android-telefon (Android 10 eller senare, inte rootad) i appen Play Console. | [Enhetskontroll](https://support.google.com/googleplay/android-developer/answer/14316361?hl=en) |
| Sluten test | Privatkonton skapade efter 13 november 2023: minst 12 testare, anslutna minst 14 dagar i sträck. Därefter ansökan med frågor om test, app och beredskap. | [Testkrav](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) |
| Utvecklarverifiering | Gäller Android generellt: Brasilien, Indonesien, Singapore och Thailand sedan 30 september 2026, övriga världen under 2027. Appar som delas ut via Play registreras automatiskt. | [Översikt](https://developer.android.com/developer-verification), [guide](https://developer.android.com/developer-verification/guides) |
| Målnivå | Nya appar och uppdateringar: Android 16 (API 36) sedan 31 augusti 2026. Inget datum för 2027 står på sidan. Capacitors mall har 37. | [Målnivå](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) |
| Format | AAB krävs för nya appar. 36 MB är långt under gränserna (varning till användaren först över 200 MB). | [AAB](https://developer.android.com/guide/app-bundle), [storlek](https://support.google.com/googleplay/android-developer/answer/9859372?hl=en) |
| Datasäkerhet | Formuläret krävs även för appar som inte samlar in något, redan i sluten test. Data som stannar på enheten behöver inte anges. | [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) |
| Åldersmärkning | IARC-formulär i Play Console, annars tas appen bort. | [Content ratings](https://support.google.com/googleplay/android-developer/answer/9898843?hl=en) |
| Integritetspolicy | Länk i Play Console och policy i appen. `integritet.html` finns, men behöver en tydlig kontaktväg (se steg 3). | [User data](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en) |
| Butiksbilder | Ikon 512×512, reklambild 1024×500, 2 till 8 telefonbilder i PNG eller JPEG. Våra skärmbilder är WebP och måste konverteras. | [Bilder](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en) |

### Visas adressen?

| Läge | Visas på Google Play |
|---|---|
| Privatkonto, gratis, icke-näringsidkare | Juridiskt namn, land, utvecklarens e-post ([källa](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en)) |
| Privatkonto som tjänar pengar på Play ("monetize on Google Play") | Även full adress ([källa](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en)) |
| Privatkonto deklarerat som näringsidkare | Adress och telefonnummer, för användare överallt från 1 mars 2027 ([källa](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en)) |

- Nya konton måste deklarera status **direkt när kontot skapas**, befintliga senast 1 februari 2027. Deklarationen kan ändras senare. Fel deklaration kan leda till att kontot stängs ([källa](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en)).
- Google väger bland annat in avsikten att få betalt för apparna, till exempel köp eller annonser. En hobby är "unlikely to be a trader" ([källa](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en)).
- **Min tolkning:** utan bok och intäkter är icke-näringsidkare rimligt. När appen marknadsför en bok som ägaren tjänar på är näringsidkare det säkra svaret. Google ger inget besked i enskilda fall och hänvisar till jurist.
- Organisationskonto omfattas inte av 12-testarregeln, men kräver D-U-N-S-nummer (gratis) och visar alltid adress och telefon ([källa](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en)). Om en enskild firma godtas är inte kontrollerat.

## 2. Barnappar, länkar och boken

**Målgrupp:** välj 5 och yngre, 6 till 8 och 9 till 12. Inte vuxna, då blir det blandad målgrupp. Då gäller [Families-policyn](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en):

- Appen får inte bara vara en webbvy av en sajt utan ägarens tillstånd, eller främst driva affiliate-trafik. En inbakad app på egen sajt klarar ordalydelsen.
- Reklam-ID och behörigheten `AD_ID` är förbjudna, liksom plats. Alla SDK:er måste vara godkända för barnriktade tjänster. Vi behöver ingen analys: lägg inte till någon. Cloudflares skript finns bara på webbplatsen och följer inte med i `dist/`.
- Externa länkar är inte förbjudna, men får inte leda till innehåll som bryter mot Plays regler.
- Policyn kräver **inte** uttryckligen föräldraspärr för vanliga länkar. "Adult action" krävs för sociala funktioner. Spärren är alltså vårt eget skydd på Google Play, och bör behållas.

**Får appen visa boken? Ja, med villkor.**

- Families-reglerna om reklam omfattar "any other commercial content". Reklamen får inte ta hela skärmen, visas vid start, likna spelinnehåll eller använda känslomässig press ([källa](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en)).
- Play-betalning **får inte** användas för fysiska varor, och förbudet mot att länka till annan betalning undantar dem ([Payments](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en)). En tryckt bok på Amazon går alltså bra. En PDF-målarbok som säljs i appen är digital och omfattas av Play-betalning.
- Svensk lag: direkta köpuppmaningar till barn är alltid otillbörliga ([marknadsföringslagen](https://data.riksdagen.se/dokument/sfs-2008-486.html) 7 §, [direktivets bilaga I punkt 28](https://eur-lex.europa.eu/legal-content/SV/TXT/HTML/?uri=CELEX:32005L0029)), även att be barn övertala föräldrar. Reklam måste tydligt synas vara reklam (9 §).
- **Affiliatelänk: nej.** Amazon Associates utesluter webbplatser och appar som riktar sig till barn ([punkt f](https://affiliate-program.amazon.com/help/operating/policies)). Använd en vanlig produktlänk.
- "Innehåller annonser": Google nämner som ja-exempel små banderoller för egna **appar**. En egen fysisk bok nämns inte ([källa](https://support.google.com/googleplay/android-developer/answer/9859455?hl=en)). Svara ja om boken visas för barn, och fråga Google om den bara ligger i föräldraläget.

**Rekommenderad placering:** en rad i föräldraläget (håll kugghjulet i 3 sekunder), texten "Annons: vår målarbok i tryck, för dig som är vuxen", och sedan `parentGate()` före länken. Inget på kort, vinstskärm eller vid utskrift från barnets vyer. Första versionen släpps utan boken.

## 3. Capacitor eller TWA

| | Capacitor | TWA/Bubblewrap |
|---|---|---|
| Innehåll | Inbakat, fungerar utan nät från första start | Hämtas från webben i användarens webbläsare ([källa](https://developer.android.com/develop/ui/views/layout/webapps/trusted-web-activities)) |
| Analys | Ingen | Live-sajtens Cloudflare-skript följer med |
| Uppdatering | Ny version i butiken | Direkt när sajten ändras |
| Utskrift, spara fil | Kräver kod | Webbläsaren sköter det |
| Extra | Android-projekt i repot | `assetlinks.json` måste ligga på buildapp.se, i ett annat repo |

**Välj Capacitor.** Ett barnspel ska inte ladda ett analysskript, och första start ska fungera offline.

**Versioner:** `@capacitor/core`, `android` och `cli` 9.2.1, `@capacitor/app` 9.0.3 (npm i dag). Node 24 eller senare, Android Studio 2026.1.4 om man bygger lokalt, lägst Android 8 (API 26) ([miljö](https://capacitorjs.com/docs/getting-started/environment-setup), [uppgradering](https://capacitorjs.com/docs/updating/9-0)). Mallen: compile och target SDK 37, Android Gradle Plugin 9.4.1, Gradle 9.8.2, Java 21 i Capacitors källkod (läst i npm-paketen).

### Vad appen använder och vad som måste ändras

| Del | Var i `src/` | På Android | Ändring |
|---|---|---|---|
| Service worker | `main.ts:748` | Capacitor stödjer den, men den sparar hela appen (36 MB) en gång till och kan blanda gammal och ny version | **Måste:** registrera inte när `Capacitor.isNativePlatform()` är sant |
| Utskrift | `print.ts:41` | "You cannot use JavaScript in a HTML document to trigger printing" ([Android](https://developer.android.com/training/printing/html-docs)) | **Måste:** liten egen plugin, se nedan |
| Spara fil | `parentView.ts:175-180` | Capacitor har ingen nedladdningshanterare i källkoden, så `<a download>` med blob gör troligen ingenting | **Måste:** i appen, skriv filen med `@capacitor/filesystem` (cache) och öppna `@capacitor/share` |
| Läs in fil | `parentView.ts:108` | Capacitors `onShowFileChooser` öppnar filväljaren | Ingen, men prova att `.json` går att välja |
| Bakåtknapp | `main.ts:775-776` (`hashchange`) | Kärnan hanterar den inte. `@capacitor/app` går bakåt i historiken | **Måste:** installera `@capacitor/app` och lägg till lyssnare, se nedan |
| Kant till kant | `style.css:40, 261, 842, 846, 848`, `index.html:5` | Mallen slår på det. `viewport-fit=cover` finns, och äldre WebView får marginal av Capacitor ([SystemBars](https://capacitorjs.com/docs/apis/system-bars)) | Ingen väntad. Prova dialoger och liggande läge |
| Ljud | `sound.ts:12-13` | Web Audio. Capacitor tillåter dessutom ljud utan tryck | Ingen. Prova att uppläsning tystnar när appen läggs i bakgrunden |
| Källänk | `main.ts:826` (`window.open`) | Annan adress öppnas i webbläsaren enligt Capacitors kod | Ingen väntad. Prova |
| Integritet, licenser | `parentView.ts:114` | Öppnas i appen. `licenser.txt` har ingen tillbakalänk | Bakåtknappen räcker. Prova |
| Lagring | `state.ts:225, 250`, `paint.ts:124, 138` | `localStorage` ligger i appens egen data. Försvinner om appen avinstalleras eller adressen ändras | Ändra aldrig `androidScheme` eller `hostname` efter släpp. Spegling till `preferences` behövs inte nu |

**Webbens samling följer inte med till appen.** Den som vill flytta den använder "Spara samlingen som fil" och läser in filen i appen.

**Automatisk säkerhetskopia:** mallen har `allowBackup="true"`, och Android kopierar då appens filer till användarens Google-konto ([källa](https://developer.android.com/identity/data/autobackup)). Integritetstexten säger att inget skickas någonstans. Välj: sätt `false` (texten stämmer, samlingen dör med telefonen) eller behåll `true` och skriv om texten. Rekommendation: behåll `true` och skriv om, för barnets skull.

### Kod som behövs

```ts
// main.ts:748. Inte `'Capacitor' in window`: biblioteket skapar den variabeln även på webben, och då försvinner offline-läget där
if (import.meta.env.PROD && 'serviceWorker' in navigator && !Capacitor.isNativePlatform()) {

// main.ts, ny: stäng öppen dialog först, gå annars bakåt, lämna annars appen
App.addListener('backButton', ({ canGoBack }) => {
  const open = document.querySelector<HTMLDialogElement>('dialog[open]');
  if (open) open.close(); else if (canGoBack) history.back(); else void App.exitApp();
});
```

```java
// PrintPlugin.java, registreras med registerPlugin(PrintPlugin.class) före super.onCreate i MainActivity
@CapacitorPlugin(name = "Print")
public class PrintPlugin extends Plugin {
  @PluginMethod public void print(PluginCall call) {
    getActivity().runOnUiThread(() -> {
      PrintManager pm = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
      pm.print("Dinodeck", getBridge().getWebView().createPrintDocumentAdapter("Dinodeck"),
        new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4.asLandscape()).build());
      call.resolve();
    });
  }
}
```

`print.ts:41` anropar pluginen i appen och `window.print()` på webben. **Risk:** Android säger att liggande format i CSS inte stöds vid WebView-utskrift ([källa](https://developer.android.com/training/printing/html-docs)). `style.css:902-903` bygger på det, och höga djur vill ha stående. Koden ovan är inte kompilerad: prova ett brett djur, Brachiosaurus och flera blad.

## 4. Bygga i GitHub Actions

**Ja.** `ubuntu-latest` är nu Ubuntu 26.04 med Android SDK 37, build-tools 37.0.0, Node 24.24.0 och Java 21 ([avbild](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Readme.md)). Java 25 är förvald, så sätt `JAVA_HOME=$JAVA_HOME_21_X64`. Repot är publikt och vanliga körningar är då gratis ([fakturering](https://docs.github.com/en/billing/concepts/product-billing/github-actions)).

1. På en gren: npm-paketen, `npx cap add android`, checka in `android/`. Det kopierar en mall och kräver ingen Android SDK.
2. Nytt arbetsflöde, bara `workflow_dispatch`: `npm ci`, `npm test`, `npm run build`, `npx cap sync android`, `./gradlew bundleRelease`, signera med `jarsigner`, ladda upp AAB-filen som artefakt.
3. `versionCode` måste öka varje gång: använd `github.run_number`.

**Signering:** låt Google skapa och förvara appnyckeln (Play App Signing, förvalt för nya appar). Vi har bara en uppladdningsnyckel, som Google kan återställa om den tappas bort ([källa](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en)). Nyckeln och lösenordet läggs som hemligheter i en skyddad GitHub-miljö som kräver godkännande, aldrig i repot, plus en kopia i lösenordshanteraren. Java saknas på datorn, men nyckeln kan skapas med `openssl` som redan finns (PKCS12, RSA 2048 eller mer). Första uppladdningen görs för hand i Play Console.

## 5. Ljudlicensen

- CONTEXT stämmer för dagens app. Gratisplanen får bara användas icke-kommersiellt ([villkor för EES](https://elevenlabs.io/terms-of-use-eu)).
- **Med bokreklam: räkna med nej.** Hjälpsidan säger "cannot be used for any commercial purpose" ([källa](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform)). Villkoren definierar inte vår situation exakt, så det är min tolkning, men en app som säljer ägarens bok är svår att kalla icke-kommersiell. Om ägaren deklarerar sig som näringsidkare motsäger det dessutom hela argumentet.
- **Uppgradering:** nej. "Content created outside of a paid subscription (before or after) cannot be used commercially." Klipp gjorda under betald tid får användas kommersiellt även efter uppsägning ([källa](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform)).
- **Redan i dag:** gratisplanen kräver "elevenlabs.io" eller "11.ai" **i titeln** vid publicering ([källa](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform)). Vi har det i föräldraläget, integritetssidan och `licenser.txt`. Om det räcker är oklart. Nya klipp från betalplanen före Play-släppet löser även det.
- **Pris:** Starter 6 dollar per månad plus skatt, 30 000 krediter, kommersiell licens. Första månaden 1 dollar just nu, erbjudandet går ut 12 januari ([priser](https://elevenlabs.io/pricing)).

| Klipp att göra om | Antal | Längd | Krediter, ett utkast | Som förra gången |
|---|---|---|---|---|
| Filmvrål (`audio-src/elevenlabs-roars`) | 40 | 3 s | 1 320 | 3 960 (3 utkast) |
| Söta vrål (`public/audio/cute`) | 50 | 2 s | 1 100 | 2 200 (2 utkast) |
| **Summa** | **90** | 220 s | **2 420** | **6 160** |

Räknat med 11 krediter per sekund, siffran i `tools/try-elevenlabs.py`. ElevenLabs sida anger nu 0,12 dollar per minut och 150 ljudeffekter i Starter ([API-priser](https://elevenlabs.io/pricing/api)), vilket inte räcker till de 220 utkasten men väl till 90. En månad bör alltså räcka för minst ett utkast per klipp. Övriga 30 filmvrål, alla läten (CC0) och rösterna (Piper, OmniVoice) berörs inte enligt CONTEXT. De 20 djur som saknar sött vrål kan göras samtidigt (440 krediter per utkast). Gratis alternativ: `make-sounds.py` har CC0-recept för filmvrålen, men Patrik valde bort det ljudet.

## Steg

**[ÄGAREN]** = kan bara göras av Patrik. Övrigt gör en agent.

1. **[ÄGAREN]** Bestäm: släpp först som ren hobby utan bok, eller som näringsidkare med synlig adress och telefon.
2. Kodändringarna i avsnitt 3, på en gren, med prov på webben så att den inte påverkas.
3. Uppdatera `integritet.html`: kontaktadress, appversionen, säkerhetskopian.
4. Arbetsflödet, testbygge utan signering.
5. **[ÄGAREN]** Ja till att skapa uppladdningsnyckeln. Agenten skapar den, ägaren sparar kopian.
6. **[ÄGAREN]** Skapa kontot: 25 dollar, legitimation, villkor, näringsidkarstatus, telefonkontroll. Använd en e-postadress som får synas publikt.
7. **[ÄGAREN]** Samla minst 12 testare med Android, helst 15 till 20 eftersom avhopp nollställer deras dagar.
8. Butikstext på svenska och engelska, reklambild 1024×500, skärmbilder i PNG.
9. Förbered svaren till formulären (datasäkerhet, IARC, målgrupp, annonser). **[ÄGAREN]** skickar in dem, de är försäkringar.
10. Prova på en riktig telefon: utskrift, spara och läs in, bakåt, dialoger, liggande, ljud, flygplansläge, uppdatering med behållen samling.
11. Sluten test i 14 dagar, samla synpunkter skriftligt. **[ÄGAREN]** ansöker sedan om produktion.
12. Före boken: **[ÄGAREN]** betalar Starter en månad och väljer vrål, agenten gör om 90 klipp, **[ÄGAREN]** ändrar status till näringsidkare. Först därefter läggs bokraden in.

## Verifierat och inte verifierat

**Verifierat** (källans text eller kod läst i dag): avgift, testkrav, målnivå, trader-datum, vad som visas publikt, Families-texten, betalning för fysiska varor, Amazons barnregel, Capacitors versioner och källkod, byggmiljön, ElevenLabs villkor och pris, antal klipp och deras längd.

**Inte verifierat:** allt som kräver en telefon (raderna med "prova" och "troligen"), att bygget går igenom, om egen bokreklam ska märkas "innehåller annonser", om bokreklam utanför Play räknas som att tjäna pengar "på Google Play", om postbox godtas som adress, om enskild firma kan få organisationskonto, aktuell kreditkostnad per ljud, datum för nästa målnivå.
