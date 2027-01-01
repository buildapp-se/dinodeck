import type { Dino, Lang, Period } from './dinos.ts';
import { shuffle } from './challenge.ts';
import { icon } from './icons.ts';
import { t } from './text.ts';
import { DWELL_MS, HIDDEN, hide, lit } from './torch.ts';

export interface TorchContext {
  lang: Lang;
  open: readonly Dino[];
  bg: Period;
  art(id: string): string;
  roar(id: string, el: HTMLElement): void;
  chime(kind: 'right' | 'win', step?: number): void;
  /** Reads an instruction aloud, for the child who cannot read it. */
  say(key: 'torch'): void;
}

/** After this long without a find, one of the hidden animals glimmers. */
const HELP_MS = 7000;

/** Night in the scene's landscape: the finger is a torch, and the child's own animals hide in the dark. */
export function renderTorch(view: HTMLElement, ctx: TorchContext): void {
  const { lang: l } = ctx;
  const hidden = shuffle(Math.random, ctx.open).slice(0, HIDDEN);
  view.innerHTML = `
    <section class="run torch">
      <h2 class="visually-hidden">${t(l, 'torch')}</h2>
      <div class="run-top">
        <a class="chip" href="#/scen">${icon('next')} ${t(l, 'back')}</a>
        <div class="night-count" role="img">${'<i></i>'.repeat(hidden.length)}</div>
      </div>
      <div class="stage run-stage night" data-bg="${ctx.bg}">
        <img class="bg" src="img/bg-${ctx.bg}.webp" alt="">
        <div class="hiders">${hidden.map((d) => `<button type="button" aria-label="${t(l, 'inTheDark')}"><img src="${ctx.art(d.id)}" alt="" draggable="false"></button>`).join('')}</div>
        <div class="dark" aria-hidden="true"></div>
        <p class="run-hint" aria-hidden="true">${t(l, 'torchHint')}</p>
        <p class="eat-note" role="status"></p>
        <div class="run-end"><p></p><div hidden>
          <button type="button" class="big again">${icon('again')}${t(l, 'again')}</button>
          <a class="big" href="#/scen">${icon('scene')}${t(l, 'scene')}</a>
        </div></div>
      </div>
    </section>`;
  const $ = <T extends HTMLElement>(s: string): T => view.querySelector<T>(s)!;
  const [stage, dark, hint, name, end, count] = ['.night', '.dark', '.run-hint', '.eat-note', '.run-end', '.night-count'].map((s) => $(s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  const els = [...view.querySelectorAll<HTMLButtonElement>('.hiders button')];
  const places = hide(hidden.length, stage.clientWidth > stage.clientHeight, Math.random);
  const found = new Set<number>();
  let light = { x: stage.clientWidth / 2, y: stage.clientHeight * 0.55 };
  let timer: ReturnType<typeof setTimeout> | undefined;
  let help: ReturnType<typeof setTimeout> | undefined;
  let on = -1;

  els.forEach((el, i) => {
    const p = places[i]!;
    Object.assign(el.style, { left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.size * 100}%` });
    el.firstElementChild!.classList.toggle('flip', p.flip);
  });

  const waitToHelp = (): void => {
    clearTimeout(help);
    els.forEach((el) => el.classList.remove('glimmer'));
    help = setTimeout(() => { if (stage.isConnected) els.find((_, i) => !found.has(i))?.classList.add('glimmer'); }, HELP_MS);
  };
  const say = (): void => { count.setAttribute('aria-label', `${found.size} ${l === 'sv' ? 'av' : 'of'} ${hidden.length}`); };

  const find = (i: number): void => {
    const d = hidden[i];
    const el = els[i];
    if (!d || !el || found.has(i) || !stage.isConnected) return;
    found.add(i);
    el.classList.add('found');
    el.setAttribute('aria-label', d.name);
    hint.hidden = true;
    name.textContent = `${t(l, 'found1')} ${d.name}!`;
    count.children[found.size - 1]!.classList.add('on');
    say();
    ctx.chime('right', found.size - 1);
    ctx.roar(d.id, el.querySelector('img')!);
    waitToHelp();
    if (found.size < hidden.length) return;
    clearTimeout(help);
    setTimeout(() => {
      if (!stage.isConnected) return;
      stage.classList.add('dawn');
      ctx.chime('win');
      name.textContent = '';
      end.classList.add('on');
      end.querySelector('p')!.textContent = t(l, 'foundAll');
      // The buttons come a moment later: a finger still searching must not press one.
      setTimeout(() => { end.querySelector('div')!.hidden = false; }, 1000);
    }, 1300);
  };

  const aim = (): void => {
    dark.style.setProperty('--x', `${light.x}px`);
    dark.style.setProperty('--y', `${light.y}px`);
  };
  const shine = (): void => {
    aim();
    const now = els.findIndex((el, i) => !found.has(i) && lit(light, { left: el.offsetLeft - el.offsetWidth / 2, top: el.offsetTop - el.offsetHeight / 2, width: el.offsetWidth, height: el.offsetHeight }));
    if (now === on) return;
    on = now;
    clearTimeout(timer);
    if (now >= 0) timer = setTimeout(() => { on = -1; find(now); }, DWELL_MS);
  };
  const point = (e: PointerEvent): void => {
    const r = stage.getBoundingClientRect();
    light = { x: e.clientX - r.left, y: e.clientY - r.top };
    shine();
  };
  stage.addEventListener('pointerdown', (e) => { if (!(e.target as Element).closest('.run-end.on')) { point(e); hint.hidden = true; } });
  stage.addEventListener('pointermove', point);
  // An animal already found says hello again. For a keyboard the focus carries the light, and Enter finds.
  els.forEach((el, i) => {
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) { light = { x: el.offsetLeft, y: el.offsetTop }; shine(); } });
    el.addEventListener('click', () => { if (found.has(i)) ctx.roar(hidden[i]!.id, el.querySelector('img')!); else find(i); });
  });
  view.querySelector('.again')!.addEventListener('click', () => renderTorch(view, ctx));
  say();
  aim(); // the light is on, but nothing is found before the child has touched it
  waitToHelp();
  ctx.say('torch');
}
