import { burstHtml } from './challengeView.ts';
import type { Dino, Lang } from './dinos.ts';
import type { Look } from './feed.ts';
import { makeWalker, type Walker } from './gait.ts';
import { icon } from './icons.ts';
import { GOAL, HIGH, foodFor, hopTo, jump, newRun, step, type Item } from './run.ts';
import { lookOf } from './sceneView.ts';
import { wakeSound } from './sound.ts';
import { nameHtml, t } from './text.ts';

export interface RunContext {
  lang: Lang;
  dino: Dino;
  /** Where Back leads. */
  back: string;
  /** Where "Display it" leads. */
  scene: string;
  /** Puts the animal in the picture: the child's own painting when there is one. */
  showArt(img: HTMLImageElement): void;
  roar(id: string, el: HTMLElement): void;
  chime(kind: 'munch' | 'splash'): void;
}

/** Everything the size of the stage and the shape of the animal decide, in px (`speed` in px per ms). */
export function runFrame(w: number, h: number, look: Look) {
  const width = Math.min(0.5 * w, (0.45 * h) / look.ratio);
  const food = Math.min(84, Math.max(44, 0.12 * h));
  const speed = Math.min(0.34 * w, 0.55 * h) / 1000;
  const height = width * look.ratio;
  const left = 0.03 * w;
  const ground = 0.87 * h;
  return {
    width, height, left, ground,
    jump: 0.3 * h,
    mouthX: left + width * (1 - look.mouth.x), // the pictures face left and are turned round here
    mouthY: ground - height * (1 - look.mouth.y),
    food, speed,
    // From the food's edge at the mouth until it has passed the head: what looks caught is caught.
    near: [food / 2 / speed, Math.min(600, (0.4 * width) / speed)] as const,
  };
}

/** Mud on the animal: left, top and size in % of its picture. */
const SPOTS = [[58, 62, 20], [22, 54, 16], [40, 74, 22], [70, 42, 13], [12, 30, 12]] as const;
const TILES = 6;
const START_MS = 700;
const STOP_MS = 700;
const LAND_MS = 200;
/** From the catch until the food is in the mouth. */
const GULP_MS = 180;
/** The end screen comes under the finger of a child who is still tapping: taps this soon after it are not for its buttons. */
const END_MS = 1000;
const ease = (x: number): number => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

export function renderRun(view: HTMLElement, ctx: RunContext): void {
  const { lang: l, dino: d } = ctx;
  const food = `img/food/${foodFor(d)}.webp`;
  const flies = d.group === 'pterosaur';
  view.innerHTML = `
    <section class="run">
      <h2 class="visually-hidden">${t(l, 'run')} <span lang="la">${d.name}</span></h2>
      <div class="run-top">
        <a class="chip" href="${ctx.back}">${icon('next')} ${t(l, 'back')}</a>
        <div class="pips" aria-hidden="true">${`<span><img src="${food}" alt=""></span>`.repeat(GOAL)}</div>
      </div>
      <div class="stage run-stage" data-bg="${d.period}">
        <div class="world" aria-hidden="true">
          <div class="land">${`<img src="img/bg-${d.period}.webp" alt="">`.repeat(TILES)}</div>
          <i class="run-shadow"></i>
          <div class="things"></div>
          <div class="runner"><div class="rock">
            <div class="art"><span class="art-missing">${icon('scene')}</span><img alt=""><div class="mud-on">${SPOTS.map(([x, y, s]) => `<i style="left:${x}%;top:${y}%;width:${s}%"></i>`).join('')}</div></div>
          </div></div>
          <i class="run-mouth"></i>
        </div>
        <button type="button" class="run-tap" aria-label="${t(l, 'jump')}"></button>
        <p class="run-hint" aria-hidden="true">${t(l, 'tapToJump')}</p>
        <div class="run-end">
          <p role="status"></p>
          <div hidden>
            <button type="button" class="big again">${icon('again')}${t(l, 'again')}</button>
            <a class="big" href="${ctx.scene}">${icon('scene')}${t(l, 'display')}</a>
          </div>
        </div>
      </div>
    </section>`;

  const $ = <T extends HTMLElement>(s: string): T => view.querySelector<T>(s)!;
  const [stage, land, things, runner, rock, art, shadow, tap, hint, end] = ['.run-stage', '.land', '.things', '.runner', '.rock', '.run .art', '.run-shadow', '.run-tap', '.run-hint', '.run-end'].map((s) => $(s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  const img = art.querySelector('img')!;
  const mud = $('.mud-on');
  const mouth = $('.run-mouth');
  /** Food on its way into the mouth: where it was caught, seen from the mouth, and ms since. */
  const gulps = new Map<Item, { x: number; y: number; ms: number }>();
  /** The picture with legs that move, once it has loaded. */
  let walker: Walker | null = null;
  const run = newRun(flies, Math.random);
  const els = new Map<Item, HTMLElement>();
  const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let f = runFrame(1, 1, lookOf(img));
  // Ms since the start, since the last landing and, once it is full, since the last bite.
  let ran = 0;
  let landed = LAND_MS;
  let full = -1;
  let bite = 0;
  let puff = 0;
  let last = 0;
  let ended = 0;

  const fit = (): void => {
    f = runFrame(stage.clientWidth, stage.clientHeight, lookOf(img, d.id));
    run.near = f.near;
    const s = stage.style;
    s.setProperty('--w', `${f.width}px`);
    s.setProperty('--h', `${f.height}px`);
    s.setProperty('--food', `${f.food}px`);
    s.setProperty('--puddle', `${f.speed * 900}px`);
    s.setProperty('--tile', `${1.5 * stage.clientHeight}px`);
    draw();
  };

  /** Little bits that fly and are gone: dust, drops of mud. */
  const spray = (kind: 'dust' | 'drop', x: number, count: number): void => {
    if (calm()) return;
    for (let i = 0; i < count; i++) {
      const bit = document.createElement('i');
      bit.className = kind;
      bit.style.left = `${x + (Math.random() - 0.5) * f.width * (kind === 'dust' ? 0.3 : 0.5)}px`;
      bit.style.top = `${f.ground}px`;
      const size = kind === 'dust' ? 0.12 + Math.random() * 0.1 : 0.03 + Math.random() * 0.05;
      bit.style.width = `${size * (f.height + f.width) / 2}px`;
      const out = Math.random() - 0.5;
      bit.style.setProperty('--dx', `${kind === 'dust' ? -f.speed * 550 : out * f.width}px`);
      bit.style.setProperty('--dy', `${-(kind === 'dust' ? 0.08 + Math.random() * 0.08 : 0.3 + Math.random() * 0.35) * f.height}px`);
      bit.addEventListener('animationend', () => bit.remove());
      things.append(bit);
    }
  };

  const draw = (): void => {
    const tile = 1.5 * stage.clientHeight;
    land.style.transform = `translateX(${-((run.now * f.speed) % (2 * tile))}px)`;
    for (const [item, el] of els) if (!run.items.includes(item)) { el.remove(); els.delete(item); }
    const mouthY = f.mouthY - run.h * f.jump;
    mouth.style.translate = `${f.mouthX}px ${mouthY}px`;
    for (const item of run.items) {
      const gulp = gulps.get(item);
      if (gulp) {
        const left = 1 - ease(gulp.ms / GULP_MS);
        els.get(item)!.style.translate = `${f.mouthX + gulp.x * left}px ${mouthY + gulp.y * left}px`;
        continue;
      }
      const x = (item.kind === 'mud' ? f.left + f.width * 0.5 : f.mouthX) + (item.at - run.now) * f.speed;
      let el = els.get(item);
      if (!el) {
        if (x > stage.clientWidth * 1.3 || full >= 0) continue;
        el = document.createElement(item.kind === 'mud' ? 'i' : 'img');
        el.className = item.kind === 'mud' ? 'puddle' : 'bait';
        if (el instanceof HTMLImageElement) { el.alt = ''; el.src = food; }
        els.set(item, el);
        things.append(el);
      }
      const y = item.kind === 'mud' ? f.ground : f.mouthY - (item.kind === 'high' ? HIGH * f.jump : 0);
      el.style.translate = `${x}px ${y}px`;
    }
    // The legs are bent by gait.ts. The body rocks and leaves the ground in the same beat.
    const going = calm() ? 0 : full < 0 ? ease((ran - START_MS + 200) / 400) : 1 - ease(full / STOP_MS);
    const up = run.h > 0;
    const beat = ran / 88;
    const bob = up ? 0 : going * (flies ? 0.03 * (1 + Math.sin(ran / 230)) : 0.055 * Math.abs(Math.sin(beat)));
    let tilt = up ? -13 * Math.max(-1, Math.min(1, run.v * 300)) : going * (flies ? 2.5 * Math.sin(ran / 230 + 1) : 4.5 * Math.sin(beat + 0.6));
    if (bite > 0) tilt += 5 * Math.sin((Math.PI * bite) / 180);
    const squash = calm() ? 0 : landed < LAND_MS ? 0.13 * Math.sin((Math.PI * landed) / LAND_MS) : up ? -0.05 : going * 0.025 * Math.cos(2 * beat);
    const x = f.left + (full < 0 ? 0 : ease(full / STOP_MS) * ((stage.clientWidth - f.width) / 2 - f.left));
    walker?.draw(flies ? ran / 230 : ran / 88, up && !flies ? 0.5 : flies ? Math.max(0.35, going) : going);
    runner.style.transform = `translate(${x}px, ${f.ground - f.height - run.h * f.jump - bob * f.height}px)`;
    rock.style.transform = `rotate(${tilt}deg) scale(${1 + squash * 0.7}, ${1 - squash})`;
    shadow.style.transform = `translate(${x + f.width * 0.1}px, ${f.ground}px) translateY(-50%) scale(${1 - 0.4 * run.h})`;
    shadow.style.opacity = String(1 - 0.55 * run.h);
  };

  const finish = (): void => {
    full = 0;
    for (const [item, el] of els) if (!item.done) el.classList.add('gone');
    hint.remove();
    const still = calm();
    const after = (ms: number, what: () => void): void => void setTimeout(() => { if (stage.isConnected) what(); }, ms);
    after(still ? 0 : STOP_MS, () => {
      const dirty = mud.querySelector('.on');
      if (dirty) { spray('drop', f.left + (stage.clientWidth - f.width) / 2 + f.width / 2, 12); mud.classList.add('clean'); }
      if (!still) {
        rock.animate(['none', 'translateY(-14%) rotate(-7deg)', 'translateY(-16%) rotate(7deg)', 'translateY(-8%) rotate(-6deg)', 'none'].map((transform) => ({ transform })), { duration: 480, composite: 'add' });
        runner.insertAdjacentHTML('beforeend', burstHtml());
      }
    });
    after(still ? 100 : STOP_MS + 400, () => ctx.roar(d.id, art));
    after(still ? 800 : STOP_MS + 800, () => {
      ended = performance.now();
      end.classList.add('on');
      end.querySelector('p')!.innerHTML = `${nameHtml(d.name)} ${t(l, 'isFull')}`;
      end.querySelector('div')!.hidden = false;
      tap.hidden = true;
      end.querySelector<HTMLElement>('.again')!.focus({ preventScroll: true });
    });
  };

  const meet = (item: Item): void => {
    if (item.kind === 'mud') {
      ctx.chime('splash');
      spray('drop', f.left + f.width * 0.5, 10);
      mud.querySelectorAll('i:not(.on)').forEach((spot, i) => { if (i < 2) spot.classList.add('on'); });
      return;
    }
    ctx.chime('munch');
    bite = 180;
    if (els.has(item)) {
      els.get(item)!.classList.add('eaten');
      if (!calm()) gulps.set(item, { x: (item.at - run.now) * f.speed, y: (run.h - (item.kind === 'high' ? HIGH : 0)) * f.jump, ms: 0 });
    }
    if (run.eaten === 2) mouth.classList.add('gone');
    view.querySelectorAll('.pips span')[run.eaten - 1]?.classList.add('on');
    if (run.eaten === GOAL) finish();
  };

  const tick = (now: number): void => {
    if (!stage.isConnected) return;
    const dt = last ? Math.min(50, now - last) : 0;
    last = now;
    if (calm()) Object.assign(run, { h: 0, v: 0 }); // switched on in the middle of a run: from here on it goes by taps
    else {
      ran += dt;
      landed += dt;
      bite = Math.max(0, bite - dt);
      for (const g of gulps.values()) g.ms += dt;
      if (full >= 0) full += dt;
      const pace = full >= 0 ? 1 - ease(full / STOP_MS) : ease((ran - START_MS) / 500);
      const air = run.h > 0;
      const met = step(run, dt, pace);
      if (air && run.h === 0) { landed = 0; if (!flies) spray('dust', f.left + f.width * 0.5, 4); }
      if (run.h === 0 && !flies && full < 0 && pace > 0.5 && (puff += dt) > 190) { puff = 0; spray('dust', f.left + f.width * 0.3, 1); }
      met.forEach(meet);
      draw();
    }
    if (full < 0 || (!calm() && (full < STOP_MS + 200 || run.h > 0))) requestAnimationFrame(tick);
  };

  let pressed = 0;
  const press = (): void => {
    pressed = performance.now();
    if (full >= 0) return;
    wakeSound();
    hint.classList.add('gone');
    if (calm()) { meet(hopTo(run)); draw(); }
    else if (jump(run) && !flies) spray('dust', f.left + f.width * 0.4, 3);
  };
  tap.addEventListener('pointerdown', (e) => { if (!e.button) press(); });
  // The click that ends a long press is not another press.
  tap.addEventListener('pointerup', () => { pressed = performance.now(); });
  // No touch gestures: a quick second tap must not zoom the page, and Chromium must not take one for the end of a fling.
  tap.addEventListener('touchstart', (e) => e.preventDefault());
  // A screen reader's double tap comes as a click alone.
  tap.addEventListener('click', () => { if (performance.now() - pressed > 600) press(); });
  // On the page, not the button: the keys work wherever the last press left the focus, but Enter on Back is Back.
  const onKey = (e: KeyboardEvent): void => {
    if (!stage.isConnected) return document.removeEventListener('keydown', onKey);
    if (![' ', 'Enter', 'ArrowUp'].includes(e.key)) return;
    const on = (e.target as Element).closest('a, button');
    if (on && on !== tap && e.key !== 'ArrowUp') return;
    e.preventDefault();
    if (!e.repeat) press();
  };
  document.addEventListener('keydown', onKey);
  end.addEventListener('click', (e) => { if (performance.now() - ended < END_MS) { e.preventDefault(); e.stopPropagation(); } }, true);
  end.querySelector('.again')!.addEventListener('click', () => renderRun(view, ctx));

  img.addEventListener('load', () => {
    const mask = `url("${img.src}")`;
    mud.style.setProperty('-webkit-mask-image', mask);
    mud.style.setProperty('mask-image', mask);
    walker?.free();
    walker?.canvas.remove();
    walker = calm() ? null : makeWalker(img, flies);
    if (walker) img.after(walker.canvas);
    img.style.opacity = walker ? '0' : '';
    fit();
  });
  ctx.showArt(img);
  // Fires with the first size, when the screen is turned, and once more when the view is left.
  const watch = new ResizeObserver(() => {
    if (stage.isConnected) return fit();
    document.removeEventListener('keydown', onKey);
    walker?.free();
    watch.disconnect();
  });
  watch.observe(stage);
  if (calm()) run.now = run.items[0]!.at - 900;
  fit();
  tap.focus({ preventScroll: true });
  requestAnimationFrame(tick);
}
