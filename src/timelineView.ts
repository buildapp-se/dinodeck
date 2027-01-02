import { ASTEROID, BIRD, DUST, STOPS, TRACK } from './after.ts';
import type { Dino, Lang, Period } from './dinos.ts';
import { dragScroll } from './dragScroll.ts';
import { icon } from './icons.ts';
import { PERSON } from './compare.ts';
import { periodName, softName, t } from './text.ts';
import { BOUNDS, FOLD_W, busiest, foldGaps, MAX_PX_PER_MYA, START_MYA, layoutTimelineCompact, myaAt, xAt, type Fold, type Knot } from './timeline.ts';

export interface TimelineContext {
  lang: Lang;
  dinos: readonly Dino[];
  isOpen(d: Dino): boolean;
  /** The picture file for an animal in the chosen style (src/cute.ts). */
  art(id: string): string;
  /** Reads a line aloud, if it is recorded. */
  say(key: string): void;
  hasLine(key: string): boolean;
  chime(kind: 'rumble'): void;
  /** The sound of something that lived after the dinosaurs, where there is one, and then its line. */
  meet(key: string): void;
  /** A small bird's voice. */
  peep(): void;
  /** The animal won last: the strip glides to it the first time it is opened after the win. */
  latest: string | undefined;
}

const IMPACT_W = 260;
const STOP_W = 250;
/** The largest a card gets on a tall screen, as a share of its size on a phone. */
const MAX_SCALE = 1.6;
const PERIODS: readonly Period[] = ['triassic', 'jurassic', 'cretaceous'];
const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Kept between visits, so coming back from a card lands where the child was. A share of the strip: its length follows the screen.
let keptScroll = -1;
// The fact above the strip has been seen: on a low screen it makes room for the animals once the child moves the strip.
let factSeen = false;
// The win already shown.
let shownWin: string | undefined;

export function renderTimeline(view: HTMLElement, ctx: TimelineContext, maxLanes = 5, scale = 1): void {
  const l = ctx.lang;
  const tablet = window.innerWidth >= 900 && window.innerHeight >= 600; // a phone on its side is wide but short
  const ITEM_W = Math.round((tablet ? 112 : 104) * scale);
  const ROW = Math.round((tablet ? 110 : 102) * scale);
  const lanes = tablet && window.innerHeight < 840 ? 4 : maxLanes;
  let PX_PER_MYA = tablet ? 14 : 18;
  let even: ReturnType<typeof layoutTimelineCompact>['items'] = [];
  // The end of the Cretaceous is crowded: a denser catalogue gets a longer strip, never smaller cards.
  for (; PX_PER_MYA <= MAX_PX_PER_MYA * scale; PX_PER_MYA += 2) {
    try { even = layoutTimelineCompact(ctx.dinos, PX_PER_MYA, ITEM_W, lanes).items; break; }
    catch { /* try the next scale */ }
  }
  if (!even.length) throw new Error('Timeline layout could not fit the catalogue');
  const byId = new Map(ctx.dinos.map((d) => [d.id, d]));
  const { items, folds, knots: old } = foldGaps(even, ITEM_W, PX_PER_MYA);

  // After the asteroid nothing is to scale: each step is a picture with its date, and folds stand for the years between.
  const knots: Knot[] = [...old];
  const end66 = old.at(-1)![1];
  let at = end66 + IMPACT_W;
  knots.push([BOUNDS.cretaceous[1], at]);
  const late: Fold[] = [];
  const stopW = Math.round(STOP_W * Math.min(scale, 1.3));
  const stops = STOPS.map((s) => {
    const my = knots.at(-1)![0] - s.mya;
    if (my > 3) { late.push({ x: at - 9, w: FOLD_W + 18, my }); at += FOLD_W; }
    knots.push([s.mya, at]);
    const left = at;
    knots.push([s.mya, (at += stopW)]);
    return { ...s, left };
  });
  const width = at;
  const x = (mya: number): number => xAt(knots, mya);
  const pct = (mya: number): number => ((START_MYA - mya) / START_MYA) * 100;

  // The point of the whole view, in numbers taken from the catalogue.
  const rex = byId.get('tyrannosaurus-rex');
  const stego = byId.get('stegosaurus');
  const gaps = rex && stego
    ? `<div class="mini-gaps">
        <span style="left:${pct(stego.toMya)}%;width:${pct(rex.fromMya) - pct(stego.toMya)}%"><b>${stego.toMya - rex.fromMya}</b> ${t(l, 'myShort')}</span>
        <span style="left:${pct(rex.toMya)}%;width:${100 - pct(rex.toMya)}%"><b>${rex.toMya}</b> ${t(l, 'myShort')}</span>
      </div>
      <p class="mini-note">${t(l, 'closer')}${sayBtn(ctx, 'closer')}</p>`
    : '';
  const miniIcon = (d: Dino | undefined, mya: number): string =>
    d ? `<img src="${ctx.art(d.id)}" alt="" style="left:${pct(mya)}%">` : '';
  const fold = (f: Fold): string => {
    const my = Math.max(1, Math.round(f.my));
    return `<div class="fold" style="left:${f.x}px;width:${f.w}px" role="img" aria-label="${t(l, 'skips')} ${my} ${t(l, 'myShort')}"><span class="tracks">${TRACK.repeat(3)}</span><b>${my}</b><small>${my === 1 ? (l === 'sv' ? 'miljon år' : 'million years') : t(l, 'myShort')}</small></div>`;
  };
  // A date every ten million years, where there is room: not in a fold and not on top of the one before.
  let lastTick = -Infinity;
  const ticks = Array.from({ length: 18 }, (_, i) => 240 - i * 10).flatMap((m) => {
    const px = x(m);
    if (px - lastTick < 330 || px + 200 > end66 || folds.some((f) => px > f.x - 190 && px < f.x + f.w)) return [];
    lastTick = px;
    return [`<span class="tick" style="left:${px}px">${l === 'sv' ? 'för ' : ''}${m} ${t(l, 'mya')}</span>`];
  });

  view.innerHTML = `
    <section class="timeline${factSeen ? ' fact-seen' : ''}">
      <div class="mini">
        <div class="mini-bands">
          ${PERIODS.map((p) => `<i data-bg="${p}" style="flex:${BOUNDS[p][0] - BOUNDS[p][1]}"><b>${periodName(l, p)}</b></i>`).join('')}
          <i style="flex:${BOUNDS.cretaceous[1]}"></i>
          ${miniIcon(stego, stego?.toMya ?? 0)}${miniIcon(rex, rex?.toMya ?? 0)}<svg viewBox="0 0 30 100">${PERSON}</svg>
          <span class="mini-view"></span>
        </div>
        ${gaps}
      </div>
      <div class="strip">
        <div class="track" style="width:${width}px;--lanes:${lanes};--pitch:${ROW}px;--item:${ITEM_W}px;--stop:${stopW}px;--scale:${scale}">
          ${PERIODS.map((p) => `<div class="band" data-bg="${p}" style="left:${x(BOUNDS[p][0])}px;width:${x(BOUNDS[p][1]) - x(BOUNDS[p][0])}px"><b>${periodName(l, p)}${sayBtn(ctx, `period-${p}`)}</b></div>`).join('')}
          ${[...folds, ...late].map(fold).join('')}
          ${ticks.join('')}
          ${items.map((i) => {
            const d = byId.get(i.id)!;
            return `<a class="tl-item${ctx.isOpen(d) ? '' : ' locked'}" href="#/dino/${d.id}" draggable="false" style="left:${i.x}px;--lane:${i.lane}"><img src="${ctx.art(d.id)}" alt="" draggable="false" loading="lazy"><span lang="la">${softName(d.name)}</span></a>`;
          }).join('')}
          <button type="button" class="impact-btn" style="left:${end66}px;width:${IMPACT_W}px"><span class="impact-rock">${ASTEROID}</span><span class="impact-name"><b>${t(l, 'asteroid')}</b><i class="chip">${icon('forward')} ${t(l, 'whatHappened')}</i></span></button>
          <div class="band after" style="left:${stops[0]!.left}px;width:${width - stops[0]!.left}px"><b>${t(l, 'afterDinos')}${sayBtn(ctx, 'period-after')}</b></div>
          ${stops.map((s) => `<button type="button" class="stop" data-key="${s.key}" style="left:${s.left}px"><span class="stop-text"><b>${t(l, s.text[0])}${ctx.hasLine(s.key) ? ` <i class="say-mark">${icon('sound')}</i>` : ''}</b><i>${t(l, s.text[1])}</i><span>${t(l, s.text[2])}</span></span><span class="stop-art">${s.art}</span></button>`).join('')}
        </div>
      </div>
    </section>`;

  const strip = view.querySelector<HTMLElement>('.strip')!;
  // A short phone screen (browser bars showing) cannot hold five rows: use four on a longer strip.
  // 90 = the band's name above the rows plus the year ticks below them, as in style.css.
  const room = (strip.clientHeight - 90) / lanes;
  if (lanes > 4 && room < ROW) return renderTimeline(view, ctx, 4);
  // Shorter still: three, or the animals above the names are too small to tell apart.
  if (lanes > 3 && room < 76) return renderTimeline(view, ctx, 3);
  // A tall screen: larger cards instead of empty sky.
  if (scale === 1 && room > ROW * 1.1) return renderTimeline(view, ctx, lanes, Math.min(MAX_SCALE, room / ROW));
  const box = view.querySelector<HTMLElement>('.mini-view')!;
  // The overview keeps the even scale, so the box is narrow where the strip is long and wide over a fold.
  const showWhere = (): void => {
    const [a, b] = [pct(myaAt(knots, strip.scrollLeft)), pct(myaAt(knots, strip.scrollLeft + strip.clientWidth))];
    box.style.left = `min(${a}%, 100% - 12px)`;
    box.style.width = `max(${b - a}%, 12px)`;
  };
  const periodHere = (): string => {
    const mid = myaAt(knots, strip.scrollLeft + strip.clientWidth / 2);
    return PERIODS.find((p) => mid > BOUNDS[p][1]) ?? 'after';
  };
  // First visit opens where the child's own animals stand closest together.
  const mid = busiest(items.map((i) => ({ x: i.x, open: ctx.isOpen(byId.get(i.id)!) })), strip.clientWidth - ITEM_W);
  strip.scrollLeft = keptScroll >= 0 ? keptScroll * width : mid - strip.clientWidth / 2;
  const won = items.find((i) => i.id === ctx.latest);
  if (won && shownWin !== won.id) {
    shownWin = won.id;
    const left = won.x - strip.clientWidth / 2;
    if (calm()) strip.scrollLeft = left;
    else setTimeout(() => strip.scrollTo({ left, behavior: 'smooth' }), 500); // after the page's own way in
  }
  // Each time the child comes into a new period, its name is said once the strip has come to rest.
  let period = periodHere();
  // The strip also glides by itself: only the child's own move puts the fact away.
  let byHand = false;
  for (const kind of ['pointerdown', 'wheel', 'keydown']) view.querySelector('.timeline')!.addEventListener(kind, () => { byHand = true; }, { passive: true });
  let rest = 0;
  strip.addEventListener('scroll', () => {
    keptScroll = strip.scrollLeft / width;
    showWhere();
    clearTimeout(rest);
    rest = window.setTimeout(() => {
      if (!strip.isConnected) return;
      if (byHand) { factSeen = true; view.querySelector('.timeline')!.classList.add('fact-seen'); }
      if (periodHere() === period) return;
      period = periodHere();
      ctx.say(`period-${period}`);
      if (!calm()) strip.querySelector(`.band${period === 'after' ? '.after' : `[data-bg="${period}"]`} b`)?.animate([{ scale: 1 }, { scale: 1.18 }, { scale: 1 }], 420);
    }, 200);
  }, { passive: true });
  showWhere();

  // A mouse wheel turns down and up; the strip goes sideways. A trackpad that already goes sideways is left alone.
  strip.addEventListener('wheel', (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    e.preventDefault();
    strip.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? strip.clientWidth : 1);
  }, { passive: false });

  // The overview is a handle too: a press or a drag on it moves the strip so that point is in the middle.
  const bands = view.querySelector<HTMLElement>('.mini-bands')!;
  let steering = false;
  const steer = (e: PointerEvent): void => {
    const r = bands.getBoundingClientRect();
    const part = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    strip.scrollLeft = part > 0.985 ? width : x(START_MYA * (1 - part)) - strip.clientWidth / 2;
  };
  bands.addEventListener('pointerdown', (e) => {
    steering = true;
    try { bands.setPointerCapture(e.pointerId); } catch { /* capture is nice-to-have */ }
    steer(e);
  });
  bands.addEventListener('pointermove', (e) => { if (steering) steer(e); });
  const release = (): void => { steering = false; };
  bands.addEventListener('pointerup', release);
  bands.addEventListener('pointercancel', release);

  dragScroll(strip);
  strip.querySelector('.impact-btn')!.addEventListener('click', () => showImpact(ctx));
  for (const stop of strip.querySelectorAll<HTMLElement>('.stop')) stop.addEventListener('click', () => {
    ctx.meet(stop.dataset.key!);
    if (stop.dataset.key === 'penguins') ctx.peep();
    if (calm()) return;
    stop.querySelector('.stop-art')!.animate([{ transform: 'none' }, { transform: 'scale(1.04, .94)', offset: 0.2 }, { transform: 'translateY(-16px) rotate(-2deg)', offset: 0.55 }, { transform: 'scale(1.03, .96)', offset: 0.85 }, { transform: 'none' }], 620);
  });
}

/** A speaker for a line, only where the line is recorded. */
const sayBtn = (ctx: TimelineContext, key: string): string =>
  ctx.hasLine(key) ? ` <button type="button" class="say-btn" data-sound="prompt-${key}-${ctx.lang}" aria-label="${t(ctx.lang, 'listen')}">${icon('sound')}</button>` : '';

const IMPACT = ['impact1', 'impact2', 'impact3', 'impact4', 'impact5'] as const;
// What each page rests on is in docs/research/after-dinosaurs.md.
const SOURCES = [
  ['Natural History Museum', 'https://www.nhm.ac.uk/discover/how-an-asteroid-caused-extinction-of-dinosaurs.html'],
  ['University of Florida', 'https://news.clas.ufl.edu/when-the-dinosaurs-died-the-ferns-survived'],
  ['Audubon', 'https://www.audubon.org/magazine/how-did-bird-ancestors-survive-apocalypse'],
] as const;

/** Why the dinosaurs died out, in five pictures the child turns: nothing moves on by itself, and nothing flashes. */
function showImpact(ctx: TimelineContext): void {
  const l = ctx.lang;
  const dialog = document.createElement('dialog');
  dialog.className = 'hatch impact';
  dialog.setAttribute('aria-label', t(l, 'whatHappened'));
  dialog.innerHTML = `
    <button type="button" class="chip shut" aria-label="${t(l, 'close')}">${icon('close')}</button>
    <div class="impact-pic" aria-hidden="true">
      <img class="impact-land" src="img/bg-cretaceous.webp" alt="">
      <span class="plume">${DUST}</span>
      <span class="impact-rock">${ASTEROID}</span>
      <img class="impact-rex" src="${ctx.art('tyrannosaurus-rex')}" alt=""><img class="impact-tri" src="${ctx.art('triceratops')}" alt="">
      <span class="gloom"></span>
      <span class="ferns">${'<img src="img/food/plants.webp" alt="">'.repeat(7)}</span>
      <span class="birds">${BIRD}${BIRD}${BIRD}</span>
    </div>
    <p class="impact-text" aria-live="polite"></p>
    <div class="impact-go">
      <button type="button" class="round small impact-back" aria-label="${t(l, 'back')}">${icon('next')}</button>
      <span class="impact-dots" aria-hidden="true">${'<i></i>'.repeat(IMPACT.length)}</span>
      <button type="button" class="round go on" aria-label="${t(l, 'next')}">${icon('forward')}</button>
    </div>
    <p class="source">${t(l, 'sources')}: ${SOURCES.map(([name, url]) => `<button type="button" class="link" data-gate="${url}">${name}</button>`).join(', ')}</p>`;
  document.body.append(dialog);
  const on = dialog.querySelector<HTMLButtonElement>('.on')!;
  const back = dialog.querySelector<HTMLButtonElement>('.impact-back')!;
  let step = 0;
  const show = (to: number): void => {
    step = to;
    const last = step === IMPACT.length - 1;
    dialog.dataset.step = String(step + 1);
    dialog.querySelector('.impact-text')!.innerHTML = t(l, IMPACT[step]!) + sayBtn(ctx, IMPACT[step]!);
    dialog.querySelectorAll('.impact-dots i').forEach((dot, i) => dot.classList.toggle('now', i === step));
    back.style.visibility = step ? 'visible' : 'hidden';
    on.innerHTML = icon(last ? 'check' : 'forward');
    on.setAttribute('aria-label', t(l, last ? 'done' : 'next'));
    if (step === 1) ctx.chime('rumble');
    if (last) ctx.peep();
    ctx.say(IMPACT[step]!);
  };
  const next = (): void => { if (step < IMPACT.length - 1) show(step + 1); else dialog.close(); };
  on.addEventListener('click', next);
  // The picture is the biggest thing to press. On the last page it stays, so a happy tapper does not lose the birds.
  dialog.querySelector('.impact-pic')!.addEventListener('click', () => { if (step < IMPACT.length - 1) next(); else ctx.peep(); });
  back.addEventListener('click', () => show(Math.max(0, step - 1)));
  dialog.querySelector('.shut')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove());
  show(0);
  dialog.showModal();
  on.focus();
}
