import { DIG_COLS, DIG_ROWS, LATER_AFTER, LEVELS, SKILL, WINS_NEEDED, again, digAt, drawQuestion, dugOut, freshQuestion, long, nextRung, numberLine as number, shines, swapQuestion, type Herd, type Kind, type Level, type Lines, type Option, type Proof, type Question, type Row, type Rung, type Skill } from './challenge.ts';
import { SHOWS } from './clues.ts';
import { factPic } from './factPics.ts';
import { sideOf, sideSrc } from './side.ts';
import type { Dino, Lang, Period } from './dinos.ts';
import { dietName, nameHtml, num, periodName, softName, t } from './text.ts';
import { BOUNDS, START_MYA, labelAt, midMya } from './timeline.ts';
import { icon } from './icons.ts';

export interface ChallengeContext {
  lang: Lang;
  dinos: readonly Dino[];
  /** The open cards: every question is about these, so the child can know the answer, and locked ones stay a surprise. */
  matchPool: readonly Dino[];
  /** The card being played for. */
  target: Dino;
  wonCount: number;
  /** Every card is won: the round is for a golden frame around `target`. */
  repeat?: boolean;
  /** The animals that have one. */
  gold: readonly string[];
  /** The child's own card once more, for the silver edge it has not got. */
  polish?: boolean;
  /** The cards with a silver edge, and some of the child's own to play for one. */
  silver: readonly string[];
  toSilver: readonly Dino[];
  /** Set by "One more": play straight away at the level just played. */
  level?: Level;
  /** Stars saved from a round for this card that was never finished. */
  begun?: { level: Level; right: number; slips: number } | null;
  /** The last questions asked (src/challenge.ts, freshQuestion), added to here and saved with every answer. */
  asked: string[];
  artHtml(d: Dino): string;
  /** The picture file for an animal in the chosen style (src/cute.ts). */
  art(id: string): string;
  /** The baby's picture in the chosen style. */
  baby(id: string): string;
  oneMore(level: Level): void;
  /** A star short of the win: saved, a phone low on memory reloads the page by itself. */
  onStar(level: Level, right: number, slips: number): void;
  /** How hard the rounds for 8 to 10 are, and after a win how hard the next one is. */
  rung: Rung;
  onWin(d: Dino, rung: Rung, silver: boolean): void;
  /** A question answered, seen for the first time in this round. `atOnce`: without a miss. */
  onAnswer(skill: Skill, atOnce: boolean): void;
  roar(d: Dino): void;
  /** Right, wrong and win sounds; quiet when sound is off. */
  chime(kind: 'right' | 'wrong' | 'win', step?: number): void;
  /** Reads a question aloud (public/audio/prompt-<key>-<lang>.mp3); quiet when sound is off. */
  say(key: string): void;
  /** The line is recorded in the chosen language (see vite.config.ts), or for `read/<id>-<part>` that part of the animal's page. */
  hasClip(key: string): boolean;
  /** A sentence of an animal's card, with the button that reads it where it is recorded. */
  cardText(id: string, sentence: string): string;
  /** Says an animal's name; quiet when sound is off. */
  sayName(id: string): void;
  /** Says sentences put together from clips: a recorded line by its key, an animal's name as `name/<id>`. False when sound is off. */
  speak(lines: Lines, alive: () => boolean, onPart?: (i: number) => void, done?: () => void): boolean;
}

// The ids whose picture has loaded. Filled in the background: a game never waits for a slow picture (19 s on Slow 3G once),
// a silhouette question is only asked about pictures that are here.
// Each with its width divided by its height, for the pictures drawn to scale.
const loaded = new Map<string, number>();

function findImages(dinos: readonly Dino[]): void {
  for (const { id } of dinos) {
    if (loaded.has(id)) continue;
    const img = new Image();
    img.onload = () => loaded.set(id, img.naturalWidth / img.naturalHeight || 1.5);
    img.src = `img/${id}.webp`;
  }
}

const AGES: Record<Level, string[]> = { small: ['3', '4', '5'], mid: ['6', '7'], big: ['8', '9', '10'] };
// Rows of five, as on a hand: a row that breaks wherever the button ends cannot be counted at a glance.
const dots = (n: number): string => (n > 5 ? `${'●'.repeat(5)}<br>${'●'.repeat(Math.min(5, n - 5))}` : '●'.repeat(n));
const sayBtn = (key: string, l: Lang): string => `<button type="button" class="say-btn" data-sound="prompt-${key}-${l}" aria-label="${t(l, 'listen')}">${icon('sound')}</button>`;
/** `back`: stars of questions that come back later in the round, drawn half full. */
const stars = (count: number, l: Lang, back = 0): string => `<div class="progress" role="img" aria-label="${count} ${l === 'sv' ? 'av' : 'of'} ${WINS_NEEDED}">${Array.from({ length: WINS_NEEDED }, (_, i) => `<span class="${i < count ? 'on' : i < count + back ? 'back' : ''}">${icon('challenge').repeat(i >= count && i < count + back ? 2 : 1)}</span>`).join('')}</div>`;

/** How many missed questions come back later in the round, as a new chance with the answers in another order. Guessing takes longer, nothing is ever lost.
 *  The youngest get at most two, so their round stays short. A limit for all, so that every round ends. */
const COMES_BACK: Record<Level, number> = { small: 2, mid: 5, big: 8 };
/** The digits, for a sum that is typed. A keyboard writes straight in the field; a tablet's own never opens over the question. */
const padHtml = (l: Lang, prompt: string, unit: string): string => `<div class="pad">
  <div class="typed"><input type="text" inputmode="none" maxlength="3" autocomplete="off" aria-label="${prompt}">${unit ? `<b>${unit}</b>` : ''}</div>
  <button type="button" data-key="erase" aria-label="${t(l, 'takeAway')}">${icon('erase')}</button><button type="button" data-key="ok" aria-label="${t(l, 'done')}">${icon('check')}</button>
  ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join('')}</div>`;

/** How long the explanation stays before the next question comes by itself, in ms. From 8 years the child reads and goes on when ready. */
const HOLD: Record<Level, number> = { small: 3400, mid: 5000, big: Infinity };

/** How long the youngest may look before the question is said once more, in ms. */
const IDLE_MS = 8500;

// Short buzzes where the device has them (Android); iPhones ignore this.
const buzz = (pattern: number | number[]): void => { try { navigator.vibrate?.(pattern); } catch { /* not allowed here */ } };

/**
 * Covers the line drawing with stone that a finger, a mouse or the Dig button scrapes away. Calls `done` once, when enough is gone.
 * Progress is counted on a coarse grid (challenge.ts), not from the pixels.
 */
function stone(box: HTMLElement, btn: HTMLButtonElement, done: () => void): void {
  const canvas = box.querySelector('canvas')!;
  const w = (canvas.width = box.clientWidth || 300);
  const h = (canvas.height = box.clientHeight || 200);
  const g = canvas.getContext('2d');
  if (!g) return done(); // no canvas: the drawing is simply shown
  g.fillStyle = '#8d8377';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = i % 2 ? 'rgba(60, 52, 44, .22)' : 'rgba(255, 248, 235, .16)';
    g.beginPath();
    g.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 22, 3 + Math.random() * 10, Math.random() * 3, 0, 7);
    g.fill();
  }
  g.globalCompositeOperation = 'destination-out';
  g.lineCap = 'round';
  g.lineWidth = (2 * w) / DIG_COLS;
  const cleared = new Set<number>();
  const check = (): void => {
    if (!dugOut(cleared)) return;
    canvas.remove();
    done(); // before the button goes: hiding it drops the focus that done() moves on
    btn.hidden = true;
  };
  let last: [number, number] | null = null;
  const scrape = (e: PointerEvent): void => {
    if (!e.buttons && e.type !== 'pointerdown') return;
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * w;
    const y = ((e.clientY - r.top) / r.height) * h;
    const [fromX, fromY] = last ?? [x, y];
    box.querySelector('.dig-hand')?.remove();
    g.beginPath();
    g.arc(x, y, g.lineWidth / 2, 0, 7); // a tap digs a hole as well
    g.fill();
    g.beginPath();
    g.moveTo(fromX, fromY);
    g.lineTo(x, y);
    g.stroke();
    last = [x, y];
    // Every cell along the way, not only where the finger was seen: a quick stroke has few points.
    const steps = Math.max(1, Math.ceil(Math.hypot(x - fromX, y - fromY) / (w / DIG_COLS / 2)));
    for (let i = 1; i <= steps; i++) digAt(cleared, (fromX + ((x - fromX) * i) / steps) / w, (fromY + ((y - fromY) * i) / steps) / h);
    check();
  };
  canvas.addEventListener('pointerdown', (e) => { last = null; canvas.setPointerCapture(e.pointerId); scrape(e); });
  canvas.addEventListener('pointermove', scrape);
  // Without a pointer: every press takes a quarter of the stone, left to right.
  let presses = 0;
  btn.addEventListener('click', () => {
    const cols = DIG_COLS / 4;
    g.clearRect((presses * cols * w) / DIG_COLS, 0, (cols * w) / DIG_COLS, h);
    for (let row = 0; row < DIG_ROWS; row++) for (let col = presses * cols; col < (presses + 1) * cols; col++) cleared.add(row * DIG_COLS + col);
    presses++;
    check();
  });
}

/** Gives every row of animals its length on the screen: one scale for all of them, as large as the box allows. Single animals stand beside each other when that makes them larger. */
function fitRows(view: HTMLElement): void {
  const box = view.querySelector<HTMLElement>('.rows-fig');
  if (!box) return;
  const GAP = 8;
  const rails = [...box.querySelectorAll<HTMLElement>('.rail')].map((el) => ({ el, len: Number(el.dataset.len), n: Number(el.dataset.n), aspect: Number(el.dataset.aspect), label: el.querySelector<HTMLElement>('p')! }));
  const fit = (): void => {
    const [w, h] = [box.clientWidth, box.clientHeight];
    const under = rails.map((r) => r.el.offsetHeight - r.el.querySelector<HTMLElement>('.herd')!.offsetHeight);
    const longest = Math.max(...rails.map((r) => r.len * r.n));
    const stacked = Math.min(w / longest, (h - under.reduce((a, b) => a + b) - GAP * (rails.length - 1)) / rails.reduce((sum, r) => sum + r.len / r.aspect, 0));
    let beside = 0;
    if (rails.length > 1 && rails.every((r) => r.n === 1)) {
      beside = (h - Math.max(...under)) / Math.max(...rails.map((r) => r.len / r.aspect));
      const across = (): number => rails.reduce((sum, r) => sum + Math.max(beside * r.len, r.label.scrollWidth) + 3 * GAP, 0);
      while (beside > stacked && across() > w) beside *= 0.97;
    }
    const u = Math.max(0, stacked, beside);
    box.classList.toggle('beside', beside > stacked);
    box.style.setProperty('--wide', `${u * longest}px`);
    for (const { el, len, n, aspect } of rails) {
      el.style.setProperty('--w', `${u * len * n}px`);
      el.style.setProperty('--h', `${(u * len) / aspect}px`);
    }
  };
  const watch = new ResizeObserver(() => (box.isConnected ? fit() : watch.disconnect()));
  watch.observe(box);
}

/** Puts every label in time beside or under its own dot (timeline.ts, labelAt), and draws the line between them where they are apart. */
function fitTimes(view: HTMLElement): void {
  const box = view.querySelector<HTMLElement>('.times-fig');
  if (!box) return;
  const fit = (): void => {
    const beside = matchMedia('(orientation: landscape)').matches;
    const all = box.getBoundingClientRect();
    for (const life of box.querySelectorAll<HTMLElement>('.life:not(.mid)')) {
      const [img, bar, p] = [life.querySelector('img')!, life.querySelector('i')!.getBoundingClientRect(), life.querySelector('p')!];
      const era = box.querySelector(`[data-bg="${life.dataset.era}"]`)!.getBoundingClientRect();
      const dot = bar.left + bar.width / 2 - all.left;
      // The picture as it is drawn, its box is wider. Near the asteroid it stands a little to the left of its dot.
      const pic = img.getBoundingClientRect();
      const half = Math.min(pic.width, pic.height * (loaded.get(life.dataset.id!) ?? 1.5)) / 2 + Math.abs(pic.left + pic.width / 2 - all.left - dot);
      const x = labelAt(dot, p.offsetWidth, [era.left - all.left + 2, era.right - all.left - 2], box.querySelector('.after')!.getBoundingClientRect().left - all.left, beside ? Math.max(half, bar.width / 2) + 6 : undefined);
      const [from, to] = x > dot ? [dot, x] : [x + p.offsetWidth, dot];
      for (const [key, px] of [['--x', x], ['--from', from], ['--len', Math.max(0, to - from)]] as const) life.style.setProperty(key, `${px}px`);
    }
  };
  const watch = new ResizeObserver(() => (box.isConnected ? fit() : watch.disconnect()));
  watch.observe(box);
}

/** 24 dots flying out from the centre: the win here and the hatched egg. */
export const burstHtml = (): string => `<div class="burst" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 80 : 140; return `<span style="--dx:${Math.round(Math.cos(i * Math.PI / 12) * r)}px;--dy:${Math.round(Math.sin(i * Math.PI / 12) * r)}px"></span>`; }).join('')}</div>`;

/** What the card being played for looks like until then. */
const prizeClass = (ctx: ChallengeContext): string => (ctx.repeat ? 'to-gild' : ctx.polish ? 'to-silver' : 'locked');

// Counts pickers and games drawn: a game whose number has passed must not draw again.
let latest = 0;
/** The one listener for digits typed anywhere, of the latest sum. */
let typing = (_: KeyboardEvent): void => {};
/** The child's animals on a walk: when the last card is won, and over the whole collection after that. */
export const paradeHtml = (animals: readonly Dino[], art: (id: string) => string): string =>
  `<div class="parade" aria-hidden="true">${animals.filter((d) => d.group === 'dinosaur').slice(0, 5).map((d, i) => `<img src="${art(d.id)}" alt="" style="--i:${i}">`).join('')}</div>`;


export function renderLevelPicker(view: HTMLElement, ctx: ChallengeContext): void {
  latest++;
  findImages(ctx.matchPool); // already here, so they are usually in place when the first question comes
  if (ctx.level) return play(view, ctx, ctx.level);
  const l = ctx.lang;
  view.innerHTML = `
    <section class="challenge quiz">
      <div class="prize ${prizeClass(ctx)}">${ctx.artHtml(ctx.target)}</div>
      <h2>${t(l, ctx.repeat ? 'goldFor' : ctx.polish ? 'silverFor' : 'winThis')} ${nameHtml(ctx.target.name)}</h2>
      <p class="hint">${t(l, 'howOld')} ${sayBtn('how-old', l)}</p>
      <div class="levels">
        ${LEVELS.map((lv) => `<button type="button" class="big" data-level="${lv}">${lv === 'big' ? `<b class="title">${t(l, 'scientist')}</b>` : ''}<span class="ages">${AGES[lv].map((age) => `<span>${age}</span>`).join(' ')}</span> <small>${t(l, 'years')}</small>${ctx.begun?.level === lv ? stars(ctx.begun.right, l) : ''}</button>`).join('')}
      </div>
      ${ctx.toSilver.length ? `<div class="silver-row"><p>${t(l, 'silverHow')}</p>${ctx.toSilver.map((d) => `<a class="prize to-silver" href="#/utmaning/silver/${d.id}" aria-label="${t(l, 'silverFor')} ${d.name}">${ctx.artHtml(d)}</a>`).join('')}</div>` : ''}
    </section>`;
  ctx.say('how-old');
  view.querySelectorAll<HTMLButtonElement>('[data-level]').forEach((btn) =>
    btn.addEventListener('click', () => play(view, ctx, btn.dataset.level as Level)),
  );
}

function play(view: HTMLElement, ctx: ChallengeContext, level: Level): void {
  // The child can leave mid-game: the 700 ms pauses must not draw over the next view.
  // The address alone is not enough: Challenge in the menu starts over on the same one.
  const here = location.hash;
  const game = ++latest;
  const gone = (): boolean => location.hash !== here || game !== latest;
  // The same count as in the collection and parent mode: every card the child has, the first ones included.
  const total = ctx.dinos.length;
  const have = Math.min(total, ctx.dinos.filter((d) => d.starter).length + ctx.wonCount + (ctx.repeat || ctx.polish ? 0 : 1));
  /** The very last card: an ending of its own. */
  const finale = !ctx.repeat && !ctx.polish && have === total;
  const gilded = new Set([...ctx.gold, ctx.target.id]).size;
  const byId = new Map(ctx.dinos.map((d) => [d.id, d]));
  const l = ctx.lang;
  const { asked } = ctx;
  let right = ctx.begun?.level === level ? ctx.begun.right : 0;
  const rung: Rung = level === 'big' ? ctx.rung : 0;
  /** Questions that took more than one try. */
  let slips = right ? ctx.begun!.slips : 0;
  const flawless = (): boolean => level === 'big' && !slips;

  const nameOf = (id: string): string => byId.get(id)?.name ?? '';
  // One pass over the text, so a name is wrapped once and moves to the next line in one piece with the mark after it.
  const names = new RegExp(`(${ctx.matchPool.map((d) => d.name).join('|')})([?!.,:]?)`, 'g');
  const withNames = (s: string): string => s.replace(names, (_, name: string, mark: string) => nameHtml(name, mark));

  const optionHtml = (o: Option, i: number): string => {
    if ('text' in o) return `<button type="button" class="big" data-i="${i}">${level === 'small' && /^\d+$/.test(o.text[l]) ? `<span class="answer-dots" aria-hidden="true">${dots(Number(o.text[l]))}</span>` : ''}${softName(o.text[l])}</button>`;
    const d = byId.get(o.dino);
    return d ? `<button type="button" class="big pic" data-i="${i}" aria-label="${d.name}">${ctx.artHtml(d)}${level === 'small' ? '' : `<span class="pic-name" lang="la">${softName(d.name)}</span>`}</button>` : '';
  };
  const pic = (id: string, cls = ''): string => `<img class="${cls}" src="${ctx.art(id)}" alt="">`;

  /** The number a figure gets when it is counted, one after the other. */
  const badge = (n: number, wait = 0): string => `<b style="--wait:${wait}">${n}</b>`;

  /** Figures to count, in groups with a plus between, as large as the room allows (style.css); `numbered` puts 1, 2, 3 under them. */
  const countHtml = (groups: readonly number[], id: string, numbered: boolean): string => {
    const most = Math.max(...groups);
    const up = most < 3 && groups.length === 1 ? 1 : Math.min(most, 2); // columns on an upright screen
    const wide = groups.length === 1 ? most : Math.min(most, 2);
    let nr = 0;
    const figure = (): string => `<i style="--nr:${nr}">${pic(id)}${numbered ? badge(nr + 1, nr) : ''}</i>`;
    const group = (n: number): string => `<span>${Array.from({ length: n }, () => { const html = figure(); nr++; return html; }).join('')}</span>`;
    return `<div class="figures${numbered ? ' numbered' : ''}${groups[0] === 3 && groups.length === 1 ? ' three' : ''}" style="--groups:${groups.length};--up:${up};--up-rows:${groups.reduce((sum, n) => sum + Math.ceil(n / up), 0)};--wide:${wide};--wide-rows:${Math.ceil(most / wide)}">${groups.map(group).join('<b>+</b>')}</div>`;
  };

  const showHtml = (q: Question): string => {
    const s = q.show;
    if (!s) return '';
    if ('n' in s) return `<div class="ask-show count" data-count aria-hidden="true">${countHtml([s.n], s.id, false)}</div>`;
    if ('add' in s) return `<div class="ask-show count" data-count aria-hidden="true">${countHtml(s.add, s.id, false)}</div>`;
    if ('dig' in s) return `<div class="ask-show shape dig"><img src="img/line/${s.dig}.webp" alt=""><canvas aria-hidden="true"></canvas><span class="point dig-hand" aria-hidden="true">${icon('hand')}</span></div>`;
    if ('baby' in s) return `<div class="ask-show shape asked"><img src="${ctx.baby(s.baby)}" alt=""></div>`;
    if ('food' in s) return `<div class="ask-show shape asked food-asked"><img src="img/food/${s.food}.webp" alt=""></div>`;
    if ('sum' in s) return `<div class="ask-show sum" aria-hidden="true"><b>${s.sum}</b>${s.herd ? herdHtml(s.herd) : `<div class="sum-clue">${s.eggs ? eggsHtml(s.eggs) : ''}</div>`}</div>`;
    if ('animal' in s) return `<div class="ask-show shape asked">${pic(s.animal)}</div>`;
    if ('pair' in s) return `<div class="ask-show shape asked pair">${s.pair.map((id) => `<figure>${pic(id)}<figcaption lang="la">${softName(nameOf(id))}</figcaption></figure>`).join('')}</div>`;
    if ('nests' in s) return `<div class="ask-show sum" aria-hidden="true"><div class="sum-clue">${eggsHtml(s.nests)}</div></div>`;
    if ('fact' in s) return `<div class="ask-show fact-fig" aria-hidden="true">${factPic(...s.fact)}</div>`;
    if ('rows' in s) return `<div class="ask-show">${rowsHtml(s.rows, false)}</div>`;
    const d = byId.get(s.silhouette);
    return d ? `<div class="ask-show shape locked">${ctx.artHtml(d)}</div>` : '';
  };

  /** Animals over a bar as long as they were, every row to the same scale (fitRows). The shape from the side, as on the animal's page: a painting or a toy figure seen from the front cannot show a length. */
  const rowsHtml = (rows: readonly Row[], answered: boolean): string => `<div class="rows-fig">${rows.map(({ id, n }) => {
    const m = byId.get(id)!.lengthM;
    const each = long(l, m);
    return `<div class="rail" data-len="${m}" data-n="${n}" data-aspect="${1 / sideOf({ id }).h}"><div class="herd">${`<img src="${sideSrc(id)}" alt="">`.repeat(n)}</div><div class="bar">${`<i>${n > 1 && n < 6 ? `<b>${each}</b>` : ''}</i>`.repeat(n)}</div><p><span lang="la">${nameOf(id)}</span> <b>${n === 1 ? each : answered ? `${n} × ${each} = ${num(l, n * m)} m` : ''}</b></p></div>`;
  }).join('')}</div>`;

  /** A sum as animals: the second number is another animal, or the last ones turn round and walk off, leaving a faint trace. */
  const herdHtml = ({ a, b, minus, ids }: Herd): string => {
    const all = minus ? a : a + b;
    const up = all < 5 ? 2 : all < 10 ? 3 : all < 13 ? 4 : 5; // columns on an upright screen: as large as they can be and still fit
    const tall = all < 7 ? 2 : all < 13 ? 3 : 4; // and on a tablet held upright
    return `<div class="flock" data-count><div style="--gone:${minus ? b : 0};--up:${up};--up-rows:${Math.ceil(all / up)};--tall:${tall};--tall-rows:${Math.ceil(all / tall)};--wide:${Math.min(5, all)};--wide-rows:${Math.ceil(all / 5)}">${Array.from({ length: all }, (_, i) => {
      const gone = minus && i >= a - b;
      const img = pic(ids[!minus && i >= a ? 1 : 0]);
      return gone ? `<i class="walked" style="--nr:${a - 1 - i}">${img}${img}</i>` : `<i>${img}</i>`;
    }).join('')}</div></div>`;
  };

  /** Nests in rows with eggs in them, for multiplication. `split`: from the sixth row in another colour, so 7 rows are seen as 5 and 2. */
  const eggsHtml = ([rows, cols]: readonly [number, number], split = '', gone = 0): string => `<div class="dot-grid ${split}" style="--cols:${cols};--rows:${rows}">${Array.from({ length: rows }, (_, row) => `<span${row > 4 ? ' class="b"' : ''}>${Array.from({ length: cols }, (_, col) => `<i${(rows - row) * cols - col <= gone ? ' class="gone"' : ''}></i>`).join('')}</span>`).join('')}</div>`;

  /** The painting with what shows that it is no dinosaur drawn in: a line along the one long finger, or a ring round a flipper. */
  const pointsHtml = (id: string): string => {
    const wide = 100 * (loaded.get(id) ?? 1.5);
    const [a, b, c] = SHOWS[id]!.map(([x, y]) => [Math.round(x * wide), Math.round(y * 100)] as const);
    const mark = b && c ? `M${a} Q${2 * b[0] - (a![0] + c[0]) / 2} ${2 * b[1] - (a![1] + c[1]) / 2} ${c}` : `M${a![0] - 22} ${a![1]} a22 20 0 1 1 44 0 a22 20 0 1 1 -44 0`;
    return `<svg class="points" viewBox="-4 -8 ${wide + 8} 116" aria-hidden="true"><image href="img/${id}.webp" width="${wide}" height="100"/><path class="under" pathLength="1" d="${mark}"/><path pathLength="1" d="${mark}"/></svg>`;
  };

  /** Ten to a frame, as in the first school years: the second number in its own colour, or crossed out when it is taken away. */
  const frameHtml = ({ a, b, minus }: Herd): string => {
    const all = minus ? a : a + b;
    return `<div class="frames" aria-hidden="true">${Array.from({ length: Math.ceil(all / 10) }, (_, f) => `<div class="ten">${Array.from({ length: 10 }, (_, i) => {
      const at = f * 10 + i;
      return `<i class="${at >= all ? '' : minus ? (at >= a - b ? 'walked' : 'a') : at < a ? 'a' : 'b'}"></i>`;
    }).join('')}</div>`).join('')}</div>`;
  };

  /** The animals over the three periods, each with a bar for the time it lived. Two that lived at the same time are drawn close up, or the overlap would be a dot. */
  const timesHtml = (ids: readonly string[]): string => {
    const shown = ids.map((id) => byId.get(id)!);
    const [from, to] = [Math.max(...shown.map((d) => d.fromMya)), Math.min(...shown.map((d) => d.toMya))];
    const [meetFrom, meetTo] = [Math.min(...shown.map((d) => d.fromMya)), Math.max(...shown.map((d) => d.toMya))];
    const near = shown.length > 1 && meetFrom > meetTo;
    const room = (from - to) * 0.3;
    const [start, end] = near ? [from + room, Math.max(BOUNDS.cretaceous[1], to - room)] : [START_MYA, 54]; // a strip after the asteroid, so the last animals do not stand on the edge
    const pct = (mya: number): number => Math.min(100, Math.max(0, (100 * (start - mya)) / (start - end)));
    const span = (d: Dino): string => near && d.fromMya !== d.toMya ? `${num(l, d.fromMya)} ${l === 'sv' ? 'till' : 'to'} ${num(l, d.toMya)}` : num(l, Math.round(midMya(d)));
    return `<div class="times-fig"${near ? '' : ` style="--after:${100 - pct(BOUNDS.cretaceous[1])}%"`}>${(Object.keys(BOUNDS) as Period[]).filter((p) => BOUNDS[p][0] > end && BOUNDS[p][1] < start).map((p) => `<div class="era" data-bg="${p}" style="left:${pct(BOUNDS[p][0])}%;width:${pct(BOUNDS[p][1]) - pct(BOUNDS[p][0])}%"><b>${periodName(l, p)}</b></div>`).join('')}${near ? '' : `<div class="era after" style="left:${pct(BOUNDS.cretaceous[1])}%;right:0"><b aria-hidden="true">☄️</b><span>${l === 'sv' ? 'Asteroiden' : 'Asteroid'}</span></div>`}${near ? `<div class="together" style="left:${pct(meetFrom)}%;width:${pct(meetTo) - pct(meetFrom)}%"></div>` : ''}${shown.map((d) => {
      const at = pct(midMya(d));
      return `<div class="life${near ? ' mid' : at > 50 ? ' late' : ''}" data-id="${d.id}" data-era="${d.period}" style="--at:${at}%">${pic(d.id)}<i style="left:min(${pct(d.fromMya)}%, 100% - 12px);width:${pct(d.toMya) - pct(d.fromMya)}%"></i><p><span lang="la">${d.name}</span> <br>${l === 'sv' ? 'för ' : ''}${span(d)} ${t(l, 'mya')}</p></div>`;
    }).join('')}</div>`;
  };

  const knowHtml = ({ know: id, sure, guess }: Extract<Proof, { know: string }>): string => {
    const known = byId.get(id)!.colour === 'known';
    const list = (claims: readonly Record<Lang, string>[]): string => `<ul>${claims.map((c) => `<li>${c[l]}</li>`).join('')}</ul>`;
    return `<div class="know-fig"><div class="sure">${known ? pic(id) : `<img class="line" src="img/line/${id}.webp" alt="">`}<h3>${icon('check')}${t(l, 'weKnow')}</h3>${list(sure)}</div>
      <div class="guess-side">${known ? `<span class="hear">${icon('sound')}</span>` : pic(id)}<h3><b aria-hidden="true">?</b>${t(l, 'weGuess')}</h3>${list(guess)}</div></div>`;
  };

  const proofHtml = (p: Proof, kind: Question['kind']): string => {
    if ('counted' in p) return countHtml(p.counted, p.id, true);
    if ('frame' in p) return frameHtml(p.frame);
    if ('grid' in p) return eggsHtml(p.grid, p.gone ? '' : 'split', p.gone);
    if ('fact' in p) return `<div class="fact-fig">${factPic(...p.fact)}</div>`;
    if ('rows' in p) return rowsHtml(p.rows, true);
    if ('times' in p) return timesHtml(p.times);
    if ('know' in p) return knowHtml(p);
    return `<div class="trio trio-${p.trio.length}">${p.trio.map(({ id, food, note, baby, points }) => {
      const whole = ctx.artHtml(byId.get(id)!);
      const art = points ? whole.replace(/<img src[^>]*>/, pointsHtml(id)) : whole;
      const caption = note ? note[l] : food === 'omnivore' ? dietName(l, food) : '';
      const foods = { carnivore: 'meat', herbivore: 'plants', piscivore: 'fish', omnivore: 'plants' } as const;
      return `<figure class="prize${kind === 'silhouette' ? ' reveal' : ''}">${baby ? art.replace(/<\/div>$/, `<img class="baby" src="${ctx.baby(id)}" alt=""></div>`) : art}${food ? `<img class="ate" src="img/food/${foods[food]}.webp" alt="">` : ''}${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
    }).join('')}</div>`;
  };

  /** What the picked animal shows after a miss, without words: its own shape, drawing or baby, what it ate, or a short label. */
  const pictureClue = (q: Question, o: Option, btn: HTMLElement): void => {
    if (q.kind === 'times') view.querySelector('.dot-grid')!.classList.add('split');
    if (q.kind === 'period' && !view.querySelector('.era-strip')) view.querySelector('.ask-show')!.insertAdjacentHTML('beforeend', `<div class="era-strip">${(Object.keys(BOUNDS) as Period[]).map((p) => `<span data-bg="${p}" style="flex:${BOUNDS[p][0] - BOUNDS[p][1]}"><b>${periodName(l, p)}</b><small>${BOUNDS[p][0]}</small></span>`).join('')}<small>${BOUNDS.cretaceous[1]} <span aria-hidden="true">☄️</span></small></div>`);
    // The animals are counted for the child, one after the other.
    view.querySelectorAll<HTMLElement>('[data-count] i:not(.walked)').forEach((fig, i) => {
      fig.querySelector('b')?.remove();
      fig.insertAdjacentHTML('beforeend', badge(i + 1, i));
    });
    if (!('dino' in o)) return;
    if (q.kind === 'silhouette') btn.classList.add('as-shape');
    if (q.kind === 'dig') btn.querySelector('img')!.src = `img/line/${o.dino}.webp`;
    if (q.kind === 'baby') btn.insertAdjacentHTML('beforeend', `<img class="pic-clue" src="${ctx.baby(o.dino)}" alt="">`);
    if (q.show && 'food' in q.show) btn.insertAdjacentHTML('beforeend', `<img class="pic-clue" src="img/food/${q.show.food === 'meat' ? 'plants' : 'meat'}.webp" alt="">`);
    if (o.badge && !btn.querySelector('.pic-clue')) btn.insertAdjacentHTML('beforeend', `<span class="pic-clue">${o.badge[l]}</span>`);
  };

  // What is said: a few recorded lines joined with the animals' names and the numbers. From 8 years only the question, and only when asked for.
  // A sentence with a line that is not recorded is not said at all, never in part.
  const sumLine = ({ a, b, minus }: Herd): string[] => [number(a), minus ? 'minus' : 'plus', number(b)];
  const askLines = (q: Question): Lines => {
    if ('frame' in q.proof) return [sumLine(q.proof.frame), ['sum']];
    // "Who is it?" fits every animal in English. In Swedish the old question is better than none for a child who cannot read the new one.
    if (q.say === 'who-animal' && !ctx.hasClip('who-animal') && (l === 'en' || level === 'small')) return [['who']];
    return q.ask ?? (q.say ? [[q.say]] : []);
  };
  const clueLines = (q: Question, picked: Option): Lines => {
    if (q.kind === 'count' || q.kind === 'add') return [['clue-count']];
    if ('frame' in q.proof) return [[q.proof.frame.minus ? 'clue-left' : 'clue-count']];
    if (q.kind === 'baby' && 'dino' in picked) return [['baby-of', `name/${picked.dino}`]];
    const line = q.show && 'food' in q.show ? (q.show.food === 'meat' ? 'ate-plants' : 'ate-meat') : { silhouette: 'looks', dig: 'looks', size: 'not-longest', odd: 'is-dinosaur' }[q.kind as string];
    return line && 'dino' in picked ? [[`name/${picked.dino}`, line], ...(q.show && 'food' in q.show ? askLines(q) : [])] : [];
  };
  const whyLines = (q: Question): Lines => {
    if (q.said) return q.said;
    if ('counted' in q.proof) {
      const [a, b] = q.proof.counted as [number, number?];
      if (b) return [[number(a), 'and', number(b), 'is', number(a + b)]];
      return a === 1 ? [['one-dinosaur']] : [...Array.from({ length: a }, (_, i) => [number(i + 1)]), [number(a), 'dinosaurs']];
    }
    if ('frame' in q.proof) return [[...sumLine(q.proof.frame), 'is', q.options[q.answer]! as { text: Record<Lang, string> }].map((x) => (typeof x === 'string' ? x : number(Number(x.text[l]))))];
    const right = q.options[q.answer]!;
    if (!('dino' in right)) return [];
    const name = `name/${right.dino}`;
    if (q.kind === 'baby') return [['baby-of', name]];
    if (q.show && 'food' in q.show) return q.show.food === 'meat' ? [[name, 'ate-meat'], ['others-plants']] : [[name, 'ate-plants'], ['others-meat']];
    if (q.kind === 'size') return [[name, 'longest-was']];
    if (q.kind === 'odd') return [[name, byId.get(right.dino)?.group === 'pterosaur' ? 'was-flying' : 'was-sea']];
    return [];
  };
  const recorded = (lines: Lines): boolean => lines.length > 0 && lines.flat().every((key) => key.startsWith('name/') || ctx.hasClip(key));
  // Every tap and every new screen ends what is being said.
  let moment = 0;
  /** True while it talks. `follow`: the clip that says "one", from there each number is shown as it is said. */
  const speak = (lines: Lines, follow?: number, onPart?: (i: number) => void, done?: () => void): boolean => {
    const mine = ++moment;
    const figs = [...view.querySelectorAll<HTMLElement>('.figures i, .flock i:not(.walked)')];
    const showAll = (): void => { for (const fig of figs) fig.classList.remove('unsaid'); };
    showAll(); // what was being counted is cut off here
    if (!recorded(lines)) return false;
    if (follow !== undefined) for (const fig of figs) fig.classList.add('unsaid');
    let talking = true;
    const started = ctx.speak(lines, () => mine === moment && !gone(),
      (i) => { onPart?.(i); if (follow !== undefined) figs[i - follow]?.classList.remove('unsaid'); },
      () => { talking = false; showAll(); done?.(); });
    if (!started) showAll();
    return started && talking;
  };

  /** Questions answered only after a miss: they come back when the other stars are in. */
  const waiting: Question[] = [];
  /** Missed once already: a second time another question takes its place, so a child who guesses does not meet the same two over and over. */
  const missed = new Set<string>();
  const kinds: Kind[] = []; // of this round, the last one last
  const draw = (step: number) => (used?: readonly Kind[], only?: Kind): Question =>
    drawQuestion(level, Math.random, ctx.matchPool, ctx.matchPool.map((d) => d.id).filter((id) => loaded.has(id)), step, ctx.wonCount >= LATER_AFTER, used, only, rung);
  let backs = 0;
  let last: Question | undefined;
  /** The stars, and the card being played for at the end of the row. */
  const top = (): string => `<div class="quiz-top">${stars(right, l, waiting.length)}<span class="played-for prize ${prizeClass(ctx)}" aria-hidden="true">${ctx.artHtml(ctx.target)}</span></div>`;

  const ask = (): void => {
    if (gone()) return;
    const step = right + waiting.length;
    // Never the same kind twice in a row, so the question just asked does not come straight back either: a new one is asked in its place.
    const returned = step >= WINS_NEEDED ? waiting.find((w) => w.kind !== last?.kind) : undefined;
    const q = returned ? again(Math.random, returned) : freshQuestion(asked, () => draw(Math.min(step, WINS_NEEDED - 1))(kinds));
    const focus = last !== undefined;
    last = q;
    kinds.push(q.kind);
    let misses = 0;
    const spoken = recorded(askLines(q));
    moment++;
    const words = q.options.some((o) => 'text' in o && !/^\d+(\sm)?$/.test(o.text[l]));
    const optionsHtml = `<div class="options${words ? ' words' : q.show ? '' : ' rows'}" data-n="${q.options.length}">${q.options.map(optionHtml).join('')}</div>`;
    // Where the animals land, first to last, as they are pressed in order.
    const slots = q.inOrder ? `<ol class="slots" aria-hidden="true">${q.inOrder.map((_, i) => `<li>${i + 1}</li>`).join('')}</ol>` : '';
    const textOf = (o: Option): string => ('text' in o ? o.text[l] : '');
    view.innerHTML = `
      <section class="challenge quiz" data-level="${level}" data-kind="${q.kind}">
        ${top()}
        ${showHtml(q)}
        <h2 tabindex="-1"${level === 'small' || (q.show && 'sum' in q.show && q.kind !== 'missing') ? ' class="visually-hidden"' : ''}>${withNames(q.prompt[l])}</h2>
        <div class="ask">${spoken ? `<button type="button" class="say-btn" data-ask aria-label="${t(l, 'listen')}">${icon('sound')}</button>` : ''}<p class="hint" id="msg" aria-live="polite">&nbsp;</p></div>
        ${slots}
        <div class="answers">
          ${q.typed ? padHtml(l, q.prompt[l], textOf(q.options[q.answer]!).replace(/[\d\s]/g, '')) : optionsHtml}
          ${q.kind === 'dig' ? `<button type="button" class="chip" data-dig>${t(l, 'dig')}</button>` : ''}
        </div>
      </section>`;
    if (focus) view.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true }); // the button that had it is gone
    fitRows(view);
    // Read aloud for the two younger levels, a moment after the question appears.
    let counted = 0;
    view.querySelector('[data-count]')?.addEventListener('click', (e) => {
      const fig = (e.target as Element).closest('i');
      if (!fig || fig.classList.contains('walked') || fig.querySelector('b')) return;
      fig.insertAdjacentHTML('beforeend', badge(++counted));
      buzz(8);
      speak([[number(counted)]]);
    });
    const askAloud = (): void => void speak(askLines(q));
    view.querySelector('[data-ask]')?.addEventListener('click', askAloud);
    // A small child who does nothing for a while hears the question once more, and the speaker beckons. Once, and never after a tap.
    let idle: ReturnType<typeof setTimeout> | undefined;
    const wait = (): void => {
      clearTimeout(idle);
      if (level === 'small') idle = setTimeout(() => {
        if (gone() || last !== q) return;
        if (view.querySelector('.dig canvas')) return ctx.say('dig');
        askAloud();
        view.querySelector('[data-ask]')?.classList.add('nudge');
      }, IDLE_MS);
    };
    wait();
    for (const kind of ['pointerdown', 'keydown']) view.querySelector('.challenge')?.addEventListener(kind, () => clearTimeout(idle));
    const digBtn = view.querySelector<HTMLButtonElement>('[data-dig]');
    if (digBtn) {
      // The answers and the spoken question wait until the animal is dug out. Their place is kept, so nothing moves when they come.
      const options = view.querySelector<HTMLElement>('.options')!;
      const msg = view.querySelector('#msg')!;
      options.classList.add('waiting');
      msg.textContent = t(l, 'digHint');
      if (level !== 'big') setTimeout(() => { if (!gone() && view.querySelector('.dig canvas')) ctx.say('dig'); }, 300);
      stone(view.querySelector<HTMLElement>('.shape.dig')!, digBtn, () => {
        const viaButton = document.activeElement === digBtn;
        options.classList.remove('waiting');
        msg.innerHTML = '&nbsp;';
        if (viaButton) options.querySelector<HTMLButtonElement>('[data-i]')?.focus();
        if (spoken && !gone()) askAloud();
        wait();
      });
    } else if (spoken && level !== 'big') setTimeout(() => { if (!gone() && last === q && !misses) askAloud(); }, 300);
    const missAt = (picked: Option, btn: HTMLElement): void => {
      btn.classList.add('wrong');
      buzz([10, 40, 10]);
      ctx.chime('wrong');
      misses++;
      moment++; // the question is not read on over the clue
      view.querySelector('#msg')!.innerHTML = withNames(((misses === 2 && q.second) || picked.clue)?.[l] ?? t(l, 'tryAgain'));
      pictureClue(q, picked, btn);
      if (level === 'big') return;
      // Up to ten are counted aloud for the child, more would take too long.
      const figs = view.querySelectorAll('[data-count] i:not(.walked)').length;
      const numbers = figs && figs <= 10 ? Array.from({ length: figs }, (_, i) => [number(i + 1)]) : [];
      const lines = [...clueLines(q, picked), ...numbers];
      if (!speak(lines, numbers.length ? 1 : undefined)) ctx.say('try-again');
    };
    const answered = (picked: Option, btn: HTMLElement): void => {
      if (misses) slips++;
      if (!returned) ctx.onAnswer(SKILL[q.kind], !misses);
      if (step >= WINS_NEEDED) waiting.splice(Math.max(0, waiting.indexOf(returned!)), 1);
      const back = misses > 0 && backs < COMES_BACK[level];
      if (back) {
        backs++;
        waiting.push(missed.has(q.key) ? swapQuestion(asked, q, draw(Math.max(0, Math.min(step, WINS_NEEDED - 1) - 1))) : q);
        missed.add(q.key);
        if (right) ctx.onStar(level, right, slips); // a round left and gone on with has not forgotten the miss
      } else {
        right++;
        // Saved at once, not after the explanation: the child may leave, or close the app, before the win screen.
        if (right >= WINS_NEEDED) ctx.onWin(ctx.target, level === 'big' ? nextRung(rung, slips) : ctx.rung, shines(slips));
        else ctx.onStar(level, right, slips);
      }
      btn.classList.add('right');
      btn.insertAdjacentHTML('afterbegin', icon('check'));
      buzz(15);
      ctx.chime('right', Math.max(0, right - 1));
      view.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => (b.disabled = true));
      view.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((b) => (b.disabled = true));
      moment++;
      if (level !== 'big' && 'dino' in picked && !recorded(whyLines(q))) setTimeout(() => { if (!gone()) ctx.sayName(picked.dino); }, 350); // after the bell
      setTimeout(() => explain(q, back && (waiting.at(-1) === q ? 'comesBack' : 'anotherComes')), 700);
    };
    /** The pressed button is switched off and would drop the keyboard's place: on to the next one still possible. The clue goes with it, or a screen reader would say the button over it. */
    const focusNext = (after: number): void => {
      const left = [...view.querySelectorAll<HTMLButtonElement>('[data-i]:not(:disabled)')];
      const to = left.find((b) => Number(b.dataset.i) > after) ?? left[0];
      to?.setAttribute('aria-describedby', 'msg');
      to?.focus({ preventScroll: true });
    };
    let placed = 0;
    const wireOptions = (): void => view.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((btn) =>
      btn.addEventListener('click', () => {
        clearTimeout(idle);
        const i = Number(btn.dataset.i);
        const picked = q.options[i]!;
        const next = (): number => (q.inOrder ? q.options.findIndex((o) => 'dino' in o && o.dino === q.inOrder![placed]) : q.answer);
        btn.disabled = true;
        if (i === next()) {
          if (q.inOrder && 'dino' in picked) {
            view.querySelectorAll('.slots li')[placed++]?.insertAdjacentHTML('beforeend', pic(picked.dino));
            if (placed < q.inOrder.length) return settle(btn, picked.dino);
          }
          return answered(picked, btn);
        }
        missAt(picked, btn);
        focusNext(i);
        // After two misses only the right answer is left of three: let it pulse.
        if (view.querySelectorAll('[data-i]:not(:disabled)').length === 1) view.querySelector(`[data-i="${next()}"]`)?.classList.add('hint');
      }),
    );
    /** One more in its place: the others can be tried again for the next one. */
    const settle = (btn: HTMLButtonElement, id: string): void => {
      btn.classList.add('placed');
      btn.classList.remove('hint');
      btn.insertAdjacentHTML('beforeend', `<b class="nr">${placed}</b>`);
      view.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => { if (!b.classList.contains('placed')) { b.disabled = false; b.classList.remove('wrong'); } });
      buzz(8);
      ctx.chime('right', placed - 1);
      moment++;
      view.querySelector('#msg')!.innerHTML = `<span class="visually-hidden">${placed}: ${nameOf(id)}. </span>${t(l, q.kind === 'line' ? 'whoNext' : 'whichNext')}`;
      focusNext(-1);
    };
    if (!q.typed) return wireOptions();
    const field = view.querySelector<HTMLInputElement>('.typed input')!;
    const box = view.querySelector<HTMLElement>('.typed')!;
    field.focus({ preventScroll: true });
    const write = (s: string): void => { field.value = s.replace(/\D/g, '').slice(0, 3); box.classList.remove('wrong'); };
    const check = (): void => {
      if (!field.value || field.disabled || box.classList.contains('wrong')) return; // the same number twice is one try
      if (Number(field.value) === parseInt(textOf(q.options[q.answer]!), 10)) { field.disabled = true; return answered(q.options[q.answer]!, box); }
      missAt(q.options.find((_, i) => i !== q.answer)!, box);
      if (misses < 2) return field.select();
      // Missed twice: the answers to choose from, so that a child who guesses gets on as well. Not at once: a second tap on ready would land on one of them.
      field.disabled = true;
      setTimeout(() => {
        if (gone()) return;
        view.querySelector('.answers')!.innerHTML = optionsHtml;
        wireOptions();
        focusNext(-1);
      }, 700);
    };
    field.addEventListener('input', () => write(field.value));
    field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    const press = (key: string): void => {
      if (field.disabled) return;
      if (key === 'ok') return check();
      // After a miss the next digit starts a new number.
      write(key === 'erase' ? field.value.slice(0, -1) : (box.classList.contains('wrong') ? '' : field.value) + key);
    };
    view.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((btn) => btn.addEventListener('click', () => press(btn.dataset.key!)));
    // A digit is meant for the sum wherever the focus is: on Listen, say. From there the rest goes straight into the field.
    document.removeEventListener('keydown', typing);
    typing = (e: KeyboardEvent): void => {
      if (gone() || last !== q || field.disabled) return document.removeEventListener('keydown', typing);
      const key = e.key === 'Backspace' ? 'erase' : /^\d$/.test(e.key) ? e.key : '';
      if (!key || e.target === field || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      field.focus({ preventScroll: true });
      press(key);
    };
    document.addEventListener('keydown', typing);
  };

  /** The answer explained: a picture that shows it and a sentence, in the same card. */
  const explain = (q: Question, back: false | 'comesBack' | 'anotherComes'): void => {
    if (gone()) return;
    const hold = HOLD[level];
    // From 8 years it is read when asked for, the younger hear it by itself.
    const listen = level === 'big' && recorded(whyLines(q));
    view.innerHTML = `
      <section class="challenge quiz" data-level="${level}" data-kind="${q.kind}">
        ${top()}
        <div class="proof" aria-hidden="true">${proofHtml(q.proof, q.kind)}</div>
        <p class="why" id="why"><span>${'know' in q.proof && !q.said ? ctx.cardText(q.proof.know, q.why[l]) : withNames(q.why[l])}${listen ? ` <button type="button" class="say-btn" data-why aria-label="${t(l, 'listen')}">${icon('sound')}</button>` : ''}</span>${back && level !== 'small' ? ` <small>${t(l, back)}</small>` : ''}</p>
        <button type="button" class="big go-on${hold < Infinity ? ' by-itself' : ''}" style="--hold:${hold}ms" aria-describedby="why">${t(l, 'goOn')}${icon('forward')}</button>
      </section>`;
    fitRows(view);
    fitTimes(view);
    let done = false;
    const next = (): void => {
      if (done || gone()) return;
      done = true;
      if (right >= WINS_NEEDED) won();
      else ask();
    };
    const go = view.querySelector<HTMLButtonElement>('.go-on')!;
    go.addEventListener('click', next);
    go.focus({ preventScroll: true });
    if (listen) view.querySelector('[data-why]')!.addEventListener('click', () => void speak(whyLines(q)));
    const lines = level === 'big' ? [] : whyLines(q);
    const proof = view.querySelector<HTMLElement>('.proof')!;
    // The next question waits until the sentence is finished, but never for a sound that does not come.
    let due = false;
    let talking = true;
    talking = speak(lines, 'counted' in q.proof && q.proof.counted.length === 1 ? 0 : undefined, (i) => { proof.dataset.part = String(i); }, () => { talking = false; if (due) next(); });
    if (hold < Infinity) {
      setTimeout(() => { due = true; if (!talking) next(); }, hold);
      setTimeout(next, hold + 9000);
    }
  };

  const won = (): void => {
    if (gone()) return;
    // The roar comes with the colour, not before the card is shown.
    ctx.chime('win');
    setTimeout(() => { if (!gone()) { ctx.roar(ctx.target); buzz([30, 50, 60]); } }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600);
    if (finale) setTimeout(() => { if (!gone()) ctx.chime('win'); }, 2600); // once more, when they all come walking
    const bar = ctx.repeat ? gilded : have;
    const had = ctx.silver.includes(ctx.target.id);
    const silver = shines(slips) && !had;
    const notes = [...(silver && !ctx.polish ? ['silverWon'] as const : []), ...(flawless() ? ['flawless'] as const : []), ...(flawless() && nextRung(rung, slips) > rung ? ['harderNext'] as const : [])];
    const name = nameHtml(ctx.target.name);
    view.innerHTML = `
      <section class="challenge quiz${finale ? ' finale' : ''}">
        ${stars(WINS_NEEDED, l)}
        <div class="prize reveal${ctx.repeat ? ' gilded' : ''}${silver || had ? ' silvered' : ''}">${ctx.artHtml(ctx.target)}${burstHtml()}</div>
        ${finale ? paradeHtml(ctx.matchPool, ctx.art) : ''}
        <h2>${finale ? t(l, 'allYours') : ctx.repeat ? `${name} ${t(l, 'goldShines')}` : ctx.polish ? (silver ? `${name} ${t(l, 'silverShines')}` : t(l, 'fiveStars')) : `${t(l, 'youWon')} ${nameHtml(ctx.target.name, '!')}`}</h2>
        ${finale ? `<p class="finale-next">${nameHtml(ctx.target.name)} ${t(l, 'wasLast')} ${t(l, 'goldNext')}</p>` : ''}
        ${notes.length ? `<p class="seal${silver ? ' silver' : ''}">${icon(silver ? 'challenge' : 'check')}<span>${notes.map((key) => t(l, key)).join(' ')}</span></p>` : ''}
        <p class="win-count" aria-label="${t(l, ctx.repeat ? 'goldFrames' : 'collected')}: ${bar} ${l === 'sv' ? 'av' : 'of'} ${total}"><span class="collect"><i style="width:${Math.round((100 * bar) / total)}%"></i></span>${ctx.repeat ? `${t(l, 'goldFrames')}: ` : ''}${bar} / ${total}</p>
        <div class="levels win-actions" hidden>
          <a class="big primary" href="#/scen/${ctx.target.id}">${icon('scene')}${t(l, 'display')}</a>
          <button type="button" class="big again">${icon('challenge')}${t(l, finale ? 'winGold' : 'oneMore')}</button>
          ${finale ? '' : `<a class="big secondary" href="#/">${icon('deck')}${l === 'sv' ? 'Till kortleken' : 'To the cards'}</a>`}
        </div>
      </section>`;
    view.querySelector('.again')!.addEventListener('click', () => ctx.oneMore(level));
    setTimeout(() => { const actions = view.querySelector<HTMLElement>('.win-actions'); if (actions) actions.hidden = false; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 1100);
  };

  ask();
}
