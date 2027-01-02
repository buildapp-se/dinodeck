import './style.css';
import { attachDrag, flyOff, keyMove, type DragHandlers } from './deck.ts';
import { onAnimal } from './picture.ts';
import { icon } from './icons.ts';
import { CHILD_ASPECT, CHILD_M, pxPerMetre, scaleH } from './scale.ts';
import { factPic } from './factPics.ts';
import { PERSON, drawRow, lengthRow } from './compare.ts';
import { CLOSER } from './closer.ts';
import { drawMeal, mealOf } from './meals.ts';
import { soundPic } from './soundPics.ts';
import { SIZE_NOTE, sourcesOf, type Part } from './sources.ts';
import { SWATCHES } from './swatches.ts';
import { sideOf, sideSrc } from './side.ts';
import { PLACES, onMap } from './places.ts';
import { related } from './kin.ts';
import { BOUNDS, START_MYA, midMya } from './timeline.ts';
import { dinoSheet, printSheet, sceneSheet } from './print.ts';
import { renderBath } from './bathView.ts';
import { chime, hush, peep, play, playLines, quiet, stretch, wakeSound } from './sound.ts';
import { DINOS } from './catalog.ts';
import READ_EN from './read-en.json';
import READ_SV from './read-sv.json';
import { BABIES, eggChoices } from './babies.ts';
import { shuffle } from './challenge.ts';
import { burstHtml, paradeHtml, renderLevelPicker } from './challengeView.ts';
import type { Level } from './challenge.ts';
import { newGate, tryGate } from './gate.ts';
import { attachHold, renderParent } from './parentView.ts';
import { canRun } from './run.ts';
import { nextToRun } from './charms.ts';
import { renderRun, type GameContext } from './runView.ts';
import { renderScene } from './sceneView.ts';
import { PAINT_KEY, paintStore } from './paint.ts';
import { renderPaint, showPainted } from './paintView.ts';
import { MOON, sleeper } from './after.ts';
import { renderTorch } from './torchView.ts';
import { renderTimeline } from './timelineView.ts';
import type { Diet, Dino, Group, Lang, Period } from './dinos.ts';
import { KEY, NO_GAMES, addPlay, advance, deckOrder, loadState, markSeen, parseState, resetCollection, restoreInto, sameDay, bedtime, IDLE_MS, minutesLeft, onlyPlayed, practise, timeUp, updateState, wonThisWeek, toggleFavorite, type Games } from './state.ts';
import { artSrc, babySrc, clueHtml, roarSrc } from './cute.ts';
import { capital, colourNote, dietName, groupName, groupNote, heavyRow, metres, pageText, periodName, softName, t, when, type PageKey, type UiKey } from './text.ts';
import { DIETS, GROUPS, PERIODS, filterDinos, nearest, mineFirst, type Filter } from './collection.ts';

const ids = DINOS.map((d) => d.id);
const byId = new Map(DINOS.map((d) => [d.id, d]));
const state = loadState(ids, navigator.language.startsWith('sv') ? 'sv' : 'en');
const paintings = paintStore(ids);
/** Every save goes through here: what the app open in another tab has saved is kept. */
const update = (change: () => void): void => updateState(state, ids, change);
const markOnboarded = (): void => { if (!state.onboarded) update(() => { state.onboarded = true; }); };
const lang = (): Lang => state.lang;

const isOpen = (d: Dino): boolean => d.starter || state.unlockAll || state.won.includes(d.id);
/** Won, and not looked at yet: neither turned over in the deck nor opened from the collection. */
const isNew = (id: string | undefined): boolean => !!id && state.won.includes(id) && !state.seen.includes(id);
const notWon = (d: Dino): boolean => !d.starter && !state.won.includes(d.id);
/** The cards the child has, the first ones included: the one count shown everywhere. "All cards open" does not change it. */
const collected = (won: readonly string[] = state.won): number => DINOS.filter((d) => d.starter || won.includes(d.id)).length;
/** The cards still to win, the next one first: most children go for whichever card comes next. Cards with a baby to hatch come first. */
const toWin = (): Dino[] => [...DINOS.filter((d) => notWon(d) && d.id in BABIES), ...DINOS.filter((d) => notWon(d) && !(d.id in BABIES))];
const today = (): string => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD in local time

const freshQueue = (): string[] =>
  deckOrder(shuffle(Math.random, DINOS.filter(isOpen)).map((d) => d.id), toWin().filter((d) => !isOpen(d)).map((d) => d.id));
let queue: string[] = [];
let queueFor = '';
const openCards = (): string => JSON.stringify([state.won, state.unlockAll]);
/** Deals the deck anew, with `top` first if it is still in it. */
function deal(top?: string): void {
  const fresh = freshQueue();
  queue = top && fresh.includes(top) ? [top, ...fresh.filter((id) => id !== top)] : fresh;
  queueFor = openCards();
}
deal();

// A missing picture is normal until the art exists: drop the <img>, the placeholder behind it stays.
document.addEventListener('error', (e) => { if (e.target instanceof HTMLImageElement) e.target.remove(); }, true);

// Where "back" on a card leads: the list the child came from.
let backTo = '#/favoriter';
// The same for the paint, run and bath views: the deck, the card's own page, or the collection.
let paintFrom = '#/';

const view = document.querySelector<HTMLElement>('#view')!;
const nav = document.querySelector<HTMLElement>('#nav')!;
const parentBtn = document.querySelector<HTMLButtonElement>('#parent')!;
// Set by the three-second press, so typing the address is not a way in.
let parentOpen = false;

/** Where the animal stands on its card: the desert for those found in old dunes (Djadokhta and Candeleros), under water for swimmers, else its period. */
const DESERT = ['velociraptor', 'protoceratops', 'oviraptor', 'jakapil'];
const landOf = (d: Dino): string => d.group === 'marine' || d.id === 'hesperornis' ? 'sea' : DESERT.includes(d.id) ? 'desert' : d.period;

/** `withBaby`: the hatched baby stands beside the adult (open cards and the detail view only, never a silhouette). */
function artHtml(d: Dino, withBaby = false): string {
  const baby = withBaby && state.hatched.includes(d.id) ? `<img class="baby" src="${babySrc(d.id, state.cute)}" alt="${t(lang(), 'baby')}">` : '';
  // The placeholder sits behind the image and stays if the image is missing (offline before it came, say).
  // A picture icon, not a padlock: the card may well be open.
  return `<div class="art" data-land="${landOf(d)}"${d.group === 'pterosaur' ? ' data-flies' : ''}><span class="art-missing" aria-hidden="true">${icon('scene')}</span><img src="${artSrc(d.id, state.cute)}" alt="" decoding="async">${baby}</div>`;
}

/** The way from a card to the scene: the child's own painting of the animal goes there when there is one. */
const sceneLink = (d: Dino): string => `#/scen/${d.id}${paintings.of(d.id).length ? '/min' : ''}`;

/** The animal painted from the side beside a child, and under it a tape and a row of things a child knows, both exactly as long as the animal. All one scale, set by fitScale once it is in the page. */
function scaleHtml(d: Dino): string {
  const l = lang();
  return `
    <section class="pic-size">
      <h3>${t(l, 'howBig')}</h3>
      <div class="scale" aria-hidden="true">
        <div class="scale-in">
          <div class="scale-pair"><img class="scale-dino" src="${sideSrc(d.id)}" alt=""><svg class="scale-child" viewBox="0 0 30 100">${PERSON}</svg></div>
          <div class="tape"><b>${metres(l, d.lengthM)}</b></div>
          <div class="scale-row">${drawRow(lengthRow(d.lengthM))}</div>
        </div>
      </div>
      <p>${own(d, 'size')} <span class="small">${t(l, 'childIs')} ${metres(l, CHILD_M)}.</span></p>
    </section>`;
}
/** A text the page puts together itself, with its read-aloud button when there is a clip. */
const own = (d: Dino, key: PageKey): string => readable(lang(), d, key, pageText(lang(), d, key));

/** The animal, the tape and the row under it get one and the same width, the animal's length; the child is at the same scale. */
function fitScale(root: ParentNode, d: Dino): void {
  const box = root.querySelector<HTMLElement>('.scale');
  if (!box) return;
  const part = <E extends HTMLElement | SVGElement>(name: string): E => box.querySelector<E>(name)!;
  const highM = d.lengthM * sideOf(d).h;
  const { thing, count } = lengthRow(d.lengthM);
  const rowM = ((d.lengthM / count) * thing.box[1]) / thing.box[0];
  const card = box.closest<HTMLElement>('.scroll');
  const bottom = (e: HTMLElement): number => e.getBoundingClientRect().bottom;
  const below = (): number => Math.abs(bottom(card!.querySelector<HTMLElement>('.lead')!) - bottom(box));
  const fit = (): void => {
    if (!box.clientWidth) return;
    if (card) card.style.marginBottom = '';
    let u = pxPerMetre(box.clientWidth, scaleH(d.lengthM), d.lengthM, highM, 10);
    // On a card the animal, the tape, the whole row and the first thing to know are in sight before anyone scrolls: 62 px for the tape, the gaps and the fade.
    if (card) u = Math.min(u, Math.max(40, card.clientHeight - box.offsetTop - 62 - below()) / (Math.max(CHILD_M, highM) + rowM));
    const long = u * d.lengthM;
    part('.scale-pair').style.height = `${u * Math.max(CHILD_M, highM)}px`; // no empty room over a long, low one
    for (const name of ['.scale-dino', '.tape', '.scale-row']) part(name).style.width = `${long}px`;
    part('.scale-dino').style.height = `${u * highM}px`;
    part('.scale-child').style.height = `${u * CHILD_M}px`;
    part('.scale-child').style.width = `${u * CHILD_M * CHILD_ASPECT}px`;
    part('.tape').classList.toggle('short', long < 64); // no room for the number on it
    for (const one of box.querySelectorAll<SVGElement>('.scale-row svg')) one.style.width = `${long / count}px`;
    if (card) endOnLine(card);
  };
  // A card is built before it is in the page, so the box has no size yet: fit when it gets one.
  // Disconnected once the card is gone (a removed box reports one last size change).
  const watch = new ResizeObserver(() => (box.isConnected ? fit() : watch.disconnect()));
  watch.observe(box);
  if (card) void document.fonts.ready.then(fit); // the first card: its lines break anew in the app's own letters
}

/** The card's text stops under a whole line, so no line, and no more than half a picture, is cut off by the button below it. What does not fit is there to scroll to. */
function endOnLine(card: HTMLElement): void {
  const box = card.getBoundingClientRect();
  const zoom = box.height / card.offsetHeight; // the card may be on its way up from the stack
  const edge = box.bottom - 4 * zoom; // the next line's letters start lower than its box, so 4 px of it is still blank
  const words = document.createRange();
  const lines = [...card.querySelectorAll('h2, h3, p, li > span:last-child')].flatMap((e) => { words.selectNodeContents(e); return [...words.getClientRects()]; }).filter((r) => r.bottom > edge);
  const pictures = [...card.querySelectorAll('.sound-pic')].map((e) => e.getBoundingClientRect()).filter((r) => (r.top + r.bottom) / 2 > edge);
  let end = Math.min(edge, ...[...lines, ...pictures].map((r) => r.top));
  // Nor does it end with a heading that has nothing under it.
  for (const h of card.querySelectorAll('h3')) { const { top, bottom } = h.getBoundingClientRect(); if (top < end && bottom + 24 * zoom > end) end = top; }
  card.style.marginBottom = `${(edge - end) / zoom}px`;
}

/** What to do with the animal. After how big and how long ago: seen on the way down, without standing between the name and the facts. */
const doHtml = (d: Dino): string => {
  const l = lang();
  return `
    <div class="detail-do">
      <a class="paint-link" href="#/mala/${d.id}"><i>${icon('brush')}</i>${t(l, 'paint')}</a>
      <a class="scene-link" href="${sceneLink(d)}"><i>${icon('scene')}</i>${t(l, 'display')}</a>
      ${canRun(d) ? `<a class="run-link" href="#/spring/${d.id}"><i>${icon('run')}</i>${t(l, 'run')}</a>` : ''}
      <a class="bath-link" href="#/bada/${d.id}"><i>${icon('shower')}</i>${t(l, 'bath')}</a>
      <button type="button" id="print-dino" aria-label="${t(l, 'printColour')}"><i>${icon('print')}</i>${t(l, 'print')}</button>
    </div>`;
};

/** The other facts as pictures, each with its words: time, place, food and weight, and what to do in between. */
function picsHtml(d: Dino): string {
  const l = lang();
  const pct = (mya: number): number => ((START_MYA - mya) / START_MYA) * 100;
  const heavy = heavyRow(d);
  const meal = mealOf(d);
  return `
    <section class="pic-time">
      <h3>${t(l, 'whenLived')}</h3>
      <div class="when" aria-hidden="true">
        <div class="when-top" style="--at:${pct(midMya(d))}%"><img src="${artSrc(d.id, state.cute)}" alt=""><svg viewBox="0 0 30 100">${PERSON}</svg></div>
        <div class="when-bar">${PERIODS.map((p) => `<i data-period="${p}" style="flex:${BOUNDS[p][0] - BOUNDS[p][1]}"></i>`).join('')}<i style="flex:${BOUNDS.cretaceous[1]}"></i><b style="left:${pct(d.fromMya)}%;width:${pct(d.toMya) - pct(d.fromMya)}%"></b></div>
        <div class="when-names">${PERIODS.map((p) => `<span${p === d.period ? ' class="on"' : ''} style="flex:${BOUNDS[p][0] - BOUNDS[p][1]}">${periodName(l, p)}</span>`).join('')}<span style="flex:${BOUNDS.cretaceous[1]}">${t(l, 'today')}</span></div>
      </div>
      <p>${own(d, 'time')}</p>
    </section>
    ${doHtml(d)}
    <section class="pic-place">
      <h3>${t(l, 'whereFound')}</h3>
      <div class="map" aria-hidden="true"><img src="img/world.svg" alt="" width="295" height="174">${l === 'sv' ? pin('home', 61, 15.5) : ''}${PLACES[d.id]!.map(([, lat, lon]) => pin('dig', lat, lon)).join('')}</div>
      <p>${own(d, 'place')} <span class="small">${t(l, 'mapNote')}</span></p>
    </section>
    <section class="pic-food">
      <h3>${t(l, 'whatAte')}</h3>
      <div class="plate-of" data-n="${meal.pics.length}" aria-hidden="true">${drawMeal(meal)}</div>
      <p>${own(d, 'food')}</p>
    </section>
    <section class="pic-weight">
      <h3>${t(l, 'howHeavy')}</h3>
      <div class="amount" data-of="${heavy.thing.box[0] > heavy.thing.box[1] ? 'wide' : 'slim'}" data-n="${heavy.count < 3 ? 'few' : 'many'}" aria-hidden="true">${drawRow(heavy)}</div>
      <p>${own(d, 'weight')}</p>
    </section>`;
}

/** The most special part of the animal, cut large out of its own painting. */
const closerHtml = (d: Dino): string => `
  <section class="closer">
    <h3>${t(lang(), 'lookCloser')}</h3>
    <div class="loupe" data-land="${landOf(d)}"><img src="img/close/${d.id}.webp" alt="" loading="lazy" decoding="async"></div>
    <p>${readable(lang(), d, 'closer', CLOSER[d.id]![lang()])}</p>
  </section>`;
const pin = (kind: 'home' | 'dig', lat: number, lon: number): string => {
  const { x, y } = onMap(lat, lon);
  return `<i class="${kind}" style="left:${x}%;top:clamp(9px,${y}%,calc(100% - 9px))">${kind === 'home' ? '<svg viewBox="0 0 20 20"><path d="M10 1L1 9.5h2.500V19h13V9.5H19z"/></svg>' : ''}</i>`;
};

/** Card text a beginning reader can hear: each word in a span, lit up while the voice says it (tools/make-read-sv.py).
 *  A text without a clip, or changed since its clip was made, stays plain until the clip is made. */
const READ: Record<Lang, Record<string, Record<string, { text: string; words: number[][] }>>> = { sv: READ_SV, en: READ_EN };
function clipFor(l: Lang, d: Dino, key: string, text: string): number[][] | null {
  const clip = READ[l][d.id]?.[key];
  return clip?.text === text ? clip.words : null;
}
/** The clip's file name: audio/read/<this>.mp3. */
const clipName = (l: Lang, d: Dino, key: string): string => `${d.id}-${key}${l === 'en' ? '-en' : ''}`;
const spans = (clip: string, text: string, times: number[][]): string =>
  text.split(' ').map((w, i) => `<span class="w" data-clip="${clip}" data-at="${times[i]![0]}" data-to="${times[i]![1]}">${w}</span>`).join(' ');
const readBtn = (l: Lang, clip: string): string => ` <button type="button" class="say-btn" data-read="${clip}" aria-label="${t(l, 'listen')}">${icon('sound')}</button>`;

function readable(l: Lang, d: Dino, key: string, text: string): string {
  const times = clipFor(l, d, key, text);
  if (!times) return text;
  // The button stays on the line of the last word.
  const words = spans(clipName(l, d, key), text, times);
  const last = words.lastIndexOf('<span class="w"');
  return `${words.slice(0, last)}<span class="last">${words.slice(last)}${readBtn(l, clipName(l, d, key))}</span>`;
}

/** One sentence of the card in a game: where a clip says just that, the same button plays just that stretch. The rest of its text may have changed since. */
function readPart(l: Lang, d: Dino, sentence: string): string {
  for (const key of ['short', 'facts', 'long', 'colour', 'sound']) {
    const said = READ[l][d.id]?.[key];
    const part = said && stretch(said, sentence);
    if (!part) continue;
    const clip = clipName(l, d, key);
    return `${spans(clip, sentence, said.words.slice(part.first))}${readBtn(l, clip).replace('data-read', `data-from="${part.from}" data-to="${part.to}" data-read`)}`;
  }
  return sentence;
}

/** What Spring and Bada share: the animal as the child has painted it, and how far it has come. */
const gameWith = (d: Dino): GameContext => {
  const past = (): Games => state.games[d.id] ?? NO_GAMES;
  return {
    lang: lang(), dino: d, back: paintFrom, scene: sceneLink(d), roar, quiet, past,
    showArt: (img) => showPainted(img, d.id, paintings.of(d.id), artSrc(d.id, state.cute)),
    read: (text) => readPart(lang(), d, text),
    aloud: (box) => { const read = box.querySelector<HTMLElement>('[data-read]'); if (read) readOut(read); },
    keep: (change) => update(() => { state.games = { ...state.games, [d.id]: { ...past(), ...change } }; }),
  };
};

/** "Did you know?": one clip reads every point, with a pause between them; one button by the heading. Each has its picture. */
function didYouKnow(l: Lang, d: Dino): string {
  const facts = d.facts.map((f) => f[l]);
  const times = clipFor(l, d, 'facts', facts.join(' '));
  let at = 0;
  const items = facts.map((f, i) => {
    const words = times ? spans(clipName(l, d, 'facts'), f, times.slice(at, (at += f.split(' ').length))) : f;
    return `<li class="beside"><span class="sound-pic" aria-hidden="true">${factPic(d.id, i)}</span><span>${words}</span></li>`;
  });
  return `<h3>${t(l, 'didYouKnow')}${times ? readBtn(l, clipName(l, d, 'facts')) : ''}</h3><ul>${items.join('')}</ul>`;
}

/** Name, what it means, how to say it, and the first thing to know: the top of the page and of the card's back, where the size picture comes before the reading. */
function introHtml(d: Dino, picture = ''): string {
  const l = lang();
  const note = groupNote(l, d.group);
  const means = `<p class="means">${t(l, d.named ? 'nameFrom' : 'means')}: <b>${d.meaning[l]}</b></p>`;
  return `
    <h2 lang="la" tabindex="-1">${d.name}</h2>
    <p class="say">${d.pronounce[l]} <button type="button" class="say-btn" data-sound="${d.id}-say-${l}" aria-label="${t(l, 'sayName')}">${icon('sound')}</button></p>
    ${note ? `<p class="note">${note}</p>` : ''}
    ${picture ? '' : means}
    ${picture}
    <p class="lead">${readable(l, d, 'short', d.short[l])}</p>
    ${picture ? means : ''}`;
}

/** How it may have sounded: its own head with the part the text is about, a guess to listen to, and the text across the whole width. */
function soundHtml(d: Dino): string {
  const l = lang();
  return `
    <section class="pic-sound">
      <h3>${t(l, 'sound')}</h3>
      <div class="beside">${soundPic(d.id, artSrc(d.id, state.cute), state.cute, babySrc(d.id in BABIES ? d.id : 'egg', state.cute && d.id in BABIES))}
      <p class="guess"><button type="button" class="chip listen" data-sound="${d.id}-call">${icon('sound')} ${t(l, 'listen')}</button><span>${t(l, 'soundGuess')}</span></p></div>
      <p>${own(d, 'sound')}</p>
    </section>`;
}

const SURE = { known: 'colourKnown', relatives: 'colourKin', guess: 'colourGuess' } as const;
const PARTS: Record<Part, UiKey> = { facts: 'partFacts', food: 'partFood', sound: 'partSound', colour: 'partColour', size: 'partSize' };

function readHtml(d: Dino): string {
  const l = lang();
  return `
    <section class="know">${didYouKnow(l, d)}</section>
    ${state.hatched.includes(d.id) && BABIES[d.id] ? `<section><h3>${t(l, 'theBaby')}</h3><p>${readable(l, d, 'baby', BABIES[d.id]![l])}</p></section>` : ''}
    ${soundHtml(d)}
    <section class="pic-colour">
      <h3>${t(l, 'colour')}</h3>
      <p class="paints">${state.cute ? `<img src="${artSrc(d.id, false)}" alt="" loading="lazy">` : ''}<span aria-hidden="true">${SWATCHES[d.id]!.map((c) => `<i style="background:${c}"></i>`).join('')}</span><b data-sure="${d.colour}">${t(l, SURE[d.colour])}</b></p>
      <p class="colour-note">${readable(l, d, 'colour', colourNote(l, d))}</p>
    </section>
`;
}

/** The long text, folded on a phone. */
function longHtml(d: Dino): string {
  const l = lang();
  return `<details class="more"${roomy.matches ? ' open' : ''}><summary><h3>${t(l, 'more')}</h3></summary><p>${readable(l, d, 'long', d.long[l])}</p></details>`;
}

function sourcesHtml(d: Dino): string {
  const l = lang();
  const sources = sourcesOf(d.id);
  const note = SIZE_NOTE[d.id];
  const line = ({ parts, url, label }: (typeof sources)[number]): string => `<li>${capital(parts.map((p) => t(l, PARTS[p])).join(', '))}: <button type="button" class="link" data-gate="${url}">${label[l]}</button></li>`;
  return `<details class="more source"><summary>${t(l, 'sources')} (${sources.length})</summary><ul>${sources.map(line).join('')}${note ? `<li>${note[l]}</li>` : ''}</ul></details>`;
}

/** What an animal has won beside its card: a golden frame, a silver edge (style.css). */
const edges = (d: Dino): string => [state.gold.includes(d.id) && 'framed', state.silver.includes(d.id) && 'silvered'].filter(Boolean).join(' ');

/** What the card will do if it is let go now (deck.ts). */
const cue = (what: 'save' | 'skip'): string => `<span class="cue cue-${what}" aria-hidden="true">${icon(what === 'save' ? 'heart' : 'forward')}</span>`;

function buildCard(d: Dino, depth: number): HTMLElement {
  const l = lang();
  const card = document.createElement('article');
  card.className = 'card';
  card.dataset.id = d.id;
  card.dataset.depth = String(depth);
  card.tabIndex = depth === 0 ? 0 : -1;
  card.inert = depth !== 0;
  card.setAttribute('aria-label', d.name);
  if (!isOpen(d)) {
    // Locked: a dark shape and a way to win it. On the back a peek at its most special part, and the same way to win.
    card.classList.add('locked');
    card.innerHTML = `
      <div class="face front">
        ${artHtml(d)}
        <div class="plate">
          <h2 lang="la">${d.name}</h2>
          <a class="chip win" href="#/utmaning/${d.id}">${icon('challenge')} ${t(l, 'winMe')}</a>
        </div>
      </div>
      <div class="face back hint-back">
        <h3>${t(l, 'aHint')}</h3>
        <div class="loupe" data-land="${landOf(d)}">${clueHtml(d.id, state.cute)}</div>
        <p>${t(l, 'winToSee')}${hasLine('clue') ? ` ${readLine('clue')}` : ''}</p>
        <a class="chip win" href="#/utmaning/${d.id}">${icon('challenge')} ${t(l, 'winMe')}</a>
      </div>
      ${cue('skip')}`;
    showFace(card, false);
    return card;
  }
  card.className = `card ${edges(d)}`;
  // A card just won carries a NY badge until it has been turned over once.
  card.innerHTML = `
    <div class="face front">
      ${artHtml(d, true)}
      ${isNew(d.id) ? `<b class="badge new">${t(l, 'newCard')}</b>` : ''}
      <div class="plate">
      <h2 lang="la">${d.name}</h2>
      <p class="tag">${when(l, d)}</p>
      <div class="card-do">
        <button type="button" class="snd" aria-label="${t(l, 'listen')}">${icon('sound')}</button>
        <a class="paint-link" href="#/mala/${d.id}" aria-label="${t(l, 'paint')}">${icon('brush')}</a>
        <a class="scene-link" href="${sceneLink(d)}" aria-label="${t(l, 'display')}">${icon('scene')}</a>
        ${canRun(d) ? `<a class="run-link" href="#/spring/${d.id}" aria-label="${t(l, 'run')}">${icon('run')}</a>` : ''}
        <a class="bath-link" href="#/bada/${d.id}" aria-label="${t(l, 'bath')}">${icon('shower')}</a>
      </div>
      </div>
    </div>
    <div class="face back">
      <div class="scroll">${introHtml(d, scaleHtml(d))}${didYouKnow(l, d)}${soundHtml(d)}</div>
      <a class="read-more" href="#/dino/${d.id}">${t(l, 'readMore')} ${icon('forward')}</a>
    </div>
    ${cue('save')}${cue('skip')}`;
  showFace(card, false);
  fitScale(card, d);
  return card;
}

/** Only the face that shows can be reached: Tab and screen readers skip the side turned away. */
function showFace(card: HTMLElement, back: boolean): void {
  // Side by side on a wide tablet: both can be reached.
  if (wide.matches) { card.querySelectorAll<HTMLElement>('.face').forEach((f) => { f.inert = false; }); return; }
  card.querySelector<HTMLElement>('.front')!.inert = back;
  card.querySelector<HTMLElement>('.back')!.inert = !back;
}

/** Reads a question or an instruction aloud (public/audio/prompt-<key>-<lang>.mp3). Silent for a line that is not recorded yet. */
const say = (key: string): void => { if (!state.muted && hasLine(key)) play(`audio/prompt-${key}-${lang()}.mp3`); };
const readLine = (key: string): string => `<button type="button" class="say-btn" data-sound="prompt-${key}-${lang()}" aria-label="${t(lang(), 'listen')}">${icon('sound')}</button>`;
const hasLine = (key: string): boolean => __PROMPTS__.includes(`${key}-${lang()}`);

/** A sentence in two clips: the animal's name and then the rest. Never half of it. */
const tell = (id: string, key: string): boolean => {
  if (!__PROMPTS__.includes(`${key}-${lang()}`)) return false;
  const here = location.hash;
  if (!state.muted) playLines([[`audio/${id}-say-${lang()}.mp3`, `audio/prompt-${key}-${lang()}.mp3`]], () => location.hash === here);
  return true;
};

const NAME_MS = 1500;
/** `then`: when it has been heard, and nothing else has been played since. */
const sayName = (id: string, then?: () => void): void => { if (!state.muted) playLines([[`audio/${id}-say-${lang()}.mp3`]], () => true, undefined, then); };
/** The film roar, and a small jump so the tap is seen as well as heard. With the sound off, the jump alone. `named`: then its name, soon enough to be heard before the next find, and `then` what comes after that. */
function roar(id: string, picture: HTMLElement, named = false, then?: () => void): void {
  const name = (): void => { if (named && picture.isConnected) sayName(id, then); };
  if (!state.muted) play(roarSrc(id, state.cute), (elapsed) => { setTimeout(() => { if (elapsed() !== null) name(); }, NAME_MS); }, name);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  picture.animate([{ transform: 'none' }, { transform: 'scale(1.07) rotate(-2deg)' }, { transform: 'none' }], { duration: 350, composite: 'add' }); // added to the place and turn an animal in the scene already has
}

/** A baby's hello: its own peep and a hop that crouches, jumps and lands with a squash. */
function hop(id: string, baby: HTMLElement): void {
  const d = byId.get(id);
  if (!state.muted && d) peep(id, d.weightKg);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  baby.animate([
    { transform: 'none' },
    { transform: 'scale(1.12, .86)', offset: 0.15, easing: 'ease-out' }, // crouch, then up and slowing
    { transform: 'translateY(-40%) scale(.92, 1.1) rotate(-5deg)', offset: 0.5, easing: 'ease-in' }, // then falling faster
    { transform: 'scale(1.15, .84)', offset: 0.8 }, // land
    { transform: 'none' },
  ], 600);
}

/** The hop, and then whose baby it is. */
function hello(id: string, baby: HTMLElement): void {
  hop(id, baby);
  setTimeout(() => { if (baby.isConnected) sayName(id); }, 700);
}

/** A dark shape pressed: it shakes, and the star under it jumps. That is where it is won. */
function wantMe(card: HTMLElement): void {
  if (!state.muted) chime('right');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  card.querySelector('.front .art img')?.animate([{ transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'none' }], 450);
  for (const win of card.querySelectorAll('.win')) win.animate([{ scale: 1 }, { scale: 1.22 }, { scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 800, delay: 250 });
}

/** The card the last swipe or heart made a favourite: the button back to it shows a heart until another card is turned. */
let justSaved = '';

function saveCard(id: string): void {
  update(() => { if (!state.favorites.includes(id)) state.favorites = [...state.favorites, id]; });
  justSaved = id;
}

const handlers: DragHandlers = {
  tap(at) {
    const card = topCard();
    if (!card) return;
    const shape = at?.target;
    if (card.classList.contains('locked') && (wide.matches || (shape instanceof HTMLImageElement && shape.closest('.front .art') && onAnimal(shape, at!.x, at!.y)))) {
      wantMe(card);
      return;
    }
    // A tap on the animal itself roars. Anywhere else on the card, the flip button or the keyboard turns it over.
    const img = at?.target;
    if (img instanceof HTMLImageElement && img.classList.contains('baby')) {
      if (card.dataset.id) hop(card.dataset.id, img);
      return;
    }
    if (!state.muted && img instanceof HTMLImageElement && img.closest('.front .art') && card.dataset.id) {
      if (onAnimal(img, at!.x, at!.y)) {
        roar(card.dataset.id, img);
        return;
      }
    }
    if (wide.matches) return;
    const flipped = card.classList.toggle('flipped');
    showFace(card, flipped);
    if (flipped && card.classList.contains('locked') && card.dataset.id) { if (hasLine('clue')) say('clue'); else sayName(card.dataset.id); }
    if (flipped && card.dataset.id && state.won.includes(card.dataset.id)) {
      const { id } = card.dataset;
      update(() => { state.seen = markSeen(state.seen, id); });
      renderNav();
      card.querySelector('.badge.new')?.remove(); // turned over once: no NY when it is turned back
    }
    markOnboarded();
  },
  swipe(dir) {
    markOnboarded();
    const id = queue[0];
    const d = id ? byId.get(id) : undefined;
    if (dir < 0 || justSaved !== id) justSaved = ''; // the heart button has saved it already
    if (dir > 0 && id && d && isOpen(d) && !state.favorites.includes(id)) saveCard(id);
    queue = advance(queue);
    fillDeck();
  },
};

const topCard = (): HTMLElement | null => view.querySelector<HTMLElement>('.card[data-depth="0"]:not([data-leaving])');

/** Rebuilds the stack under any card that is still flying away. Never touches a leaving card. */
// Set while a keyboard user is on the deck, so focus moves to the next card instead of falling to the page.
let keyboardOnDeck = false;
view.addEventListener('focusin', (e) => { keyboardOnDeck = (e.target as Element).classList.contains('card') && (e.target as Element).matches(':focus-visible'); });
view.addEventListener('pointerdown', () => { keyboardOnDeck = false; });

function fillDeck(): void {
  const deck = view.querySelector<HTMLElement>('#deck');
  if (!deck) return;
  deck.querySelectorAll('.card:not([data-leaving])').forEach((c) => c.remove());
  queue.slice(0, 3).forEach((id, depth) => {
    const d = byId.get(id);
    if (d) deck.prepend(buildCard(d, depth)); // each under the one before it
  });
  // The stack is rebuilt, so each card slides up from the place one step further back instead of snapping.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    deck.querySelectorAll<HTMLElement>('.card:not([data-leaving])').forEach((c) => {
      const back = Number(c.dataset.depth) + 1;
      c.animate([{ transform: `translateY(${back * 12}px) scale(${1 - back * 0.05})`, opacity: back > 2 ? 0 : 1 }, {}], { duration: 280, easing: 'cubic-bezier(.2,.9,.3,1)' });
    });
  }
  const top = topCard();
  showHeart();
  if (top) {
    deck.append(top); // the top card paints last, above the rest and above a leaving card's shadow
    if (keyboardOnDeck) top.focus({ preventScroll: true }); // the card that had focus just flew off
    attachDrag(top, handlers);
    if (!state.onboarded) top.classList.add('invite');
    top.querySelector<HTMLButtonElement>('.snd')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const picture = top.querySelector<HTMLElement>('.front .art img');
      if (picture && top.dataset.id && !state.muted) roar(top.dataset.id, picture);
    });
  }
}

// The play timer (parent mode). It counts only while it is on, the page is in sight and somebody has touched it lately.
const TICK = 5000;
let touchedAt = performance.now();
for (const touch of ['pointerdown', 'pointermove', 'keydown', 'wheel']) document.addEventListener(touch, () => { touchedAt = performance.now(); }, { passive: true, capture: true });
const asleep = (): boolean => state.timer > 0 && sameDay(state.sleptOn, today());
setInterval(() => {
  if (!state.timer || document.visibilityState !== 'visible' || parentOpen || view.querySelector('.sleep')) return; // the sleep screen left on past midnight is not play
  if (performance.now() - touchedAt > IDLE_MS) return;
  update(() => { state.played = addPlay(state.played, today(), TICK); });
  showMoon();
  if (bedtime(state.played.ms, state.timer, busy()) === 'sleep') goToBed();
}, TICK);

/** In the middle of something: a challenge, a painting, a game with its last picture, an egg or the asteroid's story. Choosing an age is not. */
const busy = (): boolean => !!view.querySelector('.quiz:not(:has(.levels:not(.win-actions))), .paint, .run, .bath') || !!document.querySelector('dialog[open]');
const due = (): boolean => sameDay(state.played.day, today()) && timeUp(state.played.ms, state.timer);

/** A moon by the parents' button for the last minute: no words, no sound, nothing to press. */
function showMoon(): void {
  const soon = !asleep() && !parentOpen && sameDay(state.played.day, today()) && bedtime(state.played.ms, state.timer, true) !== 'play';
  const moon = document.querySelector('.bedtime');
  if (!soon) moon?.remove();
  else if (!moon) parentBtn.insertAdjacentHTML('beforebegin', `<span class="bedtime" role="img" aria-label="${t(lang(), 'soonAsleep')}">${MOON}</span>`);
}

function goToBed(): void {
  update(() => { state.sleptOn = today(); });
  document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((d) => d.close());
  // Away from a challenge or a card: its pending redraws check the address and stop.
  if (location.hash === '' || location.hash === '#/') render();
  else location.hash = '#/';
}
// Once more, after the time is up: that is a new round, not the one begun.
view.addEventListener('click', (e) => {
  if (!(e.target as Element).closest('.again') || !due()) return;
  e.stopPropagation();
  goToBed();
}, true);

/** How a grown-up opens parent mode, with the button's own picture: it sits at the top left on a phone on its side, else at the top right. */
const holdHow = (l: Lang): string => `<p class="hold-how">${t(l, 'holdHow').replace(/knappen|the button/, (word) => `${word} ${icon('settings')}`)}</p>`;

/** Time is up: a calm night over the Jurassic painting, and nothing to press but the parent's cog. */
function renderSleep(): void {
  const l = lang();
  view.innerHTML = `
    <section class="sleep">
      <h2>${t(l, 'asleep')}</h2>
      <p>${t(l, 'seeYou')}</p>
      <div class="sleeper">${sleeper(state.cute)}<span class="zzz" aria-hidden="true">z z z</span></div>
      ${holdHow(l)}
    </section>`;
  say('asleep');
}

const eggToday = (): boolean => eggChoices(today(), state.eggDay, DINOS.filter(isOpen).map((d) => d.id), state.hatched).length > 0;

function renderDeck(): void {
  const l = lang();
  if (queueFor !== openCards()) deal(queue[0]); // cards won, opened or reset, here or in another tab
  const egg = eggToday();
  view.innerHTML = `
    <div id="deck" class="deck">${egg ? `<button type="button" id="egg" class="egg-btn" aria-label="${t(l, 'eggToday')}"><img src="img/baby/egg.webp" alt="">${state.hatched.length ? '' : `<span class="point" aria-hidden="true">${icon('hand')}</span>`}</button>` : ''}</div>
    <div class="controls">
      <button type="button" id="prev" class="round small" aria-label="${t(l, 'previous')}">${icon('next')}<b aria-hidden="true">${icon('heart')}</b></button>
      <button type="button" id="flip" class="round small" aria-label="${t(l, 'flip')}">${icon('flip')}</button>
      <button type="button" id="save" class="round heart" aria-label="${t(l, 'save')}">${icon('heart')}</button>
      <button type="button" id="skip" class="round go" aria-label="${t(l, 'next')}">${icon('forward')}</button>
    </div>`;
  fillDeck();
  if (!state.onboarded && !state.won.length && !state.hatched.length && !state.favorites.length && !document.querySelector('.pick-style')) pickStyle();
  const fly = (dir: 1 | -1) => { const c = topCard(); if (c) turn(c, dir); };
  view.querySelector('#skip')!.addEventListener('click', () => fly(-1));
  view.querySelector('#save')!.addEventListener('click', () => fly(1));
  view.querySelector('#flip')!.addEventListener('click', () => handlers.tap());
  view.querySelector('#prev')!.addEventListener('click', previous);
  view.querySelector('#egg')?.addEventListener('click', hatch);
}

/** The heart and the arrow, as buttons and keys. A card still to win cannot be a favourite: the heart shows where to win it. */
function turn(card: HTMLElement, dir: 1 | -1): void {
  const id = card.dataset.id!;
  if (dir > 0 && card.classList.contains('saved')) return; // a second press on its way
  if (dir > 0 && card.classList.contains('locked')) wantMe(card);
  else if (dir > 0 && state.favorites.includes(id)) {
    // A filled heart is emptied, and the card stays: the child sees what happened and can change their mind.
    update(() => { state.favorites = state.favorites.filter((x) => x !== id); });
    showHeart();
  } else if (dir > 0) {
    // The heart fills, here and on the card, and is seen before the card goes.
    saveCard(id);
    showHeart();
    card.inert = true;
    card.classList.add('saved', 'pulled');
    setTimeout(() => { if (card.isConnected) flyOff(card, 1, handlers); }, SAVED_MS);
  } else flyOff(card, dir, handlers);
}
const SAVED_MS = 900;

/** The heart under the deck shows whether the top card is already a favourite. */
function showHeart(): void {
  const id = topCard()?.dataset.id;
  const saved = !!id && state.favorites.includes(id);
  const save = view.querySelector('#save');
  save?.classList.toggle('on', saved);
  save?.setAttribute('aria-pressed', String(saved));
  save?.classList.toggle('undo', saved && id === justSaved);
  view.querySelector('#prev')?.classList.toggle('saved', !!justSaved && queue.at(-1) === justSaved && state.favorites.includes(justSaved));
}

/** A card that is swiped away goes last, so the one before is the last of the deck. It comes back in from the left. */
function previous(): void {
  queue = [...queue.slice(-1), ...queue.slice(0, -1)];
  fillDeck();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const top = topCard();
  top?.getAnimations().forEach((a) => a.cancel());
  top?.animate([{ transform: 'translateX(-110%) rotate(-10deg)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
}

/** The very first thing: which dinosaurs, cute or real? Two pictures, so a child who cannot read can choose. */
function pickStyle(): void {
  const l = lang();
  const dialog = document.createElement('dialog');
  dialog.className = 'hatch pick-style';
  const choice = (cute: boolean): string => `<button type="button" data-cute="${cute}"><span class="art" data-land="cretaceous"><img src="${artSrc('tyrannosaurus-rex', cute)}" alt=""></span>${t(l, cute ? 'cuteOne' : 'realOne')}</button>`;
  dialog.innerHTML = `<h2>${t(l, 'pickStyle')} <button type="button" class="say-btn" data-sound="prompt-style-${l}" aria-label="${t(l, 'listen')}">${icon('sound')}</button></h2><div class="picks">${choice(true)}${choice(false)}<span class="point" aria-hidden="true">${icon('hand')}</span></div><p>${t(l, 'styleLater')}</p>${holdHow(l)}`;
  document.body.append(dialog);
  let asked = false;
  dialog.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-cute]');
    // The first touch beside the pictures is a touch too: now the question can be heard.
    if (!b && !asked && !(e.target as Element).closest('.say-btn')) say('style');
    asked = true;
    if (!b) return;
    update(() => { state.cute = b.dataset.cute === 'true'; });
    dialog.close();
    say('egg'); // a tap has been made, so sound is allowed: the hand on the egg says the same
  });
  // Escape keeps the paintings, and the question does not come back.
  dialog.addEventListener('close', () => { dialog.remove(); markOnboarded(); if (location.hash === '' || location.hash === '#/') render(); });
  dialog.showModal();
}

// The crack, in % of the egg: two lines out from the middle, then two side branches.
// The shell halves in style.css are clipped along the same points.
const CRACK = [
  '50,47 44,54 38,46 31,52 25,45 18,51 11,46 5,52 0,49',
  '50,47 56,53 62,45 69,52 75,46 82,53 89,47 95,52 100,50',
  '38,46 36,41 32,38',
  '69,52 71,57 75,60',
];

/** Today's egg: three taps crack it, and a baby of one of the open cards comes out and moves onto that card. */
function hatch(): void {
  const l = lang();
  const choices = eggChoices(today(), state.eggDay, DINOS.filter(isOpen).map((d) => d.id), state.hatched);
  const id = choices[Math.floor(Math.random() * choices.length)];
  const d = id ? byId.get(id) : undefined;
  if (!id || !d) return;
  const visit = state.hatched.includes(id);
  const dialog = document.createElement('dialog');
  dialog.className = 'hatch';
  dialog.innerHTML = `
    <button type="button" class="chip shut" aria-label="${t(l, 'close')}">${icon('close')}</button>
    <p class="hint">${t(l, 'tapEgg')}</p>
    <button type="button" class="egg" autofocus aria-label="${t(l, 'tapEgg')}">
      <img class="baby-big" src="${babySrc(id, state.cute)}" alt="">
      <img class="half upper" src="img/baby/egg.webp" alt="">
      <img class="half lower" src="img/baby/egg.webp" alt="">
      <svg class="crack" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${CRACK.map((p, i) => `<polyline class="${i < 2 ? 'main' : 'branch'}" pathLength="100" points="${p}"/>`).join('')}</svg>
      ${burstHtml()}
    </button>
    <div class="hatched" hidden>
      <h2>${visit ? '' : `${t(l, 'babyOf')} `}<span lang="la">${d.name}</span>${visit ? ` ${t(l, 'visits')}` : ''}!</h2>
      <p>${readable(l, d, 'baby', BABIES[id]![l])}</p>
      ${state.won.length ? '' : `<a class="big first-win" href="#/utmaning">${icon('challenge')}${t(l, 'winFirst')}</a>`}
      <button type="button" class="big primary see">${icon('deck')}${t(l, 'seeCard')}</button>
    </div>`;
  document.body.append(dialog);
  const egg = dialog.querySelector<HTMLButtonElement>('.egg')!;
  const baby = dialog.querySelector<HTMLElement>('.baby-big')!;
  let taps = 0;
  egg.addEventListener('click', () => {
    if (taps >= 3) { hop(id, baby); return; }
    // Hatched in the app's other copy meanwhile (the storage event updated `state`): one baby a day, this egg is gone.
    if (state.eggDay === today()) { dialog.close(); return; }
    taps++;
    if (!state.muted) chime('crack', taps);
    navigator.vibrate?.(taps < 3 ? 15 : [20, 40, 40]);
    // Restart the wobble on every tap.
    egg.classList.remove('wobble');
    void egg.offsetWidth;
    egg.classList.add('wobble', `crack-${taps}`);
    if (taps < 3) return;
    // Only now is the egg used up: a child who closes it halfway still has it.
    let mine = false;
    update(() => {
      if (state.eggDay === today()) return; // the other copy's save, read in just now
      mine = true;
      state.hatched = [...state.hatched.filter((x) => x !== id), id];
      state.eggDay = today();
    });
    if (!mine) { dialog.close(); return; }
    egg.dataset.land = landOf(d); // it stands in its own landscape, as on its card
    egg.classList.add('open');
    egg.setAttribute('aria-label', d.name);
    // Faded shells and confetti still count as overflow and would give the dialog a scrollbar.
    setTimeout(() => dialog.querySelectorAll('.half, .burst').forEach((el) => el.remove()), 1300);
    setTimeout(() => {
      if (!state.muted) chime('win');
      setTimeout(() => hello(id, baby), 650); // the baby says hello after the fanfare
      dialog.querySelector('.hint')!.textContent = '';
      dialog.querySelector<HTMLElement>('.hatched')!.hidden = false;
      dialog.querySelector<HTMLElement>('.first-win, .see')!.focus();
      // Not while the child is already listening to something else in here.
      const first = state.won.length ? 0 : window.setTimeout(() => { if (dialog.open) say('first'); }, 3400);
      dialog.addEventListener('pointerdown', () => clearTimeout(first), { once: true });
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500);
  });
  dialog.querySelector('.see')!.addEventListener('click', () => {
    queue = [id, ...queue.filter((x) => x !== id)]; // the card with its new baby on top
    dialog.close();
    if (view.querySelector('.collection')) location.hash = '#/'; // hatched from the row of eggs
  });
  dialog.querySelector('.shut')!.addEventListener('click', () => dialog.close());
  // The dark around the egg closes it too, but not under a finger still tapping.
  dialog.addEventListener('pointerdown', (e) => { if (e.target === dialog && (e.clientX < dialog.offsetLeft || e.clientX > dialog.offsetLeft + dialog.offsetWidth || e.clientY < dialog.offsetTop || e.clientY > dialog.offsetTop + dialog.offsetHeight)) dialog.close(); });
  // Escape or "see the card": either way the deck is drawn again, without the egg once it is used.
  dialog.addEventListener('close', () => { dialog.remove(); if (location.hash === '' || location.hash === '#/' || location.hash === '#/favoriter') render(); });
  dialog.showModal();
}

/** A tablet on its side: the card lies open like a book, both faces at once. The same query as in style.css. */
// Room for everything at once: the longer text is open from the start.
const roomy = matchMedia('(min-width: 700px)');
const wide = matchMedia('(min-width: 1000px) and (min-height: 600px) and (orientation: landscape)');
wide.addEventListener('change', () => { if (view.querySelector('#deck')) render(); });

// Kept between visits, so coming back from a card shows the same selection.
const filter: Filter = { q: '', fav: false, period: '', diet: '', group: '' };
// The card opened from the grid and how far down it was: 70 animals are a long way to scroll again.
const leftAt = { id: '', top: 0 };
// How far down each animal's page was when it was left, for the browser's Back.
const pageTops = new Map<string, number>();
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const filtering = (): boolean => !!(filter.q || filter.fav || filter.period || filter.diet || filter.group);
const clearFilter = (): void => void Object.assign(filter, { q: '', fav: false, period: '', diet: '', group: '' } satisfies Filter);

/** The babies that have hatched, and an egg for each that has not. A baby hops and peeps, today's egg can be opened here too. */
function nestHtml(): string {
  const l = lang();
  const left = Object.keys(BABIES).filter((id) => !state.hatched.includes(id)).length;
  const waiting = eggToday();
  const babies = [...state.hatched].reverse().map((id) => { const d = byId.get(id); return d ? `<li><button type="button" data-baby="${id}"><img src="${babySrc(id, state.cute)}" alt="" loading="lazy"><span lang="la">${softName(d.name)}</span></button></li>` : ''; });
  const eggs = Array.from({ length: Math.max(left, waiting ? 1 : 0) }, (_, i) => `<li><button type="button"${waiting && !i ? ' class="ready"' : ''} aria-label="${t(l, waiting && !i ? 'eggToday' : 'anEgg')}"><img src="img/baby/egg.webp" alt="" loading="lazy"></button></li>`);
  if (waiting) babies.unshift(eggs.shift()!); // the one to open comes first
  return `<section class="mine-row nest"><h2>${t(l, 'babies')}</h2><p role="status">${state.hatched.length} / ${Object.keys(BABIES).length}</p><ul>${babies.join('')}${eggs.join('')}</ul><p class="baby-fact" aria-live="polite" hidden></p></section>`;
}

/** The best known animal of each period stands for it on its filter: the three landscapes look alike when they are small. */
const STAR: Record<Period, string> = { triassic: 'coelophysis', jurassic: 'stegosaurus', cretaceous: 'tyrannosaurus-rex' };

/** The collection: every animal in a grid (locked ones as dark shapes that lead to their challenge), a search field and filters. */
function renderFavorites(): void {
  const l = lang();
  if (filtering() && !filterDinos(DINOS, filter, state.favorites, l).length) clearFilter(); // never come back to an empty page
  const have = collected();
  const mine = DINOS.filter((d) => isOpen(d) && paintings.of(d.id).length);
  // A picture on every choice: a child who cannot read filters too.
  const pick = (key: 'period' | 'diet' | 'group', value: string, label: string, picture: string): string =>
    `<button type="button" class="pick" data-f="${key}" data-v="${value}" aria-pressed="${filter[key] === value}"><span class="pick-pic" data-pic="${key}">${picture}</span>${label.replace(/(\S)(saurier|saurs|ödlor|reptiler)/, '$1&shy;$2')}</button>`;
  const shape: Record<Group, string> = { dinosaur: 'triceratops', pterosaur: 'pteranodon', marine: 'plesiosaurus' };
  const food: Record<Diet, Parameters<typeof drawMeal>[0]['pics']> = { carnivore: ['meat'], herbivore: ['plants'], piscivore: ['fish'], omnivore: ['plants', 'lizard'] };
  view.innerHTML = `
    <section class="collection">
      ${have === DINOS.length ? `<section class="all-mine">${paradeHtml(DINOS, (id) => artSrc(id, state.cute))}<h2>${t(l, 'allYours')}</h2><p>${icon('challenge')}${t(l, 'goldFrames')}: ${state.gold.length} / ${DINOS.length}</p><a class="chip" href="#/utmaning">${t(l, 'winGold')}</a></section>` : ''}
      <div class="find-row">
      <p class="win-count wide" aria-label="${t(l, 'collected')}: ${have} ${l === 'sv' ? 'av' : 'of'} ${DINOS.length}"><span class="collect"><i style="width:${Math.round((100 * have) / DINOS.length)}%"></i></span>${have} / ${DINOS.length}</p>
      <details class="find"${filtering() ? ' open' : ''}>
      <summary class="chip">${icon('search')} ${t(l, 'find')}</summary>
      <div class="search-line"><input type="search" id="q" class="search" placeholder="${t(l, 'search')}" aria-label="${t(l, 'searchLabel')}" autocomplete="off" enterkeyhint="search"></div>
      <div class="filters">
        <div><button type="button" class="pick" data-f="fav" aria-pressed="${filter.fav}"><span class="pick-pic" data-pic="fav">${icon('heart')}</span>${t(l, 'favorites')}</button>${GROUPS.map((g) => pick('group', g, groupName(l, g), `<img src="${sideSrc(shape[g])}" alt="">`)).join('')}</div>
        <div>${PERIODS.map((p) => pick('period', p, periodName(l, p), `<img${isOpen(byId.get(STAR[p])!) ? '' : ' class="shade"'} src="${artSrc(STAR[p], state.cute)}" alt="">`)).join('')}</div>
        <div>${DIETS.map((d) => pick('diet', d, dietName(l, d), drawMeal({ pics: food[d] }))).join('')}</div>
      </div>
      </details>
      </div>
      <div class="shelves">
      ${mine.length ? `<section class="mine-row"><h2>${t(l, 'myPainted')}</h2><ul>${mine.map((d) => `<li><a class="tile" href="#/mala/${d.id}">${artHtml(d)}<span lang="la">${softName(d.name)}</span></a></li>`).join('')}</ul><p>${t(l, 'myPaintedHow')}</p></section>` : ''}
      ${nestHtml()}
      </div>
      <div class="found-top"><p class="hint" role="status"></p><button type="button" class="chip show-all">${icon('close')} ${t(l, 'showAll')}</button></div>
      <div id="found"></div>
      ${holdHow(l)}
    </section>`;
  view.querySelectorAll<HTMLImageElement>('.mine-row:not(.nest) img').forEach((img, i) => showPainted(img, mine[i]!.id, paintings.of(mine[i]!.id), artSrc(mine[i]!.id, state.cute)));
  const q = view.querySelector<HTMLInputElement>('#q')!;
  q.value = filter.q;
  const found = view.querySelector<HTMLElement>('#found')!;
  let armed = 0;
  let armedAt = 0;
  const withChoice = (b: HTMLElement): Filter => (b.dataset.f === 'fav' ? { ...filter, fav: true } : { ...filter, [b.dataset.f!]: b.dataset.v });
  const draw = (): void => {
    clearTimeout(armed); // the button is drawn anew, so a waiting confirm goes with the old one
    armed = 0;
    const hits = filterDinos(DINOS, filter, state.favorites, l);
    const shown = filter.q ? hits : mineFirst(hits, state.won, isOpen); // a search has the best answer first
    // A choice that would leave nothing is dimmed. Pressed all the same, it starts over from itself (below), so no choice is dead or empty.
    for (const b of view.querySelectorAll<HTMLElement>('[data-f]')) b.classList.toggle('none', b.getAttribute('aria-pressed') === 'false' && !filterDinos(DINOS, withChoice(b), state.favorites, l).length);
    const meant = shown.length ? [] : nearest(DINOS, filter.q, l);
    view.querySelector('.collection .hint')!.textContent = meant.length ? t(l, 'didYouMean') : `${shown.length} ${t(l, shown.length === 1 ? 'animal' : 'animals')}`;
    view.querySelector<HTMLElement>('.found-top')!.hidden = !filtering();
    view.querySelector('.collection')!.classList.toggle('typing', !!filter.q.trim());
    view.querySelector('.collection')!.classList.toggle('meant', !!meant.length);
    found.innerHTML = shown.length || meant.length
      ? `<ul class="grid">${(shown.length ? shown : meant).map((d) => `<li class="${edges(d)}">${tileHtml(d, isNew(d.id) ? `<b class="badge new">${t(l, 'newCard')}</b>` : '')}${isOpen(d) ? `<button type="button" class="say-btn" data-sound="${d.id}-say-${l}" aria-label="${t(l, 'sayName')}: ${d.name}">${icon('sound')}</button>` : ''}</li>`).join('')}</ul>
        ${filter.fav && shown.length ? `<button type="button" id="clear-favs" class="row danger clear-favs">${t(l, 'clearFavs')}</button>` : ''}`
      : filter.fav && !state.favorites.length
        ? `<div class="empty-favorites"><div class="empty-tile">${icon('heart')}</div><p>${t(l, 'noFavorites')}</p><a class="chip" href="#/">${t(l, 'deck')}</a></div>`
        : `<div class="empty-favorites"><div class="empty-tile">${icon('search')}</div><p>${t(l, 'noMatch')}</p><button type="button" class="big primary show-all">${icon('again')}${t(l, 'emptyReset')}</button></div>`;
  };
  draw();
  view.querySelector('.filters [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); // on a phone the choices are one long row
  /** On a small phone the filters fill the screen: after a choice what was found comes up in their place. */
  const showFound = (): void => {
    const first = found.querySelector('.tile');
    if (filtering() && first && first.getBoundingClientRect().top > view.getBoundingClientRect().bottom - 120) view.querySelector('.found-top')!.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  };
  q.addEventListener('input', () => { filter.q = q.value; draw(); });
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { q.blur(); showFound(); } }); // the phone's keyboard goes away
  view.querySelector('.filters')!.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLElement>('[data-f]');
    if (!btn) return;
    const key = btn.dataset.f as 'fav' | 'period' | 'diet' | 'group';
    if (btn.classList.contains('none')) { clearFilter(); q.value = ''; }
    // One choice of each kind; a second press on the chosen one takes it away.
    if (key === 'fav') filter.fav = !filter.fav;
    else (filter[key] as string) = filter[key] === btn.dataset.v ? '' : btn.dataset.v!;
    view.querySelectorAll<HTMLElement>('[data-f]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === 'fav' ? filter.fav : filter[b.dataset.f as 'period'] === b.dataset.v)));
    if (btn.getAttribute('aria-pressed') === 'true') say(key === 'fav' ? 'favourites' : `${key}-${btn.dataset.v}`); // the word on it, for a child who cannot read it
    draw();
    showFound();
  });
  view.querySelector('.collection')!.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('.show-all')) return;
    clearFilter();
    q.value = '';
    for (const b of view.querySelectorAll('[data-f]')) b.setAttribute('aria-pressed', 'false');
    draw();
    view.querySelector<HTMLElement>('.find summary')!.focus({ preventScroll: true }); // the button itself is gone now
  });
  view.querySelector('.nest')?.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    const img = b.querySelector('img')!;
    const id = b.dataset.baby;
    if (id) {
      hello(id, img);
      const fact = view.querySelector<HTMLElement>('.baby-fact')!;
      fact.hidden = false;
      fact.innerHTML = `<b lang="la">${byId.get(id)!.name}</b> ${readable(l, byId.get(id)!, 'baby', BABIES[id]![l])}`;
      for (const o of view.querySelectorAll('[data-baby]')) o.classList.toggle('on', o === b);
      return;
    }
    if (eggToday()) { hatch(); return; }
    if (!state.muted) chime('crack');
    view.querySelector('.nest p')!.textContent = t(l, 'eggTomorrow');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) img.animate([{ rotate: '0deg' }, { rotate: '-12deg' }, { rotate: '10deg' }, { rotate: '-5deg' }, { rotate: '0deg' }], 450);
  });
  found.addEventListener('click', (e) => {
    const tile = (e.target as Element).closest<HTMLAnchorElement>('.tile');
    if (tile) Object.assign(leftAt, { id: tile.hash.slice('#/dino/'.length), top: view.scrollTop });
    // Two taps, like the reset in parent mode: a child taps things to see what happens.
    const clear = (e.target as Element).closest<HTMLButtonElement>('#clear-favs');
    if (!clear) return;
    if (armed && performance.now() - armedAt < 600) return; // a double tap is one tap
    if (!armed) {
      armedAt = performance.now();
      clear.textContent = t(l, 'clearFavsSure');
      clear.classList.add('confirm');
      armed = window.setTimeout(() => { armed = 0; clear.textContent = t(l, 'clearFavs'); clear.classList.remove('confirm'); }, 4000);
      return;
    }
    clearTimeout(armed);
    update(() => { state.favorites = []; });
    render();
  });
}

/** An animal as a tile that leads to its page, or to its challenge when it is not won yet. Decoded before it is drawn: otherwise a fast scroll shows empty tiles. */
const tileHtml = (d: Dino, badge = ''): string => `<a class="tile${isOpen(d) ? '' : ' locked'}" href="#/dino/${d.id}">${artHtml(d).replace('<img ', '<img loading="lazy" ').replace('"async"', '"sync"').replace(/<\/div>$/, `${badge}</div>`)}<span lang="la">${softName(d.name)}</span></a>`;

/** The open animal before or after this one, round and round in the catalogue's order. A locked one would be a challenge in the middle of a walk. */
function neighbour(d: Dino, step: 1 | -1): Dino {
  const open = DINOS.filter(isOpen);
  return open[(open.indexOf(d) + step + open.length) % open.length]!;
}

function renderDetail(d: Dino): void {
  const l = lang();
  const isFav = state.favorites.includes(d.id);
  const [before, after] = [neighbour(d, -1), neighbour(d, 1)];
  const { kin, seaOnly, sameTime } = related(d, DINOS);
  const row = (title: string, animals: Dino[]): string => (animals.length ? `<section style="--n:${animals.length}"><h3>${title}</h3><ul>${animals.map((o) => `<li>${tileHtml(o)}</li>`).join('')}</ul></section>` : '');
  const go = (rel: 'prev' | 'next', o: Dino, key: 'prevAnimal' | 'nextAnimal'): string =>
    `<a class="go-${rel}" rel="${rel}" href="#/dino/${o.id}"><img src="${artSrc(o.id, state.cute)}" alt="" loading="lazy"><span>${t(l, key)}<b lang="la">${softName(o.name)}</b></span></a>`;
  view.innerHTML = `
    <article class="detail">
      <div class="detail-top">
        <a class="chip" href="${backTo}">${icon('next')} ${t(l, 'back')}</a>
        <a class="round step" rel="prev" href="#/dino/${before.id}" aria-label="${t(l, 'prevAnimal')}: ${before.name}">${icon('left')}</a>
        <a class="round step" rel="next" href="#/dino/${after.id}" aria-label="${t(l, 'nextAnimal')}: ${after.name}">${icon('right')}</a>
        <button type="button" id="fav" class="round heart${isFav ? ' on' : ''}" aria-pressed="${isFav}" aria-label="${t(l, 'favourite')}">${icon('heart')}</button>
      </div>
      <div class="detail-head">
        ${artHtml(d, true)}
        ${introHtml(d)}
        <div class="read-all"><button type="button" class="chip" aria-pressed="false">${icon('sound')}<span>${t(l, 'readAll')}</span></button></div>
      </div>
      <div class="pics">${scaleHtml(d)}${picsHtml(d)}${closerHtml(d)}</div>
      <div class="detail-read">${readHtml(d)}</div>
      <div class="detail-long">${longHtml(d)}</div>
      <div class="detail-sources">${sourcesHtml(d)}</div>
      <div class="related">${row(t(l, seaOnly ? 'moreSea' : 'kin'), kin)}${row(t(l, 'sameTime'), sameTime)}</div>
      <div class="pager">${go('prev', before, 'prevAnimal')}${go('next', after, 'nextAnimal')}</div>
    </article>`;
  fitScale(view, d);
  // Two columns are never equally long: the sources go under the shorter one (style.css, .detail-sources.left).
  const [pics, long, sources] = ['.pics', '.detail-long', '.detail-sources'].map((s) => view.querySelector<HTMLElement>(s)!) as [HTMLElement, HTMLElement, HTMLElement];
  new ResizeObserver(() => sources.classList.toggle('left', long.getBoundingClientRect().bottom < pics.getBoundingClientRect().bottom)).observe(pics);
  const readAll = view.querySelector<HTMLElement>('.read-all')!;
  if (view.querySelectorAll('.detail [data-read]').length < 2) readAll.remove();
  else readAll.firstElementChild!.addEventListener('click', () => readPage(readAll.firstElementChild as HTMLButtonElement));
  const picture = view.querySelector<HTMLImageElement>('.detail .art img');
  picture?.addEventListener('click', (e) => { if (!state.muted && onAnimal(picture, e.clientX, e.clientY)) roar(d.id, picture); });
  const baby = view.querySelector<HTMLElement>('.detail .art img.baby');
  baby?.addEventListener('click', () => hop(d.id, baby));
  view.querySelector('#print-dino')!.addEventListener('click', () => void printSheet(dinoSheet(d)));
  view.querySelector('#fav')!.addEventListener('click', () => {
    update(() => { if (state.favorites.includes(d.id) === isFav) state.favorites = toggleFavorite(state.favorites, d.id); });
    render();
    view.querySelector<HTMLElement>('#fav')?.focus(); // the page is rebuilt: keep keyboard and screen reader on the heart
  });
}

/** Reads every part of the page that has a clip, one after the other, and brings each into sight. The same button, any other sound or leaving the page ends it. */
function readPage(btn: HTMLButtonElement): void {
  const show = (on: boolean): void => {
    btn.setAttribute('aria-pressed', String(on));
    btn.innerHTML = `${icon(on ? 'stop' : 'sound')}<span>${t(lang(), on ? 'stopReading' : 'readAll')}</span>`;
  };
  if (btn.ariaPressed === 'true') return quiet();
  const parts = [...view.querySelectorAll<HTMLElement>('.detail [data-read]')];
  const stop = (): void => show(false);
  show(true);
  playLines(parts.map((p) => [readSrc(p.dataset.read!)]), () => btn.isConnected, (i, elapsed) => {
    const part = parts[i]!;
    part.closest('details')?.setAttribute('open', '');
    const section = part.closest<HTMLElement>('section, details, .lead')!;
    (section.offsetHeight < view.clientHeight * 0.8 ? section : part.closest('p') ?? section).scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
    lightWords(part.dataset.read!, elapsed);
  }, stop, stop);
}

/** `id` is the card asked for with "Vinn mig", or `silver/<id>` for one of the child's own; without it the card of a round already begun is the prize, or else the next one to win. */
function renderChallenge(id: string, level?: Level): void {
  const l = lang();
  const asked = byId.get(id) ?? byId.get(state.round?.id ?? '');
  const own = byId.get(/^silver\/(.+)/.exec(id)?.[1] ?? '');
  const dull = (d: Dino): boolean => !state.silver.includes(d.id);
  const polish = !!toWin().length && !!own && isOpen(own) && !notWon(own) && dull(own);
  const target = polish ? own : asked && notWon(asked) ? asked : toWin()[0];
  const repeat = !target;
  const open = DINOS.filter(isOpen);
  // With every card won: a golden frame for one that has none, then a silver edge for one without, and when all have both, any of them.
  const plain = [open.filter((d) => !state.gold.includes(d.id)), open.filter(dull), open].find((some) => some.length)!;
  const prize = target ?? open.find((d) => d.id === state.round?.id) ?? shuffle(Math.random, plain)[0]!;
  const lately = [...state.asked];
  renderLevelPicker(view, {
    lang: l,
    dinos: DINOS,
    matchPool: DINOS.filter(isOpen),
    target: prize,
    wonCount: state.won.length,
    repeat,
    gold: state.gold,
    polish,
    silver: state.silver,
    // The cards won last first. Not before the first card is won: that one is the thing to do then.
    toSilver: repeat || polish || !state.won.length ? [] : mineFirst(open, state.won, (d) => !notWon(d)).filter((d) => !notWon(d) && dull(d)).slice(0, 3),
    asked: lately,
    level,
    rung: state.rung,
    begun: state.round?.id === prize.id ? state.round : null,
    artHtml,
    cardText: (id, sentence) => readPart(l, byId.get(id)!, sentence),
    art: (id) => artSrc(id, state.cute),
    baby: (id) => babySrc(id, state.cute),
    oneMore(lv) {
      history.replaceState(null, '', '#/utmaning');
      renderChallenge('', lv);
    },
    onStar: (lv, right, slips) => update(() => { state.round = { id: prize.id, level: lv, right, slips }; }),
    onAnswer: (skill, atOnce) => update(() => { state.practice = practise(state.practice, skill, atOnce); state.asked = [...lately]; }),
    onWin(d, rung, silver) {
      update(() => {
        state.round = null;
        state.rung = rung;
        if (silver && dull(d)) state.silver = [...state.silver, d.id];
        if (repeat && !state.gold.includes(d.id)) state.gold = [...state.gold, d.id];
        if (repeat || state.won.includes(d.id)) return;
        state.won = [...state.won, d.id];
        state.wonOn = { ...state.wonOn, [d.id]: today() };
      });
      // Ask the browser not to clear the collection when it tidies up (Safari drops a whole site at a time). No prompt in Safari and Chrome.
      void navigator.storage?.persist?.().catch(() => {});
      deal(d.id); // the new card on top, and the next to win dealt in
      renderNav();
    },
    roar(d) { if (!state.muted) play(roarSrc(d.id, state.cute)); },
    chime(kind, step) { if (!state.muted) chime(kind, step); },
    say,
    hasClip: (key) => (key.startsWith('read/') ? !!readUrl(key) : hasLine(key)),
    sayName(id) { if (!state.muted) play(`audio/${id}-say-${lang()}.mp3`); },
    speak(lines, alive, onPart, done) {
      if (state.muted) return false;
      playLines(lines.map((line) => line.map((key) => readUrl(key) ?? (key.startsWith('name/') ? `audio/${key.slice(5)}-say-${lang()}.mp3` : `audio/prompt-${key}-${lang()}.mp3`))), alive, onPart, done);
      return true;
    },
  });
}

/** `read/<id>-<part>`: that part of the animal's page, when its clip says what the page says now. */
function readUrl(line: string): string | null {
  const [, id, key] = /^read\/(.+)-(time|food|place|colour|facts)$/.exec(line) ?? [];
  const d = byId.get(id ?? '');
  if (!d) return null;
  return clipFor(lang(), d, key!, key === 'colour' ? colourNote(lang(), d) : pageText(lang(), d, key as PageKey)) && readSrc(clipName(lang(), d, key!));
}

/** The hand over the challenge, until something is won, but only the first three times the deck is opened. */
let pointing = false;
function pointAtPlay(): void {
  const showing = (['play1', 'play2', 'play3'] as const).find((tip) => !state.tips.includes(tip));
  pointing = !!showing && !state.won.length && state.hatched.length > 0;
  if (pointing) update(() => { state.tips = [...state.tips, showing!]; });
}

function renderNav(): void {
  const l = lang();
  const h = location.hash;
  const card = backTo === '#/tidslinje' ? 'time' : backTo === '#/' ? 'deck' : 'fav';
  const here = parentOpen ? '' : h.startsWith('#/utmaning') ? 'play' : h.startsWith('#/scen') || h === '#/natt' ? 'scene' : h.startsWith('#/tidslinje') ? 'time' : h.startsWith('#/dino/') || (/^#\/(mala|spring|bada)\//.test(h) && paintFrom !== '#/') ? card : h.startsWith('#/favoriter') ? 'fav' : 'deck';
  const cur = (k: string) => (k === here ? ' aria-current="page"' : '');
  nav.innerHTML = `
    <a href="#/"${cur('deck')}><span class="ico">${icon('deck')}</span><span>${t(l, 'deck')}</span></a>
    <a href="#/utmaning"${cur('play')} aria-label="${t(l, 'challenge')}, ${collected()} ${l === 'sv' ? 'av' : 'of'} ${DINOS.length}"><span class="ico">${icon('challenge')}${pointing && (h === '' || h === '#/') && !state.won.length ? `<span class="point" aria-hidden="true">${icon('hand')}</span>` : ''}</span><span>${t(l, 'challenge')}</span></a>
    <a href="#/scen"${cur('scene')}><span class="ico">${icon('scene')}</span><span>${t(l, 'scene')}</span></a>
    <a href="#/tidslinje"${cur('time')}><span class="ico">${icon('timeline')}</span><span>${t(l, 'timeline')}</span></a>
    <a href="#/favoriter"${cur('fav')}><span class="ico">${icon('album')}${isNew(state.won.at(-1)) ? `<b class="badge"><span class="visually-hidden">${t(l, 'newCard')}, </span></b>` : ''}</span><span>${t(l, 'collection')}</span></a>`;
}

/** What the whole page shows of the settings: its language, and no sound buttons when sound is off. */
function applySettings(): void {
  document.documentElement.lang = lang();
  document.title = t(lang(), 'title');
  parentBtn.setAttribute('aria-label', `${t(lang(), 'parent')}: ${t(lang(), 'holdHint')}`);
  document.documentElement.classList.toggle('muted', state.muted);
}

// The address drawn last.
let drawn = '';

/** `visit`: false when another tab's save draws the page again. */
function render(visit = true): void {
  applySettings();
  const hash = location.hash;
  // The animal to come back to in the grid: the one whose page was open last, which the arrows may have moved on from the one tapped.
  const last = drawn.startsWith('#/dino/') ? drawn.slice('#/dino/'.length) : '';
  const backInGrid = hash === '#/favoriter' && backTo === hash && !!last && !!leftAt.id;
  const before = drawn;
  drawn = hash;
  if (hash === '#/tidslinje' || hash === '#/favoriter') backTo = hash;
  if (hash !== '#/foralder') parentOpen = false;
  // What was begun is left: the time that was up is up now.
  if (visit && !parentOpen && due() && !asleep()) update(() => { state.sleptOn = today(); });
  showMoon();
  if (view.querySelector('.read-all [aria-pressed="true"]')) quiet(); // the page being read is left
  if (visit && /^#\/(spring|bada)\//.test(before)) quiet(); // and so is the end of a game
  if (before.startsWith('#/dino/')) pageTops.set(before, view.scrollTop);
  nav.hidden = asleep() && !parentOpen;
  if (nav.hidden) return renderSleep();
  view.scrollTop = 0; // a long favourites list scrolled down would open the next view halfway down
  const dino = hash.startsWith('#/dino/') ? byId.get(hash.slice('#/dino/'.length)) : undefined;
  // A card keeps its list in the history entry, so "back" still leads there after a reload or a return from another page.
  const beenHere = typeof history.state?.backTo === 'string'; // a new visit has no state yet
  if (dino) { if (beenHere) backTo = history.state.backTo; else history.replaceState({ backTo }, ''); }
  const toPaint = hash.startsWith('#/mala/') ? byId.get(hash.slice('#/mala/'.length)) : undefined;
  const running = hash.startsWith('#/spring/') ? byId.get(hash.slice('#/spring/'.length)) : undefined;
  const toRun = running && canRun(running) ? running : undefined;
  const toBath = hash.startsWith('#/bada/') ? byId.get(hash.slice('#/bada/'.length)) : undefined;
  const from = toPaint ?? toRun ?? toBath;
  if (from) {
    const kept = history.state as { backTo?: unknown; paintFrom?: unknown } | null;
    const back = (to: unknown): string => (to === `#/dino/${from.id}` || to === '#/favoriter' ? to : '#/');
    if (typeof kept?.paintFrom === 'string') {
      paintFrom = back(kept.paintFrom);
      if (typeof kept.backTo === 'string') backTo = kept.backTo;
    } else {
      paintFrom = back(before);
      history.replaceState({ backTo, paintFrom }, '');
    }
  }
  // The deck stands in for an address it does not belong to (parent mode after a reload, a card that does not exist): the address and the navigation say deck too.
  if ((hash === '#/foralder' && !parentOpen) || (hash.startsWith('#/dino/') && !dino) || (hash.startsWith('#/mala/') && !toPaint) || (hash.startsWith('#/spring/') && !toRun) || (hash.startsWith('#/bada/') && !toBath)) history.replaceState(null, '', '#/');
  if (parentOpen) {
    // Any of the four can change which cards are open or what the page says: rebuild the deck order and the navigation.
    const saved = (change: () => void): void => {
      update(change);
      deal();
      applySettings();
      renderNav();
    };
    renderParent(view, {
      state,
      build: __BUILD__,
      // A getter: the summary is drawn again after every switch, and a reset empties it.
      get progress() {
        return {
          won: collected(),
          toWin: DINOS.length,
          hatched: state.hatched.length,
          babies: Object.keys(BABIES).length,
          latest: state.won.slice(-3).reverse().map((id) => softName(byId.get(id)?.name ?? id)),
          week: wonThisWeek(state.wonOn, today()).map((id) => softName(byId.get(id)?.name ?? id)),
        };
      },
      // A getter as well: unlocking every card changes who can be printed.
      get printable() {
        return DINOS.filter(isOpen);
      },
      print: (ids) => void printSheet(...ids.flatMap((id) => { const d = byId.get(id); return d ? [dinoSheet(d)] : []; })),
      // The new value is the opposite of what was here at the press, not of what another tab may just have saved.
      toggleUnlock() { const unlockAll = !state.unlockAll; saved(() => { state.unlockAll = unlockAll; }); },
      toggleMute() { const muted = !state.muted; saved(() => { state.muted = muted; }); },
      toggleCute() { const cute = !state.cute; saved(() => { state.cute = cute; }); },
      toggleLang() { const to = state.lang === 'sv' ? 'en' : 'sv'; saved(() => { state.lang = to; }); },
      get left() { return minutesLeft(state.played, today(), state.timer); },
      get asleep() { return asleep(); },
      // Choosing a time gives the whole of it, from now, and wakes the dinosaurs.
      setTimer: (minutes) => saved(() => { state.timer = minutes; state.sleptOn = ''; state.played = { day: '', ms: 0 }; }),
      gate: parentGate,
      reset: () => saved(() => { Object.assign(state, resetCollection(state)); paintings.reset(); }),
      backup: () => JSON.stringify({ ...state, timer: undefined, sleptOn: undefined, played: undefined, paint: paintings.file() }),
      wonIn: (raw) => collected(parseState(raw, ids, state.lang).won),
      restore: (raw) => saved(() => { Object.assign(state, restoreInto(state, parseState(raw, ids, state.lang))); paintings.restore(raw); }),
    });
  } else if (dino && isOpen(dino)) {
    if (isNew(dino.id)) update(() => { state.seen = markSeen(state.seen, dino.id); });
    renderDetail(dino);
    if (beenHere) view.scrollTop = pageTops.get(hash) ?? 0;
    document.title = `${dino.name} | Dinodeck`;
    // A new page: a screen reader starts at its name, and Tab goes on from there.
    if (visit && before && before !== hash) view.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
    // Its name, once, for a child who came from the collection. Not when stepping from animal to animal: that would be a chant.
    if (visit && before === '#/favoriter') sayName(dino.id);
  }
  else if (dino) renderChallenge(dino.id);
  else if (toPaint && isOpen(toPaint)) renderPaint(view, { lang: lang(), dino: toPaint, store: paintings, back: paintFrom });
  else if (toPaint) renderChallenge(toPaint.id);
  else if (toRun && isOpen(toRun)) renderRun(view, { ...gameWith(toRun), chime: (kind, step) => { if (!state.muted) chime(kind, step); }, say, others: DINOS.filter((d) => isOpen(d) && d.period === toRun.period && d.group === 'dinosaur' && d.id !== toRun.id).map((d) => d.id), art: (id) => artSrc(id, state.cute), next: () => nextToRun(toRun, DINOS.filter((d) => isOpen(d) && canRun(d)), (id) => state.games[id]?.charms ?? 0) });
  else if (toRun) renderChallenge(toRun.id);
  else if (toBath && isOpen(toBath)) renderBath(view, { ...gameWith(toBath), chime: (kind) => { if (!state.muted) chime(kind); }, hush, say });
  else if (toBath) renderChallenge(toBath.id);
  else if (hash.startsWith('#/utmaning')) renderChallenge(hash.slice('#/utmaning/'.length));
  else if (hash === '#/natt') renderTorch(view, { lang: lang(), open: DINOS.filter(isOpen), babies: DINOS.filter((d) => isOpen(d) && d.id in BABIES).map((d) => d.id), bg: state.scene.bg, art: (id) => artSrc(id, state.cute), baby: (id) => babySrc(id, state.cute), roar: (id, el) => roar(id, el, true), hop: (id, el) => { hop(id, el); setTimeout(() => { if (el.isConnected) sayName(id); }, 700); }, chime: (kind, step) => { if (!state.muted) chime(kind, step); }, say });
  else if (hash.startsWith('#/scen')) {
    const { scene, tips } = state; // the one on the page: a save reads in the other tab's state, scene included
    const [, , selectId, mine] = hash.split('/');
    const open = DINOS.filter(isOpen);
    renderScene(view, { lang: lang(), open, scene, visit, selectId, selectMine: mine === 'min', painted: new Set(open.map((d) => d.id).filter((id) => paintings.of(id).length)), art: (id) => artSrc(id, state.cute), charms: (id) => state.games[id]?.charms ?? 0, showMine: (img, id) => showPainted(img, id, paintings.of(id), artSrc(id, state.cute)), tips, save: () => update(() => { Object.assign(state, { scene, tips }); }), print: (scene) => void printSheet(sceneSheet(scene)), roar, sayName, tell, say, chime: (kind) => { if (!state.muted) chime(kind); }, hush });
  } else if (hash.startsWith('#/tidslinje')) renderTimeline(view, { lang: lang(), dinos: DINOS, isOpen, art: (id) => artSrc(id, state.cute), say, hasLine, chime: (kind) => { if (!state.muted) chime(kind); }, peep: () => { if (!state.muted) peep('bird', 1); }, latest: state.won.at(-1), meet: (key) => { if (!state.muted && (key === 'sabre' || key === 'mammoth')) play(`audio/after-${key}.mp3`, undefined, () => say(key)); else say(key); } });
  else if (hash.startsWith('#/favoriter')) {
    renderFavorites();
    if (backInGrid) {
      view.scrollTop = leftAt.top;
      const tile = view.querySelector<HTMLElement>(`#found .tile[href="#/dino/${last}"]`);
      tile?.focus({ preventScroll: true }); // the keyboard goes on from the same card
      if (last !== leftAt.id) tile?.scrollIntoView({ block: 'nearest' });
    }
  }
  else {
    renderDeck();
    if (visit) pointAtPlay();
  }
  renderNav();
}

attachHold(
  parentBtn,
  () => {
    parentOpen = true;
    delete parentBtn.dataset.hint;
    if (location.hash === '#/foralder') render();
    else location.hash = '#/foralder';
  },
  () => {
    // A short tap only says how it opens.
    parentBtn.dataset.hint = t(lang(), 'holdHow');
    setTimeout(() => delete parentBtn.dataset.hint, 6000);
  },
);
// Offline: the service worker saves the whole app. Not in dev, where it would serve yesterday's code.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* no offline this time, the app still works */ });
}

// Enter held down clicks a button over and over: one press, one card, one switch, never past a "sure?". The scene's size buttons may repeat.
// The arrows turn the deck wherever the focus is, the card itself included.
document.addEventListener('keydown', (e) => {
  const move = keyMove(e.key);
  if (!move || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.target as Element).closest('input') || document.querySelector('dialog[open]')) return;
  const card = view.querySelector('#deck') && topCard();
  if (card) {
    if (move === 'save' && (e.target as Element).closest('.back')) return; // up scrolls the text that is being read
    e.preventDefault();
    if (move === 'prev') previous();
    else turn(card, move === 'save' ? 1 : -1);
  }
  const dir = move === 'next' ? 1 : move === 'prev' ? -1 : 0;
  if (!dir) return;
  // On an animal's page they turn to the next or the previous one.
  view.querySelector<HTMLAnchorElement>(`.step[rel="${dir > 0 ? 'next' : 'prev'}"]`)?.click();
  // On the timeline they go along the strip.
  view.querySelector('.strip')?.scrollBy({ left: dir * innerWidth * 0.6, behavior: 'smooth' });
});
// Home and End: the first day of the timeline, and today.
document.addEventListener('keydown', (e) => {
  const strip = e.key === 'Home' || e.key === 'End' ? view.querySelector('.strip') : null;
  if (!strip || document.querySelector('dialog[open]')) return;
  e.preventDefault();
  strip.scrollTo({ left: e.key === 'Home' ? 0 : strip.scrollWidth, behavior: calm.matches ? 'auto' : 'smooth' });
});
document.addEventListener('keydown', (e) => { if (e.repeat && e.key === 'Enter' && !(e.target as Element).closest('.tools')) e.preventDefault(); });

// From a card in the deck to its page: "back" there leads to the deck.
document.addEventListener('click', (e) => { if ((e.target as Element).closest('.read-more')) backTo = '#/'; });

// Every "listen" button on the page, wherever it was drawn.
document.addEventListener('click', (e) => {
  const sound = (e.target as Element).closest<HTMLElement>('[data-sound]')?.dataset.sound;
  if (sound && !state.muted) play(`audio/${sound}.mp3`);
  const read = (e.target as Element).closest<HTMLElement>('[data-read]');
  if (read) readOut(read);
});
/** Reads what a listen button stands for. */
function readOut({ dataset: { read: clip, from, to } }: HTMLElement): void {
  if (!state.muted) play(readSrc(clip!), (elapsed) => lightWords(clip!, elapsed), undefined, from && to ? { from: +from, to: +to } : undefined);
}
const readSrc = (clip: string): string => `audio/read/${clip}.mp3`;
/** Lights each word while the voice says it. */
function lightWords(clip: string, elapsed: () => number | null): void {
  const words = [...document.querySelectorAll<HTMLElement>(`.w[data-clip="${clip}"]`)];
  const tick = (): void => {
    const s = elapsed();
    for (const w of words) w.classList.toggle('now', s !== null && s >= +w.dataset.at! && s < +w.dataset.to!);
    if (s !== null) requestAnimationFrame(tick);
  };
  tick();
}

// An animal's page is long and a phone is small: the header goes away on the way down and comes back on the way up (style.css, .down).
let scrolledTo = 0;
view.addEventListener('scroll', () => {
  const top = Math.min(Math.max(view.scrollTop, 0), view.scrollHeight - view.clientHeight); // a bounce at either end is no turn
  if (Math.abs(top - scrolledTo) < 8) return;
  document.body.classList.toggle('down', top > scrolledTo && top > 70);
  scrolledTo = top;
}, { passive: true });

// A second tab tap before the first animation ends skips that animation (render still runs) and rejects its `ready`: not an error.
// A throwing render still surfaces through `updateCallbackDone`.
// Back or a link while the egg or the adult question is open: the dialog belongs to the page being left (the egg stays unopened until its third tap).
window.addEventListener('hashchange', () => {
  document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((d) => d.close());
  return document.startViewTransition ? void document.startViewTransition(() => render()).ready.catch(() => {}) : render();
});
// An installed app is mostly resumed, not reloaded: the next morning's egg must show up without a reload.
document.addEventListener('visibilitychange', () => {
  const onDeck = location.hash === '' || location.hash === '#/';
  if (document.visibilityState === 'visible' && onDeck && !document.querySelector('dialog[open]') && eggToday() !== !!view.querySelector('#egg')) render();
});
// Asleep yesterday, resumed today: a new day wakes the dinosaurs.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !!view.querySelector('.sleep') !== asleep()) render(); });
// The same on a screen that stayed on all night: the first touch or key wakes them.
for (const touch of ['pointerdown', 'keydown']) document.addEventListener(touch, () => { if (view.querySelector('.sleep') && !asleep()) render(); });
// The app open twice (a browser tab and the installed app): take the other copy's saves instead of overwriting them.
window.addEventListener('storage', (e) => {
  if (e.key === PAINT_KEY && location.hash.startsWith('#/scen')) return render(false);
  if (e.key !== KEY) return;
  const before = { ...state };
  Object.assign(state, loadState(ids, state.lang));
  if (onlyPlayed(before, state)) return; // every five seconds from a tab with the play timer on
  applySettings();
  // A game in progress (or its win screen) is not drawn again: a favourite saved over there would throw away the child's stars. Nor a painting under the finger, nor an animal in the middle of a run or a bath.
  if (view.querySelector('.challenge, .paint, .run, .bath')) renderNav();
  else render(false);
});
// On the way to the scene the roar comes when the animal lands, and in a run the first bite comes by itself, and phones only start sound in a tap.
document.addEventListener('click', (e) => { if (!state.muted && (e.target as Element).closest('a[href^="#/scen/"], a[href^="#/spring/"], a[href^="#/bada/"], a[href="#/natt"]')) wakeSound(); });
// Links out of the app go through an adult question (app stores' rule for children's apps).
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLElement>('[data-gate]');
  if (link) parentGate('gateAsk', 'open', () => window.open(link.dataset.gate!, '_blank', 'noopener'));
});

let gate = newGate(Math.random);
/** A multiplication between a child and what only a grown-up should do (src/gate.ts). */
function parentGate(ask: UiKey, ok: UiKey, then: () => void, more = ''): void {
  const l = lang();
  const { a, b } = gate;
  const dialog = document.createElement('dialog');
  dialog.className = 'gate';
  dialog.innerHTML = `
    <form method="dialog" novalidate>
      <p>${t(l, ask)} ${more}</p>
      <label>${a} × ${b} = <input name="answer" inputmode="numeric" autocomplete="off" size="3"></label>
      <p class="hint" aria-live="polite"></p>
      <div class="gate-actions">
        <button type="button" class="chip" value="cancel">${t(l, 'cancel')}</button>
        <button class="chip" name="ok" value="ok">${t(l, ok)}</button>
      </div>
    </form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form')!;
  dialog.querySelector<HTMLButtonElement>('[value=cancel]')!.addEventListener('click', () => dialog.close());
  const note = dialog.querySelector('.hint')!;
  /** Shut while the pause lasts, also when the box is opened anew during it. */
  const rest = (): void => {
    const left = gate.until - Date.now();
    if (left <= 0) return;
    note.textContent = t(l, 'gateWait');
    form.answer.disabled = form.ok.disabled = true;
    setTimeout(() => {
      if (!dialog.isConnected) return;
      form.answer.disabled = form.ok.disabled = false;
      note.textContent = '';
      form.answer.focus();
    }, left);
  };
  form.addEventListener('submit', (e) => {
    const given = form.answer.value.trim();
    const verdict = given && tryGate(gate, Number(given), Date.now());
    if (verdict === 'right') { gate = newGate(Math.random); then(); return; }
    e.preventDefault();
    form.answer.value = '';
    form.answer.focus();
    note.textContent = t(l, given ? 'tryAgain' : 'gateEmpty');
    rest();
  });
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
  rest();
}

// The navigation and the name in the header: a press on the page already open starts it over (no hashchange fires).
for (const el of [nav, document.querySelector('.top')!]) el.addEventListener('click', (e) => {
  const link = (e.target as Element).closest('a');
  if (link && link.getAttribute('href') === location.hash) render();
});
render();
// The timeline picks phone or tablet sizes and its row count once per render: redo it when a tablet is turned.
// Width only: a phone's address bar showing and hiding changes the height while scrolling.
let width = innerWidth;
let turning = 0;
window.addEventListener('resize', () => {
  clearTimeout(turning);
  turning = window.setTimeout(() => {
    if (innerWidth !== width && location.hash.startsWith('#/tidslinje')) render();
    width = innerWidth;
  }, 200);
});
