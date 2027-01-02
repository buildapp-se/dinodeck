import { shuffle } from './challenge.ts';
import { burstHtml } from './challengeView.ts';
import type { Dino, Lang } from './dinos.ts';
import type { Look } from './feed.ts';
import { gameFact } from './bathFact.ts';
import { MOST, MOST_WORN, buddyOf, charmOf, charmSvg, charmsOn, giftSvg, petalOf } from './charms.ts';
import { homeOf } from './faces.ts';
import { makeWalker, risen, type Walker } from './gait.ts';
import { both, guardEnd } from './guard.ts';
import { icon } from './icons.ts';
import { FILL, GOAL, HIGH, RIVER_MS, WHOLE, cleared, foodFor, fuller, gapNear, heightOf, hopTo, hurry, jump, lesson, newRun, overRiver, planRun, step, timed, type Item } from './run.ts';
import { lookOf } from './sceneView.ts';
import { wakeSound } from './sound.ts';
import type { Games } from './state.ts';
import { nameHtml, t } from './text.ts';

/** What both games with one animal get from the app. */
export interface GameContext {
  lang: Lang;
  dino: Dino;
  /** Where Back leads. */
  back: string;
  /** Where "Display it" leads. */
  scene: string;
  /** Puts the animal in the picture: the child's own painting when there is one. */
  showArt(img: HTMLImageElement): void;
  /** `named`: and then its name. `then`: when the name has been heard, never with the sound off. */
  roar(id: string, el: HTMLElement, named?: boolean, then?: () => void): void;
  /** Reads what stands in the box, if it is recorded. */
  aloud(box: HTMLElement): void;
  quiet(): void;
  /** How far this animal has come, and what to remember of it from now on. */
  past(): Games;
  keep(change: Partial<Games>): void;
  /** A sentence from the card as HTML, with a speaker where it is recorded. */
  read(sentence: string): string;
}
export interface RunContext extends GameContext {
  chime(kind: 'munch' | 'splash' | 'crack' | 'right', step?: number): void;
  /** Reads the instruction aloud, for the child who cannot read it. */
  say(key: 'jump' | 'twice' | 'flap' | 'flap-twice'): void;
  /** The child's other land animals from the same time: they stand along the way. */
  others: readonly string[];
  art(id: string): string;
  /** Who to run with once this one has everything a run can give. */
  next(): Dino | undefined;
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

/** Each puddle takes the mud this much higher up the animal, from its feet. */
const MUD = [1.2, 0.68, 0.52, 0.38] as const;
const STAYS = { flower: 'flowerStays', leaf: 'leafStays', butterfly: 'butterflyStays', dragonfly: 'dragonflyStays' } as const;
/** How long a flower is on its way: to the one that is filled, and from there to the animal. */
const GIFT_MS = 620;
/** The landscape and the next stretch of it, over and over: no mountain is seen twice at once. */
const PAIRS = 3;
const START_MS = 700;
const STOP_MS = 700;
const LAND_MS = 200;
/** From the catch until the food is in the mouth. */
const GULP_MS = 180;
/** So near the first high food (ms of running) the world slows down and waits for a tap, for at most this long (ms) in a run. */
const WAIT_AT = 560;
const WAIT_MS = 3000;
/** A puddle jumped with dry feet gives a happy stretch: this long, and this much faster. */
const GLEE_MS = 1300;
const GLEE = 0.4;
/** When the others along the way are passed, in ms of running. */
const CROWD = [3300, 8600, 13_900, 19_200] as const;
/** An insect that joins for each high bite. Dragonflies are the older kind: the first butterflies came in the Cretaceous. */
const BODY = {
  dragonfly: 'M20 9a2.6 2.6 0 1 1 .1 0c2.400 1 2.800 4 2.600 7c-.2 3-1.500 4-1.600 7l-.5 15h-1.200l-.5-15c-.1-3-1.400-4-1.600-7c-.2-3 .2-6 2.600-7z',
  butterfly: 'M20 13a2.200 2.200 0 1 1 .1 0c1.800 1 2.200 4 2 7l-1.300 9h-1.600l-1.300-9c-.2-3 .2-6 2-7z',
};
/** Painted wings in a row: tools/make-run-art.py. */
const INSECTS = 5;
/** Times of the day, one run after the other. */
const SKIES = ['day', 'evening', 'morning'] as const;
/** A friend jumps this long after the child's animal. */
const COPY_MS = 240;
const WHIRL_MS = 620;
/** The somersault for the golden piece: after the bite, and over before it lands. */
const FLIP_MS = 440;
const BITE_MS = 120;
/** A well-timed jump: the animal swells with joy for this long, by this much. */
const JOY_MS = 360;
const JOY = 0.16;
/** The landscapes lie this much over each other, as --over in style.css. */
const OVER = 0.3;
const ease = (x: number): number => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

export function renderRun(view: HTMLElement, ctx: RunContext): void {
  const { lang: l, dino: d } = ctx;
  const food = `img/food/${foodFor(d)}.webp`;
  /** Painted in the air. The flying reptiles that are painted on all fours run and jump like the others. */
  const flies = homeOf(d) === 'air';
  const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Without motion each tap is a bite: nothing to jump over or wade through.
  const { runs, charms, petals } = ctx.past();
  const plan = planRun(runs, Math.random);
  const charm = charmSvg(d);
  /** It has all its flowers and its insect: nothing more to fill. */
  const complete = charms >= MOST;
  const prize = giftSvg(d, charms);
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
          <div class="land">${`<img src="img/bg-${d.period}.webp" alt=""><img src="img/bg-${d.period}-2.webp" alt="">`.repeat(PAIRS)}</div>
          <div class="sky"></div>
          <div class="brook"></div>
          <div class="crowd"></div>
          <i class="run-shadow"></i>
          ${mate ? '<div class="runner mate"><div class="rock"><div class="art"><img alt=""></div></div></div>' : ''}
          <div class="things"></div>
          <div class="runner own"><div class="rock">
            <div class="art"><span class="art-missing">${icon('scene')}</span><img alt=""><div class="worn"></div></div>
          </div></div>
          <div class="shallows"></div>
          <i class="run-mouth"></i>
          <div class="friends"></div>
          <span class="tap-hand" hidden>${icon('hand')}</span>
          ${calm() || complete ? '' : `<div class="goal" style="--petal:${petalOf(charms)};--fill:${petals / FILL}">${prize}<i>${prize}</i></div>`}
        </div>
        <button type="button" class="run-tap" aria-label="${t(l, flies ? 'flap' : 'jump')}"></button>
        <p class="run-hint" aria-hidden="true">${t(l, flies ? (has.double ? 'flapTwice' : 'tapToFlap') : has.double ? 'tapTwice' : 'tapToJump')}</p>
        <div class="run-end">
          <p role="status"></p>
          <p class="clean-fact"></p>
          <p class="kept" hidden></p>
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
  const goal = view.querySelector<HTMLElement>('.goal');
  /** How many puddles it has been in, and from where down it is muddy right now. */
  let puddles = 0;
  let mud: number = MUD[0];
  const mouth = $('.run-mouth');
  const hand = $('.tap-hand');
  const wornOn = $('.worn');
  const [crowd, friends] = [$('.crowd'), $('.friends')];
  /** The insects that have joined, and where each is now. */
  const joined: { el: HTMLElement; x: number; y: number }[] = [];
  /** Ms the world has waited for the first tap, and ms left of a happy stretch. */
  let waited = 0;
  let glee = 0;
  let told = '';
  /** When each of the others along the way is passed. */
  const posts: number[] = [];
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
  /** Ms since the golden piece. */
  let flip = Infinity;
  let glint = 0;
  /** Ms since the last well-timed jump. */
  let joy = JOY_MS;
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
  /** Something still moves until then, in ms since it was full. */
  let lively = 0;
  let looping = false;
  const roll = (): void => { if (!looping) { looping = true; requestAnimationFrame(tick); } };
  const stir = (ms: number): void => { lively = Math.max(lively, full + ms); roll(); };
  /** The insects fly no higher than this (px): the end panel would hide them. */
  let roof = 16;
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
    stage.classList.toggle('low', low());
    if (tap.hidden) makeRoom();
    draw();
  };

  /** Too low for a panel over the animal. */
  const low = (): boolean => stage.clientHeight < 400 && stage.clientWidth > 560;
  /** How wide the part of the stage is that the animal has to itself in the end. */
  const room = (): number => stage.clientWidth - (low() ? 360 : 0);
  /** Nothing of the animal under the end panel: it steps forward, and is a little smaller where that is not enough. */
  const makeRoom = (): void => {
    const s = stage.style;
    if (low()) return; // there the panel stands beside it
    // Where it stands at rest, not where it is seen: it may still be on its way down. A flower sits 78 % over its place (.worn i).
    const top = f.ground - f.height + Math.min(0, ...[...wornOn.children].map((e) => (e as HTMLElement).offsetTop - 0.78 * (e as HTMLElement).offsetHeight));
    const under = end.offsetTop + end.offsetHeight + 8;
    const down = Math.min(0.08 * stage.clientHeight, Math.max(0, under - top));
    s.setProperty('--down', `${down}px`);
    s.setProperty('--small', String(Math.min(1, (f.ground + down - under) / (f.ground - top))));
    roof = under + 0.5 * f.food;
    if (calm()) draw();
    else if (joined.length) stir(1500);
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

  /** What it has caught hangs in a row from its head along its neck and back. */
  const dress = (n = charms): void => {
    n = Math.min(MOST_WORN, n);
    if (n && img.naturalWidth) wornOn.innerHTML = charmsOn(img, look, n).map(({ x, y, petal }) => `<i style="left:${100 * x}%;top:${100 * y}%;--petal:${petal}">${charm}</i>`).join('');
  };
  /** A flower on its way over the stage, between the middles of two things. */
  const send = (from: Element, to: Element, petal: string, then: () => void, svg = charm): void => {
    const box = stage.getBoundingClientRect();
    const [a, b] = [from, to].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top, size: r.width }; }) as [{ x: number; y: number; size: number }, { x: number; y: number; size: number }];
    const gift = Object.assign(document.createElement('i'), { className: 'gift', innerHTML: svg });
    gift.style.setProperty('--petal', petal);
    stage.append(gift);
    const big = Math.max(a.size, b.size, 64) * 1.25;
    gift.animate([
      { translate: `${a.x}px ${a.y}px`, width: `${big * 0.5}px` },
      { translate: `${(a.x + b.x) / 2}px ${Math.max(big / 2, Math.min(a.y, b.y) - 20)}px`, width: `${big}px`, rotate: '200deg' },
      { translate: `${b.x}px ${b.y}px`, width: `${b.size}px`, rotate: '360deg' },
    ], { duration: GIFT_MS, easing: 'ease-in-out' }).onfinish = () => { gift.remove(); if (stage.isConnected) then(); };
  };
  /** Each well-timed jump fills some of the next flower, a whole trail or the golden piece all of it. What is filled stays for the next run. A full one stays on the animal, here and in the scene, for good: one in a run. */
  let filled = petals;
  const bloomed = (): boolean => filled >= FILL;
  const fillUp = (n: number): void => {
    if (!n || bloomed() || complete) return;
    filled = Math.min(FILL, filled + n);
    const now = filled;
    if (bloomed()) ctx.keep({ charms: charms + 1, petals: 0 });
    if (!goal || calm()) return;
    send(mouth, goal, '#ffcf33', () => {
      goal.style.setProperty('--fill', String(now / FILL));
      goal.animate([{ scale: 1 }, { scale: now < FILL ? 1.25 : 1.6 }, { scale: 1 }], { duration: 420, easing: 'ease-out' });
      goal.classList.toggle('full', now >= FILL);
      if (now >= FILL || full >= 0) ctx.chime('right', now - 1); // the others rang when it jumped
    });
  };

  /** A high bite is golden, and an insect comes along for the rest of the way. */
  const join = (): void => {
    if (!calm()) spray('spark', f.mouthX, 9);
    if (joined.length < INSECTS) fly(complete ? joined.length - 1 : joined.length, f.mouthX + f.food, f.mouthY - HIGH * f.jump);
  };
  /** `n`: which wings. The last ones are those of the insect the animal keeps. */
  const fly = (n: number, x: number, y: number): void => {
    const kind = buddyOf(d);
    friends.insertAdjacentHTML('beforeend', `<span class="${kind}${n === INSECTS - 1 ? ' buddy' : ''}"><i class="wings" style="background-position-x:${(n / (INSECTS - 1)) * 100}%"></i><svg viewBox="0 0 40 40"><path d="${BODY[kind]}"/></svg></span>`);
    joined.push({ el: friends.lastElementChild as HTMLElement, x, y });
  };

  const draw = (): void => {
    const tile = 1.5 * stage.clientHeight;
    land.style.transform = `translateX(${-((run.now * f.speed) % (2 * (1 - OVER) * tile))}px)`;
    for (const [item, el] of els) if (!run.items.includes(item)) { el.remove(); nears.get(item)?.remove(); els.delete(item); }
    for (const item of run.items) {
      const gulp = gulps.get(item);
      if (gulp) {
        const left = 1 - ease(gulp.ms / GULP_MS);
        els.get(item)!.style.translate = `${snout.x + gulp.x * left}px ${snout.y + gulp.y * left}px`;
        continue;
      }
      if (item.kind === 'gold' && calm()) continue;
      const trail = item.kind === 'trail';
      const low = item.kind === 'mud' || item.kind === 'log' || item.kind === 'river';
      const x = (low ? f.left + f.width * 0.5 : f.mouthX) + (item.at - run.now) * f.speed;
      let el = els.get(item);
      if (!el) {
        if (x > stage.clientWidth * 1.3 + (item.kind === 'river' ? (RIVER_MS / 2) * f.speed : 0) || full >= 0) continue;
        el = document.createElement(low || trail || item.kind === 'gold' ? 'i' : 'img');
        el.className = low ? { mud: 'puddle', log: 'log', river: 'river' }[item.kind as 'mud' | 'log' | 'river'] : item.kind === 'gold' ? 'bait gold' : trail ? 'charm' : 'bait';
        if (trail) el.innerHTML = charm;
        if (item.kind === 'log') el.innerHTML = '<img src="img/log.webp" alt="">';
        if (item.kind === 'river') el.innerHTML = `<img src="img/brook-${d.period}.webp" alt="">`;
        if (item.kind === 'gold') el.innerHTML = `<img src="${food}" alt="">`;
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
    CROWD.forEach((about, i) => {
      const el = crowd.children[i] as HTMLElement | undefined;
      if (!el) return;
      if (about > run.now + 7000) return;
      const x = f.mouthX + ((posts[i] ??= gapNear(run, about)) - run.now) * f.speed;
      el.style.translate = `${x}px 0`;
      el.classList.toggle('cheer', x < stage.clientWidth * 0.8);
      // A wide stage has the animal's head as high as theirs: they are gone before they come behind it.
      el.style.opacity = String(f.ground - f.height > 0.56 * stage.clientHeight ? 1 : ease((x - f.mouthX - f.food - 0.17 * f.width) / (0.2 * f.width)));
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
    const swell = 1 + JOY * Math.sin((Math.PI * Math.min(joy, JOY_MS)) / JOY_MS);
    const squash = calm() ? 0 : landed < LAND_MS ? 0.13 * Math.sin((Math.PI * landed) / LAND_MS) : up ? -0.05 : going * 0.025 * Math.cos(2 * beat);
    const x = f.left + (full < 0 ? 0 : ease(full / STOP_MS) * ((room() - f.width) / 2 - f.left));
    joined.forEach((who, i) => {
      // Over the back, each a little late after the animal.
      const to = { x: x + f.width * (0.24 + 0.19 * i), y: Math.max(roof + 0.4 * f.food * (i % 2), f.ground - f.height * (1.1 + 0.2 * (i % 2)) - run.h * f.jump * 0.7) };
      const k = calm() ? 1 : 0.08;
      who.x += (to.x - who.x) * k;
      who.y += (to.y - who.y) * k;
      who.el.style.translate = `${who.x}px ${who.y}px`;
    });
    const [phase, much] = flies ? [ran / 230, Math.max(0.35, going)] : [beat, up ? 0.5 : going];
    mud += ((full < STOP_MS ? MUD[puddles]! : MUD[0]) - mud) * 0.12;
    walker?.draw(phase, much, mud);
    runner.style.transform = `translate(${x}px, ${f.ground - f.height - run.h * f.jump - bob * f.height}px)`;
    const spin = (whirl < WHIRL_MS ? -20 * Math.sin((2 * Math.PI * whirl) / WHIRL_MS) : 0) - 360 * (flip < FLIP_MS + BITE_MS ? ease((flip - BITE_MS) / FLIP_MS) : 0);
    const [sx, sy] = [(1 + squash * 0.7) * swell, (1 - squash) * swell];
    // The second jump rocks it about the middle of the body, the rest about the feet. A somersault only with the golden piece in the mouth: before that it has to stay by the food.
    rock.style.transform = `translateY(-50%) rotate(${spin}deg) translateY(50%) rotate(${tilt}deg) scale(${sx}, ${sy})`;
    const turned = (px: number, py: number, deg: number): [number, number] => { const a = (deg * Math.PI) / 180; return [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)]; };
    const [tx, ty] = turned((0.5 - look.mouth.x) * f.width * sx, -(1 - look.mouth.y + (walker ? risen(look.mouth, phase, much, flies) : 0)) * f.height * sy, tilt);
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
    full = 0;
    const still = calm();
    const after = (ms: number, what: () => void): void => void setTimeout(() => { if (stage.isConnected) what(); }, ms);
    // Nothing well timed in this run: a third comes flying all the same, once the animal stands still.
    const extra = complete ? 0 : fuller(petals, filled - petals) - filled;
    const blooms = filled + extra >= FILL;
    ctx.keep({ runs: runs + 1, petals: blooms ? 0 : filled + extra, charms: charms + (blooms ? 1 : 0) });
    if (extra) after(still ? 0 : STOP_MS, () => fillUp(extra));
    for (const [item, el] of els) if (!item.done || item.kind === 'river') { el.classList.add('gone'); nears.get(item)?.classList.add('gone'); }
    hint.remove();
    after(still ? 0 : STOP_MS, () => {
      if (puddles) spray('drop', f.left + (room() - f.width) / 2 + f.width / 2, 12);
      if (!still) {
        if (flip < Infinity) rock.animate([0, 0.25, 0.5, 0.75, 1].map((p) => ({ transform: `translateY(${-50 - 130 * p * (1 - p)}%) rotate(${-360 * p}deg) translateY(50%)` })), { duration: 760, composite: 'add' });
        else rock.animate(['none', 'translateY(-14%) rotate(-7deg)', 'translateY(-16%) rotate(7deg)', 'translateY(-8%) rotate(-6deg)', 'none'].map((transform) => ({ transform })), { duration: 480, composite: 'add' });
        runner.insertAdjacentHTML('beforeend', burstHtml());
      }
    });
    // The flower has a moment of its own before anything else is said.
    const fills = extra ? GIFT_MS + 300 : 0;
    const late = still ? 0 : fills + (blooms ? 1500 : 0);
    if (blooms) after(still ? 0 : STOP_MS + 500 + fills, () => {
      if (charms === MOST_WORN) {
        if (!goal || calm()) { fly(INSECTS - 1, 0, 0); return draw(); }
        stir(4000);
        goal.classList.add('gone');
        send(goal, mouth, '', () => { fly(INSECTS - 1, snout.x, snout.y); ctx.chime('right', FILL); }, prize);
        return;
      }
      dress(Math.min(MOST_WORN, charms + 1));
      const fresh = wornOn.lastElementChild as HTMLElement | null;
      if (!fresh || !goal || calm()) return;
      fresh.style.opacity = '0';
      goal.classList.add('gone');
      runner.style.zIndex = '1'; // in front of the insects
      send(goal, fresh, petalOf(charms), () => {
        fresh.style.opacity = '';
        fresh.classList.add('fresh');
        ctx.chime('right', FILL);
      });
    });
    const fact = end.querySelector<HTMLElement>('.clean-fact')!;
    const tell = both(() => ctx.aloud(fact)); // after the name, when the sentence is there to see
    after(still ? 100 : STOP_MS + 400 + late, () => ctx.roar(d.id, art, true, tell));
    after(still ? 800 : STOP_MS + 800 + late, () => {
      showEnd();
      end.classList.add('on');
      end.querySelector('p')!.innerHTML = `${nameHtml(d.name)} ${t(l, 'isFull')}`;
      fact.innerHTML = ctx.read(gameFact('moves', d, l, runs));
      tell();
      // What it has, and how much of the next one.
      const has = charms + (blooms ? 1 : 0);
      const [coming, next] = [giftSvg(d, has), has < MOST || blooms ? undefined : ctx.next()];
      const kept = end.querySelector<HTMLElement>('.kept')!;
      kept.innerHTML = `<span>${Array.from({ length: has }, (_, i) => giftSvg(d, i, petalOf(i))).join('')}${has < MOST ? `<i class="next" style="--petal:${petalOf(has)};--fill:${blooms ? 0 : filled / FILL}">${coming}<i>${coming}</i></i>` : ''}</span>${blooms ? t(l, STAYS[charms < MOST_WORN ? charmOf(d) : buddyOf(d)]) : ''}${next ? `<a class="chip" href="#/spring/${next.id}" aria-label="${t(l, 'run')} ${next.name}"><img src="${ctx.art(next.id)}" alt="">${icon('run')}</a>` : ''}`;
      kept.hidden = false;
      goal?.classList.add('gone');
      end.querySelector('div')!.hidden = false;
      tap.hidden = true;
      makeRoom();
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
      puddles = Math.min(MUD.length - 1, puddles + 1);
      return;
    }
    if (item.kind === 'trail') {
      ctx.chime('right', run.trail.got - 1);
      els.get(item)?.classList.add('eaten');
      spray('spark', f.mouthX, 3);
      if (run.trail.got !== WHOLE) return;
      glee = GLEE_MS;
      fillUp(FILL);
      return;
    }
    ctx.chime(item.kind === 'gold' ? 'right' : 'munch');
    bite = 180;
    if (els.has(item)) {
      els.get(item)!.classList.add('eaten');
      if (!calm()) gulps.set(item, { x: f.mouthX + (item.at - run.now) * f.speed - snout.x, y: f.mouthY - heightOf(item) * f.jump - snout.y, ms: 0 });
    }
    if (item.kind === 'gold') {
      // Not on the plates and never missed: the animal is glad, and shines until the end.
      flip = 0;
      glee = GLEE_MS;
      stage.classList.add('golden');
      spray('spark', f.mouthX, 16);
      fillUp(FILL);
      return;
    }
    if (item.kind !== 'low') join();
    if (run.eaten === 2) mouth.classList.add('gone');
    view.querySelectorAll('.pips span')[run.eaten - 1]?.classList.add('on');
    if (run.eaten === GOAL) finish();
  };

  const tick = (now: number): void => {
    looping = false;
    if (!stage.isConnected) return;
    const dt = last ? Math.min(50, now - last) : 0;
    last = now;
    if (calm()) Object.assign(run, { h: 0, v: 0 }); // switched on in the middle of a run: from here on it goes by taps
    else {
      ran += dt;
      landed += dt;
      whirl += dt;
      flip += dt;
      joy += dt;
      bite = Math.max(0, bite - dt);
      for (const g of gulps.values()) g.ms += dt;
      if (full >= 0) full += dt;
      const show = full < 0 ? lesson(run) : null;
      if (show && show.left < 1500 && told !== show.item.kind) { told = show.item.kind; ctx.say(told === 'top' ? (flies ? 'flap-twice' : 'twice') : flies ? 'flap' : 'jump'); }
      const waiting = !!show && show.item.kind === 'high' && show.left < WAIT_AT && waited < WAIT_MS;
      if (waiting) waited += dt;
      glee = Math.max(0, glee - dt);
      const happy = 1 + GLEE * Math.min(1, glee / 300);
      const pace = full >= 0 ? 1 - ease(full / STOP_MS) : ease((ran - START_MS) / 500) * (waiting ? 0.06 : Math.max(happy, hurry(run)));
      stage.classList.toggle('fast', full < 0 && hurry(run) > 1);
      const before = run.now;
      const air = run.h > 0;
      const met = step(run, dt, pace);
      const wading = overRiver(run) && run.h < 0.12 && full < 0;
      if (air && run.h === 0) { landed = 0; if (wading) { ctx.chime('splash'); spray('wet', f.left + f.width * 0.5, 14); } else if (!flies) spray('dust', f.left + f.width * 0.5, 4); }
      if (run.h === 0 && !flies && full < 0 && pace > 0.5 && (puff += dt) > (glee ? 80 : 190)) { puff = 0; spray(wading ? 'wet' : 'dust', f.left + f.width * (wading ? 0.5 : 0.3), wading ? 3 : 1); }
      if (flip < Infinity && full < 0 && (glint += dt) > 150) { glint = 0; spray('spark', f.left + f.width * 0.35, 1); }
      const well = timed(run, before).length;
      if (well) {
        joy = 0;
        spray('spark', f.mouthX, 16);
        ctx.chime('right', Math.min(FILL, run.streak - 1)); // higher for each in a row
        fillUp(well);
      }
      met.forEach(meet);
      if (full < 0 && cleared(run, before).length) { glee = GLEE_MS; spray('spark', f.left + f.width * 0.5, 12); }
      draw();
    }
    if (full < 0 || (!calm() && (full < Math.max(lively, STOP_MS + (puddles ? 900 : 200)) || run.h > 0))) roll();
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
  end.querySelector('.again')!.addEventListener('click', () => { ctx.quiet(); renderRun(view, ctx); });

  /** The mud of this landscape, all over: the walker lays it from the feet up, with a soft, crooked edge. Here it only gets its lighter and darker spots. */
  const soil = (): void => {
    const g = walker && Object.assign(document.createElement('canvas'), { width: 128, height: 128 }).getContext('2d');
    if (!g) return;
    const css = getComputedStyle(stage);
    const [deep, thin] = ['--mud', '--mud-2'].map((v) => css.getPropertyValue(v).trim()) as [string, string];
    g.fillStyle = deep;
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 40; i++) {
      const [x, y, r] = [128 * Math.random(), 128 * Math.random(), 5 + 12 * Math.random()];
      const spot = g.createRadialGradient(x, y, 0, x, y, r);
      spot.addColorStop(0, `${thin}b0`);
      spot.addColorStop(1, `${thin}00`);
      g.fillStyle = spot;
      g.fillRect(0, 0, 128, 128);
    }
    walker!.coat(g.canvas);
  };
  img.addEventListener('load', () => {
    walker?.free();
    walker?.canvas.remove();
    walker = calm() ? null : makeWalker(img, flies, f.width);
    if (walker) img.after(walker.canvas);
    img.style.opacity = walker ? '0' : '';
    fit();
    soil();
    dress();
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
  crowd.innerHTML = along.slice(0, CROWD.length).map((id, i) => `<span style="bottom:${[45, 43, 46, 44][i]}%"><img src="${ctx.art(id)}" alt=""></span>`).join('');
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
  if (complete) fly(INSECTS - 1, 0, 0.3 * stage.clientHeight);
  tap.focus({ preventScroll: true });
  roll();
}
