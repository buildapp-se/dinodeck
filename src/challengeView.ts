import { DIG_COLS, DIG_ROWS, LATER_AFTER, LEVELS, WINS_NEEDED, again, digAt, drawQuestion, dugOut, freshQuestion, long, type Herd, type Level, type Option, type Proof, type Question, type Row } from './challenge.ts';
import type { Dino, Lang, Period } from './dinos.ts';
import { dietName, nameHtml, num, periodName, softName, t } from './text.ts';
import { BOUNDS, START_MYA, midMya } from './timeline.ts';
import { icon } from './icons.ts';

export interface ChallengeContext {
  lang: Lang;
  dinos: readonly Dino[];
  /** The open cards: every question is about these, so the child can know the answer, and locked ones stay a surprise. */
  matchPool: readonly Dino[];
  /** The card being played for. */
  target: Dino;
  wonCount: number;
  repeat?: boolean;
  /** Set by "One more": play straight away at the level just played. */
  level?: Level;
  /** Stars saved from a round for this card that was never finished. */
  begun?: { level: Level; right: number } | null;
  artHtml(d: Dino): string;
  /** The picture file for an animal in the chosen style (src/cute.ts). */
  art(id: string): string;
  /** The baby's picture in the chosen style. */
  baby(id: string): string;
  oneMore(level: Level): void;
  /** A star short of the win: saved, a phone low on memory reloads the page by itself. */
  onStar(level: Level, right: number): void;
  onWin(d: Dino): void;
  roar(d: Dino): void;
  /** Right, wrong and win sounds; quiet when sound is off. */
  chime(kind: 'right' | 'wrong' | 'win', step?: number): void;
  /** Reads a question aloud (public/audio/prompt-<key>-<lang>.mp3); quiet when sound is off. */
  say(key: string): void;
  /** The line is recorded in the chosen language (see vite.config.ts). */
  hasClip(key: string): boolean;
  /** Says an animal's name; quiet when sound is off. */
  sayName(id: string): void;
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
/** `back`: stars of questions that come back later in the round, drawn as waiting. */
const stars = (count: number, l: Lang, back = 0): string => `<div class="progress" role="img" aria-label="${count} ${l === 'sv' ? 'av' : 'of'} ${WINS_NEEDED}">${Array.from({ length: WINS_NEEDED }, (_, i) => `<span class="${i < count ? 'on' : i < count + back ? 'back' : ''}">${icon('challenge')}</span>`).join('')}</div>`;

/** How many missed questions come back later in the round, as a new chance with the answers in another order. Guessing takes longer, nothing is ever lost.
 *  The youngest get at most two, so their round stays short. A limit for all, so that every round ends. */
const COMES_BACK: Record<Level, number> = { small: 2, mid: 5, big: 8 };
/** How long the explanation stays before the next question comes by itself, in ms. From 8 years the child reads and goes on when ready. */
const HOLD: Record<Level, number> = { small: 3400, mid: 5000, big: Infinity };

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

/** 24 dots flying out from the centre: the win here and the hatched egg. */
export const burstHtml = (): string => `<div class="burst" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 80 : 140; return `<span style="--dx:${Math.round(Math.cos(i * Math.PI / 12) * r)}px;--dy:${Math.round(Math.sin(i * Math.PI / 12) * r)}px"></span>`; }).join('')}</div>`;

// Counts pickers and games drawn: a game whose number has passed must not draw again.
let latest = 0;
// The last questions, kept from one round to the next: "One more" must not start with the one just answered.
const asked: string[] = [];

export function renderLevelPicker(view: HTMLElement, ctx: ChallengeContext): void {
  latest++;
  findImages(ctx.matchPool); // already here, so they are usually in place when the first question comes
  if (ctx.level) return play(view, ctx, ctx.level);
  const l = ctx.lang;
  view.innerHTML = `
    <section class="challenge quiz">
      <div class="prize${ctx.repeat ? '' : ' locked'}">${ctx.artHtml(ctx.target)}</div>
      <h2>${ctx.repeat ? t(l, 'allWon') : `${t(l, 'winThis')} ${nameHtml(ctx.target.name)}`}</h2>
      <p class="hint">${t(l, 'howOld')} ${sayBtn('how-old', l)}</p>
      <div class="levels">
        ${LEVELS.map((lv) => `<button type="button" class="big" data-level="${lv}">${lv === 'big' ? `<b class="title">${t(l, 'scientist')}</b>` : ''}<span class="ages">${AGES[lv].map((age) => `<span>${age}</span>`).join(' ')}</span> <small>${t(l, 'years')}</small>${ctx.begun?.level === lv ? stars(ctx.begun.right, l) : ''}</button>`).join('')}
      </div>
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
  const have = Math.min(total, ctx.dinos.filter((d) => d.starter).length + ctx.wonCount + (ctx.repeat ? 0 : 1));
  const byId = new Map(ctx.dinos.map((d) => [d.id, d]));
  const l = ctx.lang;
  let right = ctx.begun?.level === level ? ctx.begun.right : 0;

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
  const countHtml = (groups: readonly number[], numbered: boolean): string => {
    const most = Math.max(...groups);
    const up = most < 3 && groups.length === 1 ? 1 : Math.min(most, 2); // columns on an upright screen
    const wide = groups.length === 1 ? most : Math.min(most, 2);
    let nr = 0;
    const figure = (): string => `<i style="--nr:${nr}">${pic('tyrannosaurus-rex')}${numbered ? badge(nr + 1, nr) : ''}</i>`;
    const group = (n: number): string => `<span>${Array.from({ length: n }, () => { const html = figure(); nr++; return html; }).join('')}</span>`;
    return `<div class="figures${numbered ? ' numbered' : ''}${groups[0] === 3 && groups.length === 1 ? ' three' : ''}" style="--groups:${groups.length};--up:${up};--up-rows:${groups.reduce((sum, n) => sum + Math.ceil(n / up), 0)};--wide:${wide};--wide-rows:${Math.ceil(most / wide)}">${groups.map(group).join('<b>+</b>')}</div>`;
  };

  const showHtml = (q: Question): string => {
    const s = q.show;
    if (!s) return '';
    if ('n' in s) return `<div class="ask-show count" data-count aria-hidden="true">${countHtml([s.n], false)}</div>`;
    if ('add' in s) return `<div class="ask-show count" data-count aria-hidden="true">${countHtml(s.add, false)}</div>`;
    if ('dig' in s) return `<div class="ask-show shape dig"><img src="img/line/${s.dig}.webp" alt=""><canvas aria-hidden="true"></canvas><span class="point dig-hand" aria-hidden="true">${icon('hand')}</span></div>`;
    if ('baby' in s) return `<div class="ask-show shape asked"><img src="${ctx.baby(s.baby)}" alt=""></div>`;
    if ('food' in s) return `<div class="ask-show shape asked food-asked"><img src="img/food/${s.food}.webp" alt=""></div>`;
    if ('sum' in s) return `<div class="ask-show sum" aria-hidden="true"><b>${s.sum}</b>${s.herd ? herdHtml(s.herd) : '<div class="sum-clue"></div>'}</div>`;
    if ('animal' in s) return `<div class="ask-show shape asked">${pic(s.animal)}</div>`;
    if ('pair' in s) return `<div class="ask-show shape asked pair">${s.pair.map((id) => `<figure>${pic(id)}<figcaption lang="la">${softName(nameOf(id))}</figcaption></figure>`).join('')}</div>`;
    if ('rows' in s) return `<div class="ask-show">${rowsHtml(s.rows, false)}</div>`;
    const d = byId.get(s.silhouette);
    return d ? `<div class="ask-show shape locked">${ctx.artHtml(d)}</div>` : '';
  };

  /** Animals over a bar as long as they were, every row to the same scale (fitRows). The painting, never the toy figure: it shows the real shape. */
  const rowsHtml = (rows: readonly Row[], answered: boolean): string => `<div class="rows-fig">${rows.map(({ id, n }) => {
    const m = byId.get(id)!.lengthM;
    const each = long(l, m);
    return `<div class="rail" data-len="${m}" data-n="${n}" data-aspect="${loaded.get(id) ?? 1.5}"><div class="herd">${`<img src="img/${id}.webp" alt="">`.repeat(n)}</div><div class="bar">${`<i>${n > 1 && n < 6 ? `<b>${each}</b>` : ''}</i>`.repeat(n)}</div><p><span lang="la">${nameOf(id)}</span> <b>${n === 1 ? each : answered ? `${n} × ${each} = ${num(l, n * m)} m` : ''}</b></p></div>`;
  }).join('')}</div>`;

  /** A sum as animals: the second number is another animal, or the last ones turn round and walk off, leaving a faint trace. */
  const herdHtml = ({ a, b, minus }: Herd): string => {
    const all = minus ? a : a + b;
    const up = all < 5 ? 2 : all < 7 ? 3 : all < 13 ? 4 : 5; // columns on an upright screen: as large as they can be and still fit
    return `<div class="flock" data-count><div style="--up:${up};--up-rows:${Math.ceil(all / up)};--wide:${Math.min(10, all)};--wide-rows:${Math.ceil(all / 10)}">${Array.from({ length: all }, (_, i) => {
      const gone = minus && i >= a - b;
      const img = pic(!minus && i >= a ? 'triceratops' : 'tyrannosaurus-rex');
      return gone ? `<i class="walked" style="--nr:${i - a + b}">${img}${img}</i>` : `<i>${img}</i>`;
    }).join('')}</div></div>`;
  };

  /** Ten to a frame, as in the first school years: the second number in its own colour, or crossed out when it is taken away. */
  const frameHtml = ({ a, b, minus }: { a: number; b: number; minus: boolean }): string => {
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
    const [start, end] = near ? [from + room, to - room] : [START_MYA, 54]; // a strip after the asteroid, so the last animals do not stand on the edge
    const pct = (mya: number): number => Math.min(100, Math.max(0, (100 * (start - mya)) / (start - end)));
    const span = (d: Dino): string => near && d.fromMya !== d.toMya ? `${num(l, d.fromMya)} ${l === 'sv' ? 'till' : 'to'} ${num(l, d.toMya)}` : num(l, Math.round(midMya(d)));
    return `<div class="times-fig">${(Object.keys(BOUNDS) as Period[]).filter((p) => BOUNDS[p][0] > end && BOUNDS[p][1] < start).map((p) => `<div class="era" data-bg="${p}" style="left:${pct(BOUNDS[p][0])}%;width:${pct(BOUNDS[p][1]) - pct(BOUNDS[p][0])}%"><b>${periodName(l, p)}</b></div>`).join('')}${near ? '' : `<div class="era after" style="left:${pct(BOUNDS.cretaceous[1])}%;right:0"><b aria-hidden="true">☄️</b></div>`}${near ? `<div class="together" style="left:${pct(meetFrom)}%;width:${pct(meetTo) - pct(meetFrom)}%"></div>` : ''}${shown.map((d) => {
      const at = pct(midMya(d));
      return `<div class="life${near ? ' mid' : at > 50 ? ' late' : ''}" style="--at:${at}%">${pic(d.id)}<i style="left:min(${pct(d.fromMya)}%, 100% - 12px);width:${pct(d.toMya) - pct(d.fromMya)}%"></i><p><span lang="la">${d.name}</span><br>${l === 'sv' ? 'för ' : ''}${span(d)} ${t(l, 'mya')}</p></div>`;
    }).join('')}</div>`;
  };

  const knowHtml = (id: string): string => {
    const known = byId.get(id)!.colour === 'known';
    const list = (keys: ('knowWhere' | 'knowWhen' | 'knowColour' | 'knowSound')[]): string => `<ul>${keys.map((k) => `<li>${t(l, k)}</li>`).join('')}</ul>`;
    return `<div class="know-fig"><div class="sure">${known ? pic(id) : `<img class="line" src="img/line/${id}.webp" alt="">`}<h3>${icon('check')}${t(l, 'weKnow')}</h3>${list(known ? ['knowWhere', 'knowWhen', 'knowColour'] : ['knowWhere', 'knowWhen'])}</div>
      <div class="guess-side">${known ? `<span class="hear">${icon('sound')}</span>` : pic(id)}<h3><b aria-hidden="true">?</b>${t(l, 'weGuess')}</h3>${list(known ? ['knowSound'] : ['knowColour', 'knowSound'])}</div></div>`;
  };

  const proofHtml = (p: Proof, kind: Question['kind']): string => {
    if ('counted' in p) return countHtml(p.counted, true);
    if ('frame' in p) return frameHtml(p.frame);
    if ('grid' in p) return `<div class="dot-grid" style="--cols:${p.grid[1]};--rows:${p.grid[0]}">${Array.from({ length: p.grid[0] * p.grid[1] }, (_, i) => `<i${i >= 5 * p.grid[1] ? ' class="b"' : ''}></i>`).join('')}</div>`;
    if ('rows' in p) return rowsHtml(p.rows, true);
    if ('times' in p) return timesHtml(p.times);
    if ('know' in p) return knowHtml(p.know);
    return `<div class="trio trio-${p.trio.length}">${p.trio.map(({ id, food, note, baby }) => {
      const art = ctx.artHtml(byId.get(id)!);
      const caption = note ? note[l] : food === 'omnivore' ? dietName(l, food) : '';
      const foods = { carnivore: 'meat', herbivore: 'plants', piscivore: 'fish', omnivore: 'plants' } as const;
      return `<figure class="prize${kind === 'silhouette' ? ' reveal' : ''}">${baby ? art.replace(/<\/div>$/, `<img class="baby" src="${ctx.baby(id)}" alt=""></div>`) : art}${food ? `<img class="ate" src="img/food/${foods[food]}.webp" alt="">` : ''}${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
    }).join('')}</div>`;
  };

  /** What the picked animal shows after a miss, without words: its own shape, drawing or baby, what it ate, or a short label. */
  const pictureClue = (q: Question, o: Option, btn: HTMLElement): void => {
    if (q.kind === 'times') view.querySelector('.sum-clue')!.innerHTML = proofHtml(q.proof, q.kind);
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
    if (o.badge) btn.insertAdjacentHTML('beforeend', `<span class="pic-clue">${o.badge[l]}</span>`);
  };

  // Lines that carry the clue and the explanation without reading. Each is played once it is recorded.
  const clueClip = (q: Question): string => {
    if (q.show && 'food' in q.show) return `clue-${q.show.food}`;
    return { count: 'clue-count', add: 'clue-count', math: q.say === 'left' ? 'clue-left' : 'clue-count', silhouette: 'clue-shape', dig: 'clue-shape', baby: 'clue-baby', size: 'clue-longest', odd: 'clue-odd' }[q.kind as string] ?? 'try-again';
  };
  const whyClip = (q: Question): string => {
    if ('counted' in q.proof) return `count-${q.proof.counted.reduce((a, b) => a + b)}`;
    if (q.show && 'food' in q.show) return `why-${q.show.food}`;
    const picked = q.options[q.answer]!;
    if (q.kind === 'odd' && 'dino' in picked) return byId.get(picked.dino)?.group === 'pterosaur' ? 'why-flying' : 'why-sea';
    return `why-${q.kind}`;
  };
  const sayIf = (key: string, instead?: string): void => { if (ctx.hasClip(key)) ctx.say(key); else if (instead) ctx.say(instead); };

  /** Questions answered only after a miss: they come back when the other stars are in. */
  const waiting: Question[] = [];
  let backs = 0;
  let last: Question | undefined;
  /** The stars, and the card being played for at the end of the row. */
  const top = (): string => `<div class="quiz-top">${stars(right, l, waiting.length)}<span class="goal prize${ctx.repeat ? '' : ' locked'}" aria-hidden="true">${ctx.artHtml(ctx.target)}</span></div>`;

  const ask = (): void => {
    if (gone()) return;
    const step = right + waiting.length;
    // Never the same kind twice in a row, so the question just asked does not come straight back either: a new one is asked in its place.
    const returned = step >= WINS_NEEDED ? waiting.find((w) => w.kind !== last?.kind) : undefined;
    const q = returned ? again(Math.random, returned) : freshQuestion(asked, () =>
      drawQuestion(level, Math.random, ctx.matchPool, ctx.matchPool.map((d) => d.id).filter((id) => loaded.has(id)), Math.min(step, WINS_NEEDED - 1), ctx.wonCount >= LATER_AFTER, last?.kind));
    const focus = last !== undefined;
    last = q;
    let misses = 0;
    const say = q.say && ctx.hasClip(q.say) ? q.say : undefined;
    const words = q.options.some((o) => 'text' in o && !/^\d+(\sm)?$/.test(o.text[l]));
    view.innerHTML = `
      <section class="challenge quiz" data-level="${level}" data-kind="${q.kind}">
        ${top()}
        ${showHtml(q)}
        <h2 tabindex="-1"${level === 'small' || (q.show && 'sum' in q.show) ? ' class="visually-hidden"' : ''}>${withNames(q.prompt[l])}</h2>
        <div class="ask">${say ? sayBtn(say, l) : ''}<p class="hint" id="msg" aria-live="polite">&nbsp;</p></div>
        <div class="answers">
          <div class="options${words ? ' words' : q.show ? '' : ' rows'}">${q.options.map(optionHtml).join('')}</div>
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
      sayIf(`number-${counted}`);
    });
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
        if (say && !gone()) ctx.say(say);
      });
    } else if (say && level !== 'big') setTimeout(() => { if (!gone() && last === q) ctx.say(say); }, 300);
    view.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const picked = q.options[Number(btn.dataset.i)]!;
        if (Number(btn.dataset.i) !== q.answer) {
          btn.disabled = true;
          btn.classList.add('wrong');
          buzz([10, 40, 10]);
          ctx.chime('wrong');
          if (level !== 'big') sayIf(clueClip(q), 'try-again');
          view.querySelector('#msg')!.innerHTML = withNames(picked.clue?.[l] ?? t(l, 'tryAgain'));
          pictureClue(q, picked, btn);
          // After two misses only the right answer is left: let it pulse.
          if (++misses === 2) view.querySelector(`[data-i="${q.answer}"]`)?.classList.add('hint');
          return;
        }
        if (step >= WINS_NEEDED) waiting.splice(Math.max(0, waiting.indexOf(returned!)), 1);
        const back = misses > 0 && backs < COMES_BACK[level];
        if (back) {
          backs++;
          waiting.push(q);
        } else {
          right++;
          // Saved at once, not after the explanation: the child may leave, or close the app, before the win screen.
          if (right >= WINS_NEEDED) ctx.onWin(ctx.target);
          else ctx.onStar(level, right);
        }
        btn.classList.add('right');
        btn.insertAdjacentHTML('afterbegin', icon('check'));
        buzz(15);
        ctx.chime('right', Math.max(0, right - 1));
        view.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => (b.disabled = true));
        if (level !== 'big' && 'dino' in picked) setTimeout(() => { if (!gone()) ctx.sayName(picked.dino); }, 350); // after the bell
        setTimeout(() => explain(q, back), 700);
      }),
    );
  };

  /** The answer explained: a picture that shows it and a sentence, in the same card. */
  const explain = (q: Question, back: boolean): void => {
    if (gone()) return;
    const hold = HOLD[level];
    view.innerHTML = `
      <section class="challenge quiz" data-level="${level}" data-kind="${q.kind}">
        ${top()}
        <div class="proof" aria-hidden="true">${proofHtml(q.proof, q.kind)}</div>
        <p class="why" id="why"><span>${withNames(q.why[l])}</span>${back && level !== 'small' ? ` <small>${t(l, 'comesBack')}</small>` : ''}</p>
        <button type="button" class="big go-on${hold < Infinity ? ' by-itself' : ''}" style="--hold:${hold}ms" aria-describedby="why">${t(l, 'goOn')}${icon('forward')}</button>
      </section>`;
    fitRows(view);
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
    if (level !== 'big') setTimeout(() => { if (!done && !gone()) sayIf(whyClip(q)); }, 'dino' in q.options[q.answer]! ? 900 : 0); // after the name
    if (hold < Infinity) setTimeout(next, hold);
  };

  const won = (): void => {
    if (gone()) return;
    // The roar comes with the colour, not before the card is shown.
    ctx.chime('win');
    setTimeout(() => { if (!gone()) { ctx.roar(ctx.target); buzz([30, 50, 60]); } }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600);
    view.innerHTML = `
      <section class="challenge quiz">
        ${stars(WINS_NEEDED, l)}
        <div class="prize reveal">${ctx.artHtml(ctx.target)}${burstHtml()}</div>
        <h2>${t(l, 'youWon')} ${nameHtml(ctx.target.name, '!')}</h2>
        <p class="win-count" aria-label="${have} ${l === 'sv' ? 'av' : 'of'} ${total}"><span class="collect"><i style="width:${Math.round((100 * have) / total)}%"></i></span>${have} / ${total}</p>
        <div class="levels win-actions" hidden>
          <a class="big primary" href="#/scen/${ctx.target.id}">${icon('scene')}${t(l, 'display')}</a>
          <button type="button" class="big again">${icon('challenge')}${t(l, 'oneMore')}</button>
          <a class="big secondary" href="#/">${icon('deck')}${l === 'sv' ? 'Till kortleken' : 'To the cards'}</a>
        </div>
      </section>`;
    view.querySelector('.again')!.addEventListener('click', () => ctx.oneMore(level));
    setTimeout(() => { const actions = view.querySelector<HTMLElement>('.win-actions'); if (actions) actions.hidden = false; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 1100);
  };

  ask();
}
