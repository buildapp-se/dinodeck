import { shuffle } from './challenge.ts';
import { burstHtml } from './challengeView.ts';
import type { Dino, Lang } from './dinos.ts';
import type { Look } from './feed.ts';
import { makeWalker, type Walker } from './gait.ts';
import { guardEnd } from './guard.ts';
import { icon } from './icons.ts';
import { GOAL, HIGH, RIVER_MS, cleared, foodFor, heightOf, hopTo, jump, lesson, newRun, overRiver, planRun, step, type Item } from './run.ts';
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
  /** `named`: and then its name. */
  roar(id: string, el: HTMLElement, named?: boolean): void;
  chime(kind: 'munch' | 'splash' | 'crack'): void;
  /** Reads the instruction aloud, for the child who cannot read it. */
  say(key: 'jump' | 'twice'): void;
  /** The child's other land animals from the same time: they stand along the way. */
  others: readonly string[];
  art(id: string): string;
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
    jump: 0.28 * h,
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
/** So near the first high food (ms of running) the world slows down and waits for a tap, for at most this long (ms) in a run. */
const WAIT_AT = 560;
const WAIT_MS = 4500;
/** A puddle jumped with dry feet gives a happy stretch: this long, and this much faster. */
const GLEE_MS = 1300;
const GLEE = 0.4;
/** When the others along the way are passed, in ms of running. */
const CROWD = [3300, 8600, 13_900, 19_200] as const;
/** An insect that joins for each high bite. Dragonflies are the older kind: the first butterflies came in the Cretaceous. */
const WINGS = {
  dragonfly: '<g class="wings"><path d="M20 14Q4 2 2 8t18 8M20 18Q4 30 4 24t16-8"/><path d="M22 14Q36 0 39 7T22 16M22 18q16 12 16 5t-16-7"/></g><path class="body" d="M21 7v30"/><circle cx="21" cy="7" r="3.4"/>',
  butterfly: '<g class="wings"><path d="M20 20C14 2 0 4 3 15c1 5 9 6 17 5C8 20 5 34 13 35c5 0 7-8 7-15"/><path d="M20 20C26 2 40 4 37 15c-1 5-9 6-17 5 12 0 15 14 7 15-5 0-7-8-7-15"/></g><path class="body" d="M20 11v20"/>',
};
const TINTS = ['#ffd23f', '#5cc8f2', '#ff9a76', '#9ee37d', '#e3a6ff'];
/** Times of the day, one run after the other. */
const SKIES = ['day', 'evening', 'morning'] as const;
/** Runs finished since the app was opened: each new one has something new in it. */
let runs = 0;
const LOG = '<svg viewBox="0 0 120 50"><path d="M16 6h86q14 4 14 20t-14 20H16z" fill="#94623a"/><path d="M30 15h52M44 26h58M28 36h44" stroke="#6b4323" stroke-width="4" stroke-linecap="round"/><path d="M70 7q2-9 14-7l-2 7z" fill="#6fae45"/><path d="M40 7q10-7 26 0z" fill="#6fae45"/><ellipse cx="16" cy="26" rx="12" ry="20" fill="#f0cf9a"/><ellipse cx="16" cy="26" rx="7" ry="12" fill="none" stroke="#a87643" stroke-width="3"/><ellipse cx="16" cy="26" rx="2" ry="4" fill="#a87643"/></svg>';
// A brook from the lake in the painting that flows out under the bottom edge. It is stretched to its place.
const RIVER = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="brook" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f93ab"/><stop offset=".5" stop-color="#7fb4c6"/><stop offset="1" stop-color="#4d8aa6"/></linearGradient></defs>
<path class="bank" d="M49 0C46 12 56 20 40 30S32 44 22 56S4 78-9 100H110C104 84 92 74 86 62S66 46 64 34S62 12 57 0z"/><path class="stream" fill="url(#brook)" d="M50 0C47 12 58 20 43 30S36 44 26 56S9 78-3 100H103C98 84 87 74 80 62S61 46 60 34S61 12 56 0z"/>
<path class="ripple" d="M48 28q3 1 6 0M42 40q5 2 9 0M38 52q7 2 13 0t11 1M28 64q8 2 15 0M54 67q8 2 15 0t9 1M18 77q10 2 18 0t16 1M62 82q9 2 17 0M12 91q10 2 20 0M46 93q10 2 20 0t16 1"/></svg>`;
/** A friend jumps this long after the child's animal. */
const COPY_MS = 240;
const WHIRL_MS = 620;
const ease = (x: number): number => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

export function renderRun(view: HTMLElement, ctx: RunContext): void {
  const { lang: l, dino: d } = ctx;
  const food = `img/food/${foodFor(d)}.webp`;
  const flies = d.group === 'pterosaur';
  const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Without motion each tap is a bite: nothing to jump over or wade through.
  const plan = planRun(runs, Math.random);
  const has = calm() ? { friend: !!plan.friend } : plan;
  const along = shuffle(Math.random, ctx.others);
  const mate = has.friend ? along.pop() ?? d.id : null;
  view.innerHTML = `
    <section class="run">
      <h2 class="visually-hidden">${t(l, 'run')} <span lang="la">${d.name}</span></h2>
      <div class="run-top">
        <a class="chip" href="${ctx.back}">${icon('next')} ${t(l, 'back')}</a>
        <div class="pips" aria-hidden="true">${`<span><img src="${food}" alt=""></span>`.repeat(GOAL)}</div>
      </div>
      <div class="stage run-stage" data-bg="${d.period}" data-sky="${SKIES[runs % SKIES.length]}">
        <div class="world" aria-hidden="true">
          <div class="land">${`<img src="img/bg-${d.period}.webp" alt="">`.repeat(TILES)}</div>
          <div class="sky"></div>
          <div class="brook"></div>
          <div class="crowd"></div>
          <i class="run-shadow"></i>
          ${mate ? '<div class="runner mate"><div class="rock"><div class="art"><img alt=""></div></div></div>' : ''}
          <div class="things"></div>
          <div class="runner own"><div class="rock">
            <div class="art"><span class="art-missing">${icon('scene')}</span><img alt=""><div class="mud-on">${SPOTS.map(([x, y, s]) => `<i style="left:${x}%;top:${y}%;width:${s}%"></i>`).join('')}</div></div>
          </div></div>
          <div class="shallows"></div>
          <i class="run-mouth"></i>
          <div class="friends"></div>
          <span class="tap-hand" hidden>${icon('hand')}</span>
        </div>
        <button type="button" class="run-tap" aria-label="${t(l, 'jump')}"></button>
        <p class="run-hint" aria-hidden="true">${t(l, has.double ? 'tapTwice' : 'tapToJump')}</p>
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
  const [stage, land, things, runner, rock, art, shadow, tap, hint, end] = ['.run-stage', '.land', '.things', '.own', '.own .rock', '.own .art', '.run-shadow', '.run-tap', '.run-hint', '.run-end'].map((s) => $(s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  const img = art.querySelector('img')!;
  const mud = $('.mud-on');
  const mouth = $('.run-mouth');
  const hand = $('.tap-hand');
  const [crowd, friends] = [$('.crowd'), $('.friends')];
  /** The insects that have joined, and where each is now. */
  const joined: { el: HTMLElement; x: number; y: number }[] = [];
  /** Ms the world has waited for the first tap, and ms left of a happy stretch. */
  let waited = 0;
  let glee = 0;
  let told = '';
  /** Food on its way into the mouth: where it was caught, seen from the mouth, and ms since. */
  const gulps = new Map<Item, { x: number; y: number; ms: number }>();
  /** The picture with legs that move, once it has loaded. */
  let walker: Walker | null = null;
  const run = newRun(flies, Math.random, has);
  const shallows = $('.shallows');
  /** The friend: its picture, and how high the child's animal was lately. */
  const pal = mate ? { el: $('.mate'), img: $<HTMLImageElement>('.mate img'), walker: null as Walker | null, trail: [] as { at: number; h: number }[] } : null;
  const showEnd = guardEnd(end);
  /** Where the snout is on the stage right now, however the animal rocks. */
  let snout = { x: 0, y: 0 };
  let whirl = WHIRL_MS;
  const els = new Map<Item, HTMLElement>();
  const nears = new Map<Item, HTMLElement>();
  let look = lookOf(img, d.id);
  let f = runFrame(1, 1, look);
  // Ms since the start, since the last landing and, once it is full, since the last bite.
  let ran = 0;
  let landed = LAND_MS;
  let full = -1;
  let bite = 0;
  let puff = 0;
  let last = 0;

  const fit = (): void => {
    look = lookOf(img, d.id);
    f = runFrame(stage.clientWidth, stage.clientHeight, look);
    run.near = f.near;
    const s = stage.style;
    s.setProperty('--w', `${f.width}px`);
    s.setProperty('--h', `${f.height}px`);
    s.setProperty('--food', `${f.food}px`);
    s.setProperty('--puddle', `${f.speed * 900}px`);
    s.setProperty('--river', `${f.speed * RIVER_MS}px`);
    s.setProperty('--tile', `${1.5 * stage.clientHeight}px`);
    draw();
  };

  /** Little bits that fly and are gone: dust, drops of mud. */
  const spray = (kind: 'dust' | 'drop' | 'spark' | 'wet', x: number, count: number): void => {
    if (calm()) return;
    for (let i = 0; i < count; i++) {
      const bit = document.createElement('i');
      bit.className = kind;
      bit.style.left = `${x + (Math.random() - 0.5) * f.width * (kind === 'dust' ? 0.3 : 0.5)}px`;
      bit.style.top = `${kind === 'spark' ? f.mouthY - run.h * f.jump : f.ground}px`;
      const size = kind === 'dust' ? 0.12 + Math.random() * 0.1 : 0.03 + Math.random() * 0.05;
      bit.style.width = `${size * (f.height + f.width) / 2}px`;
      const out = Math.random() - 0.5;
      bit.style.setProperty('--dx', `${kind === 'dust' ? -f.speed * 550 : out * f.width}px`);
      bit.style.setProperty('--dy', `${-(kind === 'dust' ? 0.08 + Math.random() * 0.08 : 0.3 + Math.random() * 0.35) * f.height}px`);
      bit.addEventListener('animationend', () => bit.remove());
      things.append(bit);
    }
  };

  /** A high bite is golden, and an insect comes along for the rest of the way. */
  const join = (): void => {
    if (!calm()) spray('spark', f.mouthX, 9);
    if (joined.length >= TINTS.length) return;
    friends.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 42 40" style="--tint:${TINTS[joined.length]}">${WINGS[d.period === 'cretaceous' ? 'butterfly' : 'dragonfly']}</svg>`);
    joined.push({ el: friends.lastElementChild as HTMLElement, x: f.mouthX + f.food, y: f.mouthY - HIGH * f.jump });
  };

  const draw = (): void => {
    const tile = 1.5 * stage.clientHeight;
    land.style.transform = `translateX(${-((run.now * f.speed) % (2 * tile))}px)`;
    for (const [item, el] of els) if (!run.items.includes(item)) { el.remove(); nears.get(item)?.remove(); els.delete(item); }
    for (const item of run.items) {
      const gulp = gulps.get(item);
      if (gulp) {
        const left = 1 - ease(gulp.ms / GULP_MS);
        els.get(item)!.style.translate = `${snout.x + gulp.x * left}px ${snout.y + gulp.y * left}px`;
        continue;
      }
      const low = item.kind === 'mud' || item.kind === 'log' || item.kind === 'river';
      const x = (low ? f.left + f.width * 0.5 : f.mouthX) + (item.at - run.now) * f.speed;
      let el = els.get(item);
      if (!el) {
        if (x > stage.clientWidth * 1.3 + (item.kind === 'river' ? (RIVER_MS / 2) * f.speed : 0) || full >= 0) continue;
        el = document.createElement(low ? 'i' : 'img');
        el.className = low ? { mud: 'puddle', log: 'log', river: 'river' }[item.kind as 'mud' | 'log' | 'river'] : 'bait';
        if (item.kind === 'log') el.innerHTML = LOG;
        if (item.kind === 'river') el.innerHTML = RIVER;
        if (el instanceof HTMLImageElement) { el.alt = ''; el.src = food; }
        els.set(item, el);
        (item.kind === 'river' ? $('.brook') : things).append(el);
        if (item.kind === 'river') { // its near half flows over the feet
          const near = el.cloneNode(true) as HTMLElement;
          nears.set(item, near);
          shallows.append(near);
        }
      }
      el.style.translate = `${x}px ${low ? f.ground : f.mouthY - heightOf(item) * f.jump}px`;
      if (item.kind === 'river') nears.get(item)!.style.translate = el.style.translate;
    }
    CROWD.forEach((at, i) => {
      const el = crowd.children[i] as HTMLElement | undefined;
      if (!el) return;
      const x = f.left + f.width * 0.5 + (at - run.now) * f.speed;
      el.style.translate = `${x}px 0`;
      el.classList.toggle('cheer', x < stage.clientWidth * 0.62);
    });
    const show = full < 0 ? lesson(run) : null;
    hand.hidden = !(calm() ? run.eaten === 0 : show && show.left < 1500);
    if (!hand.hidden) {
      const x = calm() ? f.mouthX : f.mouthX + show!.left * f.speed;
      hand.style.translate = `${Math.min(x, stage.clientWidth - 70)}px ${f.mouthY - (calm() ? 0 : heightOf(show!.item) * f.jump)}px`;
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
    joined.forEach((who, i) => {
      // Over the back, each a little late after the animal.
      const to = { x: x + f.width * (0.24 + 0.19 * i), y: Math.max(16, f.ground - f.height * (1.1 + 0.2 * (i % 2)) - run.h * f.jump * 0.7) };
      who.x += (to.x - who.x) * 0.08;
      who.y += (to.y - who.y) * 0.08;
      who.el.style.translate = `${who.x}px ${who.y}px`;
    });
    walker?.draw(flies ? ran / 230 : ran / 88, up && !flies ? 0.5 : flies ? Math.max(0.35, going) : going);
    runner.style.transform = `translate(${x}px, ${f.ground - f.height - run.h * f.jump - bob * f.height}px)`;
    const spin = whirl < WHIRL_MS ? -20 * Math.sin((2 * Math.PI * whirl) / WHIRL_MS) : 0;
    const [sx, sy] = [1 + squash * 0.7, 1 - squash];
    // The second jump rocks it about the middle of the body, the rest about the feet. No somersault: the mouth has to stay by the food.
    rock.style.transform = `translateY(-50%) rotate(${spin}deg) translateY(50%) rotate(${tilt}deg) scale(${sx}, ${sy})`;
    const turned = (px: number, py: number, deg: number): [number, number] => { const a = (deg * Math.PI) / 180; return [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)]; };
    const [tx, ty] = turned((0.5 - look.mouth.x) * f.width * sx, -(1 - look.mouth.y) * f.height * sy, tilt);
    const [mx, my] = turned(tx, ty + f.height / 2, spin);
    snout = { x: x + f.width / 2 + mx, y: f.ground - run.h * f.jump - bob * f.height - f.height / 2 + my };
    mouth.style.translate = `${snout.x}px ${snout.y}px`;
    if (pal) {
      pal.trail.push({ at: ran, h: run.h });
      while (pal.trail.length > 1 && pal.trail[1]!.at <= ran - COPY_MS) pal.trail.shift();
      const h = pal.trail[0]!.h;
      const size = pal.el.offsetWidth;
      const come = calm() ? 1 : ease((ran - START_MS) / 1800);
      const px = come * (size * 1.1 + f.left + f.width * 0.82) - size * 1.1 + x - f.left;
      const step2 = ran / 88 + 1.7;
      pal.walker?.draw(step2, h > 0 ? 0.5 : going);
      pal.el.style.transform = `translate(${px}px, ${f.ground - 0.17 * stage.clientHeight - pal.el.offsetHeight - h * f.jump * 0.8 - going * 0.05 * Math.abs(Math.sin(step2)) * pal.el.offsetHeight}px) rotate(${h > 0 ? -5 : going * 4 * Math.sin(step2 + 0.6)}deg)`;
    }
    shadow.style.transform = `translate(${x + f.width * 0.1}px, ${f.ground}px) translateY(-50%) scale(${1 - 0.4 * run.h})`;
    shadow.style.opacity = String(overRiver(run) ? 0 : 1 - 0.55 * run.h);
  };

  const finish = (): void => {
    runs++;
    full = 0;
    for (const [item, el] of els) if (!item.done || item.kind === 'river') { el.classList.add('gone'); nears.get(item)?.classList.add('gone'); }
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
    after(still ? 100 : STOP_MS + 400, () => ctx.roar(d.id, art, true));
    after(still ? 800 : STOP_MS + 800, () => {
      showEnd();
      end.classList.add('on');
      end.querySelector('p')!.innerHTML = `${nameHtml(d.name)} ${t(l, 'isFull')}`;
      end.querySelector('div')!.hidden = false;
      tap.hidden = true;
      end.querySelector<HTMLElement>('.again')!.focus({ preventScroll: true });
    });
  };

  const meet = (item: Item): void => {
    if (item.kind === 'log') {
      ctx.chime('crack');
      els.get(item)?.classList.add('bumped');
      spray('dust', f.left + f.width * 0.8, 4);
      return;
    }
    if (item.kind === 'river') { ctx.chime('splash'); spray('wet', f.left + f.width * 0.5, 12); return; }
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
      if (!calm()) gulps.set(item, { x: f.mouthX + (item.at - run.now) * f.speed - snout.x, y: f.mouthY - heightOf(item) * f.jump - snout.y, ms: 0 });
    }
    if (item.kind !== 'low') join();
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
      whirl += dt;
      bite = Math.max(0, bite - dt);
      for (const g of gulps.values()) g.ms += dt;
      if (full >= 0) full += dt;
      const show = full < 0 ? lesson(run) : null;
      if (show && show.left < 1500 && told !== show.item.kind) { told = show.item.kind; ctx.say(told === 'top' ? 'twice' : 'jump'); }
      const waiting = !!show && show.item.kind === 'high' && show.left < WAIT_AT && waited < WAIT_MS;
      if (waiting) waited += dt;
      glee = Math.max(0, glee - dt);
      const happy = 1 + GLEE * Math.min(1, glee / 300);
      const pace = full >= 0 ? 1 - ease(full / STOP_MS) : ease((ran - START_MS) / 500) * (waiting ? 0.06 : happy);
      const before = run.now;
      const air = run.h > 0;
      const met = step(run, dt, pace);
      const wading = overRiver(run) && run.h < 0.12 && full < 0;
      if (air && run.h === 0) { landed = 0; if (wading) { ctx.chime('splash'); spray('wet', f.left + f.width * 0.5, 14); } else if (!flies) spray('dust', f.left + f.width * 0.5, 4); }
      if (run.h === 0 && !flies && full < 0 && pace > 0.5 && (puff += dt) > (glee ? 80 : 190)) { puff = 0; spray(wading ? 'wet' : 'dust', f.left + f.width * (wading ? 0.5 : 0.3), wading ? 3 : 1); }
      met.forEach(meet);
      if (full < 0 && cleared(run, before).length) { glee = GLEE_MS; spray('spark', f.left + f.width * 0.5, 12); }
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
    else {
      const air = run.h > 0;
      if (!jump(run) || flies) return;
      if (air) { whirl = 0; spray('spark', f.left + f.width * 0.5, 7); } else spray('dust', f.left + f.width * 0.4, 3);
    }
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
  end.querySelector('.again')!.addEventListener('click', () => renderRun(view, ctx));

  img.addEventListener('load', () => {
    const mask = `url("${img.src}")`;
    mud.style.setProperty('-webkit-mask-image', mask);
    mud.style.setProperty('mask-image', mask);
    walker?.free();
    walker?.canvas.remove();
    walker = calm() ? null : makeWalker(img, flies, f.width);
    if (walker) img.after(walker.canvas);
    img.style.opacity = walker ? '0' : '';
    fit();
  });
  pal?.img.addEventListener('load', () => {
    pal.el.style.setProperty('--ratio', String(pal.img.naturalHeight / pal.img.naturalWidth));
    pal.walker?.free();
    pal.walker?.canvas.remove();
    pal.walker = calm() ? null : makeWalker(pal.img, false, pal.el.offsetWidth);
    if (pal.walker) pal.img.after(pal.walker.canvas);
    pal.img.style.opacity = pal.walker ? '0' : '';
    draw();
  });
  if (pal && mate) pal.img.src = ctx.art(mate);
  crowd.innerHTML = along.slice(0, CROWD.length).map((id, i) => `<span style="bottom:${[36, 33, 38, 34][i]}%"><img src="${ctx.art(id)}" alt=""></span>`).join('');
  ctx.showArt(img);
  // Fires with the first size, when the screen is turned, and once more when the view is left.
  const watch = new ResizeObserver(() => {
    if (stage.isConnected) return fit();
    document.removeEventListener('keydown', onKey);
    walker?.free();
    pal?.walker?.free();
    watch.disconnect();
  });
  watch.observe(stage);
  if (calm()) run.now = run.items[0]!.at - 900;
  fit();
  tap.focus({ preventScroll: true });
  requestAnimationFrame(tick);
}
