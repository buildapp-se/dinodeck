import { DIG_COLS, DIG_ROWS, LEVELS, WINS_NEEDED, anyQuestion, digAt, dugOut, freshQuestion, type Level, type Option, type Question } from './challenge.ts';
import type { Dino, Lang } from './dinos.ts';
import { nameHtml, softName, t } from './text.ts';
import { icon } from './icons.ts';

export interface ChallengeContext {
  lang: Lang;
  dinos: readonly Dino[];
  /** Animals that may appear in silhouette questions: open cards only, so locked ones stay a surprise. */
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
}

// The ids whose picture has loaded. Filled in the background: a game never waits for a slow picture (19 s on Slow 3G once),
// a silhouette question is only asked about pictures that are here.
const loaded = new Set<string>();

function findImages(dinos: readonly Dino[]): void {
  for (const { id } of dinos) {
    if (loaded.has(id)) continue;
    const img = new Image();
    img.onload = () => loaded.add(id);
    img.src = `img/${id}.webp`;
  }
}

const AGES: Record<Level, string[]> = { small: ['3', '4', '5'], mid: ['6', '7'], big: ['8', '9', '10'] };
// Rows of five, as on a hand: a row that breaks wherever the button ends cannot be counted at a glance.
const dots = (n: number): string => (n > 5 ? `${'●'.repeat(5)}<br>${'●'.repeat(Math.min(5, n - 5))}` : '●'.repeat(n));
const sayBtn = (key: string, l: Lang): string => `<button type="button" class="say-btn" data-sound="prompt-${key}-${l}" aria-label="${t(l, 'listen')}">${icon('sound')}</button>`;
const stars = (count: number, l: Lang): string => `<div class="progress" role="img" aria-label="${count} ${l === 'sv' ? 'av' : 'of'} ${WINS_NEEDED}">${Array.from({ length: WINS_NEEDED }, (_, i) => `<span class="${i < count ? 'on' : ''}">${icon('challenge')}</span>`).join('')}</div>`;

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
    <section class="challenge">
      <div class="prize${ctx.repeat ? '' : ' locked'}">${ctx.artHtml(ctx.target)}</div>
      <h2>${ctx.repeat ? t(l, 'allWon') : `${t(l, 'winThis')} ${nameHtml(ctx.target.name)}`}</h2>
      <p class="hint">${t(l, 'howOld')} ${sayBtn('how-old', l)}</p>
      <div class="levels">
        ${LEVELS.map((lv) => `<button type="button" class="big" data-level="${lv}"><span class="ages">${AGES[lv].map((age) => `<span>${age}</span>`).join(' ')}</span> <small>${t(l, 'years')}</small>${ctx.begun?.level === lv ? stars(ctx.begun.right, l) : ''}</button>`).join('')}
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
  const toWin = ctx.dinos.filter((d) => !d.starter).length;
  const byId = new Map(ctx.dinos.map((d) => [d.id, d]));
  const l = ctx.lang;
  let right = ctx.begun?.level === level ? ctx.begun.right : 0;

  const optionHtml = (o: Option, i: number): string => {
    if ('text' in o) return `<button type="button" class="big" data-i="${i}">${level === 'small' && /^\d+$/.test(o.text[l]) ? `<span class="answer-dots" aria-hidden="true">${dots(Number(o.text[l]))}</span>` : ''}${softName(o.text[l])}</button>`;
    const d = byId.get(o.dino);
    return d ? `<button type="button" class="big pic" data-i="${i}" aria-label="${d.name}">${ctx.artHtml(d)}</button>` : '';
  };

  const showHtml = (q: Question): string => {
    if (!q.show) return '';
    const dinos = (n: number): string => Array.from({ length: n }, () => `<img src="${ctx.art('tyrannosaurus-rex')}" alt="">`).join('');
    if ('n' in q.show) return `<div class="count" aria-hidden="true">${dinos(q.show.n)}</div>`;
    if ('add' in q.show) return `<div class="count add" aria-hidden="true"><span>${dinos(q.show.add[0])}</span><b>+</b><span>${dinos(q.show.add[1])}</span></div>`;
    if ('dig' in q.show) return `<div class="shape dig"><img src="img/line/${q.show.dig}.webp" alt=""><canvas aria-hidden="true"></canvas><span class="point dig-hand" aria-hidden="true">${icon('hand')}</span></div>`;
    if ('baby' in q.show) return `<div class="shape asked"><img src="${ctx.baby(q.show.baby)}" alt=""></div>`;
    if ('food' in q.show) return `<div class="shape asked food-asked"><img src="img/food/${q.show.food}.webp" alt=""></div>`;
    const d = byId.get(q.show.silhouette);
    return d ? `<div class="shape locked">${ctx.artHtml(d)}</div>` : '';
  };

  let lastKind: Question['kind'] | undefined;
  const ask = (): void => {
    if (gone()) return;
    const withImage = ctx.matchPool.map((d) => d.id).filter((id) => loaded.has(id));
    // Not the same kind twice in a row; until the pictures have loaded there may be only one kind, hence the limit.
    const q = freshQuestion(asked, () => {
      let next = anyQuestion(level, Math.random, ctx.target, ctx.dinos, withImage);
      for (let i = 0; i < 6 && next.kind === lastKind; i++) next = anyQuestion(level, Math.random, ctx.target, ctx.dinos, withImage);
      return next;
    });
    lastKind = q.kind;
    const name = ctx.target.name;
    let misses = 0;
    view.innerHTML = `
      <section class="challenge">
        <p class="win-count" aria-label="${ctx.wonCount} ${l === 'sv' ? 'av' : 'of'} ${toWin}"><span class="collect"><i style="width:${Math.round((100 * ctx.wonCount) / toWin)}%"></i></span>${ctx.wonCount} / ${toWin}</p>
        ${stars(right, l)}
        ${showHtml(q)}
        <h2${level === 'small' ? ' class="visually-hidden"' : ''}>${q.prompt[l].replace(`${name}?`, nameHtml(name, '?')).replace(name + ' ', `${nameHtml(name)} `)}</h2>
        <div class="ask">${q.say ? sayBtn(q.say, l) : ''}<p class="hint" id="msg" aria-live="polite">&nbsp;</p></div>
        <div class="answers">
          <div class="options${q.kind === 'fact' ? ' words' : q.kind === 'size' ? ' rows' : ''}">${q.options.map(optionHtml).join('')}</div>
          ${q.kind === 'dig' ? `<button type="button" class="chip" data-dig>${t(l, 'dig')}</button>` : ''}
        </div>
      </section>`;
    // Read aloud for the two younger levels, a moment after the question appears.
    const say = q.say;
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
    } else if (say && level !== 'big') setTimeout(() => { if (!gone()) ctx.say(say); }, 300);
    view.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (Number(btn.dataset.i) !== q.answer) {
          btn.disabled = true;
          btn.classList.add('wrong');
          buzz([10, 40, 10]);
          ctx.chime('wrong');
          if (level !== 'big') ctx.say('try-again');
          view.querySelector('#msg')!.textContent = t(l, 'tryAgain');
          // After two misses only the right answer is left: let it pulse.
          if (++misses === 2) view.querySelector(`[data-i="${q.answer}"]`)?.classList.add('hint');
          return;
        }
        right++;
        // Saved at once, not after the pause: the child may leave, or close the app, before the win screen.
        if (right >= WINS_NEEDED) ctx.onWin(ctx.target);
        else ctx.onStar(level, right);
        btn.classList.add('right');
        btn.insertAdjacentHTML('afterbegin', icon('check'));
        buzz(15);
        ctx.chime('right', right - 1);
        view.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => (b.disabled = true));
        setTimeout(right >= WINS_NEEDED ? won : ask, 700);
      }),
    );
  };

  const won = (): void => {
    if (gone()) return;
    // The roar comes with the colour, not before the card is shown.
    ctx.chime('win');
    setTimeout(() => { if (!gone()) { ctx.roar(ctx.target); buzz([30, 50, 60]); } }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600);
    view.innerHTML = `
      <section class="challenge">
        ${stars(WINS_NEEDED, l)}
        <div class="prize reveal">${ctx.artHtml(ctx.target)}${burstHtml()}</div>
        <h2>${t(l, 'youWon')} ${nameHtml(ctx.target.name, '!')}</h2>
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
