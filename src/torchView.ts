import type { Dino, Lang, Period } from './dinos.ts';
import { PERIODS } from './collection.ts';
import { icon } from './icons.ts';
import { t } from './text.ts';
import { DWELL_MS, UNDER, cast, hide, lit } from './torch.ts';

export interface TorchContext {
  lang: Lang;
  open: readonly Dino[];
  /** The babies an egg can hold. */
  babies: readonly string[];
  bg: Period;
  art(id: string): string;
  baby(id: string): string;
  /** The roar, and then the animal's name. */
  roar(id: string, el: HTMLElement): void;
  /** A baby's peep and hop, and then its name. */
  hop(id: string, el: HTMLElement): void;
  chime(kind: 'right' | 'win' | 'crack', step?: number): void;
  /** Reads an instruction aloud, for the child who cannot read it. */
  say(key: 'torch' | 'found-all'): void;
}

/** After this long without a find, one of the hidden animals glimmers. */
const HELP_MS = 7000;
/** From the last find to the morning: its roar and its name are heard first. */
const DAWN_MS = 2400;

/** Nights found to the end since the app was opened: each new one has more in it. */
let nights = 0;

/** Night in a landscape: the finger is a torch, and the child's own animals hide in the dark. */
export function renderTorch(view: HTMLElement, ctx: TorchContext): void {
  const { lang: l } = ctx;
  const night = nights;
  const bg = PERIODS[(PERIODS.indexOf(ctx.bg) + night) % PERIODS.length]!;
  let hidden = cast(night, ctx.open, ctx.babies, Math.random);
  view.innerHTML = `
    <section class="run torch">
      <h2 class="visually-hidden">${t(l, 'torch')}</h2>
      <div class="run-top">
        <a class="chip" href="#/scen">${icon('next')} ${t(l, 'back')}</a>
        <div class="night-count" role="img"></div>
      </div>
      <div class="stage run-stage night" data-bg="${bg}">
        <img class="bg" src="img/bg-${bg}.webp" alt="">
        <div class="hiders"></div>
        <div class="dark" aria-hidden="true"></div>
        <span class="point dig-hand" aria-hidden="true">${icon('hand')}</span>
        <p class="run-hint" aria-hidden="true">${t(l, 'torchHint')}</p>
        <p class="eat-note" role="status"></p>
        <div class="run-end"><p></p><div hidden>
          <button type="button" class="big again">${icon('again')}${t(l, 'again')}</button>
          <a class="big" href="#/scen">${icon('scene')}${t(l, 'scene')}</a>
        </div></div>
      </div>
    </section>`;
  const $ = <T extends HTMLElement>(s: string): T => view.querySelector<T>(s)!;
  const [stage, hiders, dark, hand, hint, name, end, count] = ['.night', '.hiders', '.dark', '.dig-hand', '.run-hint', '.eat-note', '.run-end', '.night-count'].map((s) => $(s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  let els: HTMLButtonElement[] = [];
  const found = new Set<number>();
  let light = { x: stage.clientWidth / 2, y: stage.clientHeight * 0.55 };
  let touched = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let help: ReturnType<typeof setTimeout> | undefined;
  let on = -1;
  const picture = (i: number): HTMLImageElement => els[i]!.querySelector('img')!;

  const waitToHelp = (): void => {
    clearTimeout(help);
    els.forEach((el) => el.classList.remove('glimmer'));
    help = setTimeout(() => { if (stage.isConnected) els.find((_, i) => !found.has(i))?.classList.add('glimmer'); }, HELP_MS);
  };
  const say = (): void => { count.setAttribute('aria-label', `${found.size} ${l === 'sv' ? 'av' : 'of'} ${hidden.length}`); };
  const nameOf = (i: number): string => ctx.open.find((d) => d.id === hidden[i]!.id)!.name;
  const greet = (i: number): void => (hidden[i]!.does === 'egg' ? ctx.hop : ctx.roar)(hidden[i]!.id, picture(i));

  const find = (i: number): void => {
    const el = els[i];
    if (!el || found.has(i) || !stage.isConnected) return;
    found.add(i);
    el.classList.add('found');
    el.setAttribute('aria-label', nameOf(i));
    hint.hidden = hand.hidden = true;
    const egg = hidden[i]!.does === 'egg';
    name.textContent = egg ? `${t(l, 'tiny')} ${nameOf(i)}!` : `${t(l, 'found1')} ${nameOf(i)}!`;
    [...count.children].find((c) => c.classList.contains('egg') === egg && !c.classList.contains('on'))?.classList.add('on');
    say();
    if (egg) picture(i).src = ctx.baby(hidden[i]!.id);
    ctx.chime(egg ? 'crack' : 'right', found.size - 1);
    greet(i);
    waitToHelp();
    if (found.size === hidden.length) { clearTimeout(help); setTimeout(dawn, DAWN_MS); }
  };

  const dawn = (): void => {
    if (!stage.isConnected) return;
    nights = night + 1;
    stage.classList.add('dawn');
    ctx.chime('win');
    name.textContent = '';
    end.classList.add('on');
    end.querySelector('p')!.textContent = t(l, 'foundAll');
    // The buttons come a moment later: a finger still searching must not press one.
    setTimeout(() => {
      if (!stage.isConnected) return;
      end.querySelector('div')!.hidden = false;
      ctx.say('found-all');
      if (document.activeElement === document.body || stage.contains(document.activeElement)) $('.again').focus({ preventScroll: true });
      // Nobody stays behind the panel: the flyers come down and say good morning.
      const panel = end.getBoundingClientRect();
      els.forEach((el, i) => {
        const r = picture(i).getBoundingClientRect();
        if (r.top < panel.bottom + 6 && r.right > panel.left && r.left < panel.right) Object.assign(el.style, { top: `${el.offsetTop + panel.bottom + 6 - r.top}px`, zIndex: hidden[i]!.does === 'fly' ? '3' : '' });
      });
    }, 1000);
  };

  const shine = (): void => {
    dark.style.setProperty('--x', `${light.x}px`);
    dark.style.setProperty('--y', `${light.y}px`);
    if (!touched) return; // the light is on, but nothing is found before the child has touched it
    const s = stage.getBoundingClientRect();
    const now = els.findIndex((_, i) => {
      if (found.has(i)) return false;
      const r = picture(i).getBoundingClientRect();
      return lit(light, { left: r.left - s.left, top: r.top - s.top, width: r.width, height: r.height });
    });
    if (now === on) return;
    els[on]?.classList.remove('lit');
    els[now]?.classList.add('lit'); // one that walks stops, surprised
    on = now;
    clearTimeout(timer);
    if (now >= 0) timer = setTimeout(() => { on = -1; find(now); }, DWELL_MS);
  };
  const start = (): void => { touched = true; hand.hidden = true; };
  const point = (e: PointerEvent): void => {
    const r = stage.getBoundingClientRect();
    light = { x: e.clientX - r.left, y: e.clientY - r.top };
    shine();
  };
  stage.addEventListener('pointerdown', (e) => { if (!(e.target as Element).closest('.run-end.on')) { start(); hint.hidden = true; point(e); } });
  stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') start(); point(e); });

  const build = (ratios: readonly number[]): void => {
    hiders.innerHTML = hidden.map((h, i) => `<button type="button" aria-label="${t(l, 'inTheDark')}" data-does="${h.does}"><span><img src="${h.does === 'egg' ? 'img/baby/egg.webp' : ctx.art(h.id)}" alt="" draggable="false" style="aspect-ratio:${1 / ratios[i]!}"></span></button>`).join('');
    els = [...hiders.querySelectorAll('button')];
    count.innerHTML = hidden.map((h) => `<i${h.does === 'egg' ? ' class="egg"' : ''}></i>`).join('');
    // An animal already found says hello again. For a keyboard the focus carries the light, and Enter finds.
    els.forEach((el, i) => {
      el.addEventListener('focus', () => {
        if (!el.matches(':focus-visible')) return;
        const [r, s] = [picture(i).getBoundingClientRect(), stage.getBoundingClientRect()];
        light = { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top };
        start();
        shine();
      });
      el.addEventListener('click', () => { if (found.has(i)) greet(i); else find(i); });
    });
  };
  const seat = (ratios: readonly number[]): void => {
    hide(stage.clientWidth, stage.clientHeight, bg, hidden.map((h, i) => ({ does: h.does, ratio: ratios[i]! })), Math.random).forEach((p, i) => {
      const el = els[i]!;
      Object.assign(el.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.width}px`, zIndex: '' });
      el.style.setProperty('--step', `${p.step}px`);
      el.style.setProperty('--under', `${(1 - UNDER) * 100}%`);
      el.style.setProperty('--wait', `${-Math.random() * 9}s`);
      el.style.order = String(Math.round(p.y + p.height / 2));
      picture(i).classList.toggle('flip', p.flip);
    });
    // The nearer one stands in front.
    const byFeet = els.map((el) => el).sort((a, b) => Number(a.style.order) - Number(b.style.order));
    if (!hiders.contains(document.activeElement)) hiders.append(...byFeet);
  };

  // The shape of each picture decides how much room it takes, so they come first. One that is missing does not hide.
  void Promise.all(hidden.map(async (h) => {
    const img = new Image();
    img.src = h.does === 'egg' ? 'img/baby/egg.webp' : ctx.art(h.id);
    return img.decode().then(() => img.naturalHeight / img.naturalWidth, () => 0);
  })).then((all) => {
    if (!stage.isConnected) return;
    hidden = hidden.filter((_, i) => all[i]);
    const ratios = all.filter(Boolean);
    build(ratios);
    say();
    waitToHelp();
    let size = '';
    const watch = new ResizeObserver(() => {
      if (!stage.isConnected) { watch.disconnect(); clearInterval(look); return; }
      const now = `${stage.clientWidth} ${stage.clientHeight}`;
      if (now === size || !stage.clientWidth) return;
      size = now;
      seat(ratios);
    });
    watch.observe(stage);
    // An animal can walk into a light that is still.
    const look = setInterval(() => { if (stage.isConnected) shine(); else clearInterval(look); }, 120);
  });

  $('.again').addEventListener('click', () => renderTorch(view, ctx));
  shine();
  ctx.say('torch');
}
