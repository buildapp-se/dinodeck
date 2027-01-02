import { COLS, STUCK_MS, centre, enough, finishCells, newBath, nextPhase, planBath, rub, shareDone, undone, type Bath, type Coat, type Friend, type Point } from './bath.ts';
import { burstHtml } from './challengeView.ts';
import { nextFact } from './bathFact.ts';
import type { Dino, Lang } from './dinos.ts';
import { makeBather, type Bather, type Hold } from './gait.ts';
import { guardEnd } from './guard.ts';
import { icon } from './icons.ts';
import { lookOf } from './sceneView.ts';
import { wakeSound } from './sound.ts';
import { nameHtml, t } from './text.ts';

export interface BathContext {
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
  chime(kind: 'scrub' | 'splash' | 'rain' | 'right' | 'munch'): void;
  hush(): void;
  /** Reads the instruction aloud, for the child who cannot read it. */
  say(key: 'rub' | 'rinse' | 'dry'): void;
  /** A sentence from the card as HTML, with a speaker where it is recorded. */
  read(sentence: string): string;
}

/** The mud and the foam are drawn at this size (longest side) and stretched over the picture, so a turned screen changes nothing. */
const SIZE = 640;
/** How much of the animal is covered at the start. */
const MUDDY: Record<Coat, number> = { brown: 0.7, red: 0.62, grey: 0.72, paint: 0.58 };
/** Deep and thin, as red, green, blue. Paint comes in several pots. */
const COLOURS: Record<Coat, readonly (readonly [number, number, number])[]> = {
  brown: [[52, 30, 15], [124, 80, 46]],
  red: [[104, 38, 18], [176, 84, 46]],
  grey: [[54, 62, 68], [124, 134, 138]],
  paint: [[24, 92, 190], [66, 150, 236], [196, 40, 92], [244, 96, 150], [206, 138, 0], [255, 205, 48], [22, 128, 84], [70, 190, 120]],
};
/** A stage lower than this has no room under the pool. */
const LOW = 400;
const REST_MS = 500;
const SOUND_MS = 300;
/** It draws its breath, and then it sneezes the foam away. */
const ACHOO_MS = 480;
/** The clean animal stands alone this long before the end panel comes. */
const ADMIRE_MS = 2000;
/** Baths finished since the app was opened: each new one has something new in it. */
let baths = 0;

const SPONGE = '<svg class="sponge" viewBox="0 0 100 76" aria-hidden="true"><path d="M14 12Q50 2 86 12q12 4 11 24t-9 30q-38 10-76 0Q3 58 3 36T14 12z" fill="#f2c14a"/><path d="M5 48q45 14 90 0-2 13-7 18-38 10-76 0-5-5-7-18z" fill="#cf9327"/><g fill="#c98d24"><ellipse cx="26" cy="25" rx="7" ry="5"/><ellipse cx="50" cy="17" rx="4" ry="3"/><ellipse cx="68" cy="28" rx="8" ry="6"/><ellipse cx="44" cy="37" rx="5" ry="4"/><ellipse cx="85" cy="40" rx="4" ry="4"/><ellipse cx="18" cy="42" rx="4" ry="3"/></g></svg>';
const SHOWER = '<svg class="head" viewBox="0 0 100 76" aria-hidden="true"><path d="M52 30Q56 6 94 5" fill="none" stroke="#4c6b7c" stroke-width="11" stroke-linecap="round"/><path d="M10 58q4-32 40-32t40 32z" fill="#7f9fb0"/><path d="M20 50q6-17 26-18" fill="none" stroke="#dcebf2" stroke-width="5" stroke-linecap="round"/><rect x="5" y="56" width="90" height="12" rx="6" fill="#4c6b7c"/></svg>';

const BRUSH = '<svg class="scrub" viewBox="0 0 100 76" aria-hidden="true"><g stroke="#f7efdc" stroke-width="5" stroke-linecap="round"><path d="M12 46v22M21 46v25M30 46v22M39 46v25M48 46v22M57 46v25M66 46v22M75 46v25M84 46v22"/></g><path d="M6 32q0-10 10-10h10Q50 2 76 22h8q10 0 10 10v10q0 6-6 6H12q-6 0-6-6z" fill="#3f8f84"/><path d="M36 25q14-11 30 0-14 7-30 0z" fill="#a9cfdc"/><path d="M14 28h16M72 28h10" stroke="#8fd0c5" stroke-width="4" stroke-linecap="round"/></svg>';
const BUCKET = '<svg class="pail" viewBox="0 0 100 76" aria-hidden="true"><g transform="rotate(-118 54 36)"><path d="M30 12h52l-8 50H38z" fill="#e2574c"/><path d="M32 24h48l-2 11H34z" fill="#fff" opacity=".35"/><ellipse cx="56" cy="12" rx="26" ry="7" fill="#8fd3ea" stroke="#b23a31" stroke-width="4"/></g></svg>';
const TOWEL = '<svg class="cloth" viewBox="0 0 100 76" aria-hidden="true"><path d="M8 18q20-14 42-4t42-2q6 24 0 50-22 12-42 2T8 66Q2 42 8 18z" fill="#f48fb1"/><path d="M8 30q21-13 43-3t42-2v9q-22 12-42 2T7 40zM7 52q22-13 43-3t43-2v6q-22 12-43 3T8 60z" fill="#fff" opacity=".75"/></svg>';
/** For the wall of a tall stage. */
const SHELF = '<svg viewBox="0 0 260 110"><path d="M6 92h248v10H6z" fill="#b98652"/><path d="M6 92h248v4H6z" fill="#d9a871"/><rect x="28" y="66" width="70" height="26" rx="9" fill="#f48fb1"/><rect x="32" y="42" width="62" height="25" rx="9" fill="#fff8e6"/><path d="M28 79h70M32 55h62" stroke="#2e2a20" stroke-opacity=".12" stroke-width="3"/><path d="M120 46q0-8 8-8h14q8 0 8 8v46h-30z" fill="#3f8f84"/><path d="M128 38v-9h14v9zM124 24h20l8 4v4h-28z" fill="#2c6b63"/><path d="M135 56q9 11 0 19-9-8 0-19z" fill="#cdeefa"/><path d="M184 64h46l-6 28h-34z" fill="#d9774a"/><path d="M181 58h52v9h-52z" fill="#c05f35"/><path d="M207 58Q205 20 180 16q4 26 27 42zM207 58q2-46 28-44-2 30-28 44zM207 58q-16-22-40-14 12 18 40 14zM207 58q18-24 42-10-16 16-42 10z" fill="#5d9b3c"/></svg>';
const PALS: Record<Friend, string> = {
  duck: '<path d="M6 32q-3-10 8-8l12 2Q24 6 38 5t15 12q0 7-6 11 6 14-9 18H20Q9 46 6 32z" fill="#ffd23f"/><path d="M51 15l8 2q2 4-2 5l-7 1z" fill="#f08a24"/><circle cx="43" cy="14" r="2.6" fill="#2e2a20"/><path d="M16 33q8 8 18 1" fill="none" stroke="#d99e12" stroke-width="3" stroke-linecap="round"/>',
  frog: '<path d="M8 40Q4 22 20 16q-2-12 8-10 2 0 4 4 2-4 5-4 9-2 8 10 13 6 9 24l4 5H4z" fill="#6cbf4b"/><circle cx="25" cy="13" r="5" fill="#fff"/><circle cx="41" cy="13" r="5" fill="#fff"/><circle cx="25" cy="13" r="2.5" fill="#2e2a20"/><circle cx="41" cy="13" r="2.5" fill="#2e2a20"/><path d="M22 27q11 8 22 0" fill="none" stroke="#2f6b25" stroke-width="3" stroke-linecap="round"/><path d="M18 45q-2-9 5-9M48 45q2-9-5-9" fill="none" stroke="#479332" stroke-width="3" stroke-linecap="round"/>',
  snail: '<path d="M4 45q-1-7 8-7h30q7-1 7-12l-1-9 3-1 3 9 4-8 3 2-4 12q-1 14-13 14z" fill="#e9bf87"/><circle cx="24" cy="26" r="17" fill="#c9683f"/><path d="M24 26q5-5 8 1t-6 9-14-5 3-16 17 1" fill="none" stroke="#f6d9ae" stroke-width="3.5" stroke-linecap="round"/><circle cx="53" cy="33" r="1.8" fill="#2e2a20"/>',
  fish: '<path d="M4 12q12 2 14 11Q28 8 44 12q13 4 14 14-3 11-16 14-15 2-24-10-2 9-14 11 5-15 0-29z" fill="#ff8f4a"/><path d="M30 11q-5 14 1 29M40 11q-4 14 1 29" fill="none" stroke="#fff" stroke-width="5"/><circle cx="50" cy="22" r="3" fill="#2e2a20"/>',
};
const pal = (f: Friend): string => `<svg viewBox="0 0 62 50">${PALS[f]}</svg>`;
const LEAVES = ['#5d9b3c', '#d98a2b', '#8fb53a', '#b9532c'].map((c) => `<svg viewBox="0 0 50 30"><path d="M2 15Q16-4 42 12l7 2-7 3Q16 34 2 15z" fill="${c}"/><path d="M8 15h36M18 15l6-6M18 15l6 7M28 15l6-5M28 15l6 6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/></svg>`);

const paper = (w: number, h: number): CanvasRenderingContext2D | null => Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext?.('2d') ?? null;
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const smooth = (v: number): number => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c); };
// The same "random" heights every time, looked up: the mud asks for them a million times.
const HEIGHTS = Float32Array.from({ length: 4096 }, (_, i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); });
const hash = (x: number, y: number): number => HEIGHTS[(x * 57 + y * 1013) & 4095]!;
/** Soft hills between 0 and 1, about one to each whole number. */
function hills(x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = smooth(x - i);
  const v = smooth(y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}

/** Thick wet mud (or paint) over most of the animal, thickest low down and thin round the face, never twice in the same places. Lit from the upper left, like the paintings. */
function mudCoat(g: CanvasRenderingContext2D, alpha: Uint8ClampedArray, face: Point, coat: Coat): Uint8Array {
  const { width: w, height: h } = g.canvas;
  const [ox, oy] = [Math.floor(Math.random() * 900), Math.floor(Math.random() * 900)];
  const size = coat === 'paint' ? 7 : 6 + Math.random() * 4;
  const colours = COLOURS[coat];
  const lie = new Float32Array(w * h);
  const on: number[] = [];
  for (let i = 0; i < lie.length; i++) {
    if (!alpha[i * 4 + 3]) { lie[i] = -9; continue; } // air
    const x = (i % w) / SIZE;
    const y = Math.floor(i / w) / SIZE;
    const bare = Math.max(0, 1 - Math.hypot(x - face.x / SIZE - 0.08, y - face.y / SIZE + 0.03) / 0.2);
    lie[i] = 0.62 * hills(x * size + ox, y * size + oy) + 0.26 * hills(x * 19 + ox, y * 19 + oy) + 0.12 * hills(x * 45, y * 45 + 3) + (0.2 * y * SIZE) / h - 0.5 * bare;
    if (alpha[i * 4 + 3]! > 128 && i % 3 === 0) on.push(lie[i]!);
  }
  const shore = on.sort((a, b) => a - b)[Math.floor((1 - MUDDY[coat]) * on.length)] ?? 0;
  const high = lie.map((v, i) => v < shore ? 0 : 0.75 * smooth((v - shore) / 0.14) + 0.3 * hills((i % w) / 17, Math.floor(i / w) / 13));
  const paint = g.createImageData(w, h);
  const muddy = new Uint8Array(w * h);
  for (let i = 0; i < lie.length; i++) {
    const over = (lie[i]! - shore) / 0.012;
    if (over <= 0) continue;
    muddy[i] = 1;
    const up = Math.max(i - 2 - 2 * w, 0);
    const slope = high[i]! - high[up]!;
    const deep = smooth((lie[i]! - shore) / 0.08);
    const light = Math.max(-0.3, Math.min(0.3, slope * 1.5));
    const wet = smooth((slope - 0.055) / 0.07) * 0.7;
    const [px, py] = [((i % w) / SIZE) * 5 + ox, (Math.floor(i / w) / SIZE) * 5 + oy];
    // Patches with crooked edges, each from its own pot.
    const pot = colours.length > 2 ? 2 * Math.floor(3.99 * hash(Math.floor(px + 1.1 * hills(px * 2, py * 2)), Math.floor(py + 1.1 * hills(py * 2, px * 2)))) : 0;
    const [thin, thick] = [colours[pot]!, colours[pot + 1]!];
    for (let k = 0; k < 3; k++) paint.data[i * 4 + k] = mix(mix(thin[k]!, thick[k]!, deep) * (1 + light), [246, 226, 200][k]!, wet);
    paint.data[i * 4 + 3] = 255 * smooth(over);
  }
  g.putImageData(paint, 0, 0);
  return muddy;
}

/**
 * How wide the animal is, how far its pool is lifted from the bottom and how much is left free to the right of it, in px. Under the pool there is
 * room for the button, and later for the end `panel`, which never covers the animal. A low stage is wide: there both stand to the right.
 */
export function bathFrame(w: number, h: number, ratio: number, panel = 0): { width: number; lift: number; side: number } {
  const low = h < LOW;
  const foot = low ? 0 : Math.max(0, (panel ? panel + 24 : 76) - 0.03 * h);
  const side = low && panel ? Math.min(0.45 * w, 300) : 0;
  const room = 0.92 * h - foot - (panel ? 12 : 62); // over its head: the words that say what to do
  const width = Math.min(0.94 * (w - side), 900, room / ratio);
  return { width, lift: foot + 0.5 * Math.max(0, room - width * ratio), side };
}

export function renderBath(view: HTMLElement, ctx: BathContext): void {
  const { lang: l, dino: d } = ctx;
  const plan = planBath(baths, Math.random);
  view.innerHTML = `
    <section class="bath">
      <h2 class="visually-hidden">${t(l, 'bath')} <span lang="la">${d.name}</span></h2>
      <div class="run-top"><a class="chip" href="${ctx.back}">${icon('next')} ${t(l, 'back')}</a></div>
      <div class="stage bath-stage">
        <i class="shelf" aria-hidden="true">${SHELF}</i>
        <i class="pool"></i>
        <div class="washed"><div class="art"><span class="art-missing">${icon('scene')}</span><img alt=""><canvas aria-hidden="true"></canvas></div><div class="stuck" aria-hidden="true"></div></div>
        <i class="pool near"></i>
        <div class="pals" aria-hidden="true"></div>
        <div class="bits" aria-hidden="true"></div>
        <div class="bath-tool idle ${plan.tool}" aria-hidden="true">${plan.tool === 'brush' ? BRUSH : SPONGE}${plan.rinse === 'bucket' ? BUCKET : SHOWER}${plan.towel ? TOWEL : ''}<i class="water"></i><span class="point">${icon('hand')}</span></div>
        <p class="run-hint" role="status">${t(l, 'rub')}!</p>
        <button type="button" class="big bath-do">${t(l, 'rub')}</button>
        <div class="run-end">
          <p role="status"></p>
          <p class="clean-fact"></p>
          <div hidden>
            <button type="button" class="big again">${icon('again')}${t(l, 'again')}</button>
            <a class="big" href="${ctx.scene}">${icon('scene')}${t(l, 'display')}</a>
          </div>
        </div>
      </div>
    </section>`;

  const $ = <T extends HTMLElement>(s: string): T => view.querySelector<T>(s)!;
  const [root, stage, washed, art, bits, tool, hint, button, end] = ['.bath', '.bath-stage', '.washed', '.bath .art', '.bits', '.bath-tool', '.bath .run-hint', '.bath-do', '.run-end'].map((s) => $(s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  const img = $<HTMLImageElement>('.bath .art img');
  const canvas = $<HTMLCanvasElement>('.bath .art canvas');
  const [stuck, pals] = [$('.stuck'), $('.pals')];
  const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

  let bath: Bath | null = null;
  let g: CanvasRenderingContext2D | null = null;
  let mud: CanvasRenderingContext2D | null = null;
  let foam: CanvasRenderingContext2D | null = null;
  /** Between two phases: what is left goes by itself. */
  let busy = false;
  /** Every finger that is down, and where it was: children wash with both hands. The tool follows the one that came last. */
  const fingers = new Map<number, Point>();
  let sounded = -SOUND_MS;
  let bubbled = 0;
  const showEnd = guardEnd(end);
  /** When the last spot got clean, and when the child began with this phase (0: not yet). */
  let progress = performance.now();
  let began = 0;
  /** The picture that leans and squints, where there is WebGL. */
  let body: Bather | null = null;
  let dirty = true;
  /** What lies on the animal: leaves, and friends under the mud. Where, in cells. */
  const things: { el: HTMLElement; at: Point; friend: boolean }[] = [];
  let sneezed = 0;
  /** The end panel shows: the animal makes room for it. */
  let ended = false;

  const after = (ms: number, what: () => void): void => void setTimeout(() => { if (stage.isConnected) what(); }, ms);
  /** How wide the sponge rubs, from the middle, in px: never less than a fingertip. */
  const reach = (): number => Math.max(24, 0.095 * Math.max(washed.clientWidth, washed.clientHeight));

  const show = (): void => {
    if (!g || !mud || !foam || bath?.phase === 'clean') return; // clean: the papers are put away
    const { width: w, height: h } = canvas;
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(mud.canvas, 0, 0);
    g.drawImage(foam.canvas, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(img, 0, 0, w, h);
    dirty = true;
  };

  /** One round bubble of foam, and the mud under it gone. The blue rim shows it on a pale animal. */
  const puff = (x: number, y: number, r: number): void => {
    mud!.beginPath();
    mud!.arc(x, y, r * 0.95, 0, 7);
    mud!.fill();
    const ball = foam!.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
    for (const [at, colour] of [[0, '#fff'], [0.6, '#fbfeff'], [0.86, '#dcecf6'], [0.97, '#9fc3d9'], [1, '#9fc3d900']] as const) ball.addColorStop(at, colour);
    foam!.fillStyle = ball;
    foam!.beginPath();
    foam!.arc(x, y, r, 0, 7);
    foam!.fill();
  };
  const rinse = (x: number, y: number, r: number): void => { foam!.beginPath(); foam!.arc(x, y, r, 0, 7); foam!.fill(); };
  const some = (from: number, to: number): number => mix(from, to, Math.random());

  /** A finished cell shows as finished, however the bubbles along the finger happened to fall. */
  const cover = (cells: readonly number[]): void => {
    const cell = canvas.width / COLS;
    for (const i of cells) {
      const c = centre(bath!, i);
      if (bath!.phase !== 'mud') rinse(c.x * cell, c.y * cell, cell * 0.85);
      else for (let n = 0; n < 7; n++) puff((c.x + (n ? some(-0.55, 0.55) : 0)) * cell, (c.y + (n ? some(-0.55, 0.55) : 0)) * cell, cell * (n ? some(0.22, 0.5) : 0.72));
    }
  };

  /** Bits that fly and are gone: bubbles, foam that runs off, drops of water. `x`, `y` in the stage. */
  const bit = (kind: string, x: number, y: number, size: number, dx: number, dy: number): void => {
    if (calm()) return;
    const el = document.createElement('i');
    el.className = kind;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = `${size}px`;
    el.style.setProperty('--dx', `${dx}px`);
    el.style.setProperty('--dy', `${dy}px`);
    el.addEventListener('animationend', () => el.remove());
    bits.append(el);
  };

  const setTool = (x: number, y: number): void => { tool.style.translate = `${x}px ${y}px`; };
  const fit = (): void => {
    const [w, h] = [stage.clientWidth, stage.clientHeight];
    const ratio = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 0.6;
    const { width, lift, side } = bathFrame(w, h, ratio, ended ? end.offsetHeight : 0);
    stage.style.setProperty('--lift', `${lift}px`);
    stage.style.setProperty('--side', `${side}px`);
    stage.classList.toggle('low', h < LOW);
    stage.classList.toggle('tall', h * 0.92 - lift - width * ratio > 170);
    washed.style.width = `${width}px`;
    washed.style.height = `${width * ratio}px`;
    tool.style.setProperty('--r', `${reach()}px`);
    if (tool.classList.contains('idle')) setTool(w / 2 + width * 0.12, 0.92 * h - lift - width * ratio * 0.5);
  };

  const jump = (): void => void washed.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-9%) rotate(-3deg)', easing: 'ease-in' }, { transform: 'scale(1.04, .95)', offset: 0.85 }, { transform: 'none' }], { duration: 460 });
  const shine = (): void => { for (let i = 0; i < 8; i++) after(i * 60, () => bit('twinkle', washed.offsetLeft + washed.clientWidth * some(0.1, 0.9), washed.offsetTop + washed.clientHeight * some(0.1, 0.8), some(22, 40), 0, 0)); };

  /** A leaf falls off, or a friend comes out of the mud and hops down to the pool, where it stays. */
  const loosen = (one: (typeof things)[number]): void => {
    things.splice(things.indexOf(one), 1);
    const { el } = one;
    if (!one.friend) {
      if (calm()) return el.remove();
      el.classList.add('off');
      el.addEventListener('animationend', () => el.remove());
      return;
    }
    const [from, n] = [el.getBoundingClientRect(), pals.children.length];
    el.className = `pal pal-${n}`;
    el.style.left = el.style.top = '';
    pals.append(el);
    ctx.chime('right');
    if (calm()) return;
    const to = el.getBoundingClientRect();
    const [dx, dy] = [from.left - to.left, from.top - to.top];
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.8)` }, { transform: `translate(${dx}px, ${dy}px) scale(1.5)`, offset: 0.3, easing: 'ease-out' }, { transform: `translate(${dx / 2}px, ${Math.min(dy, 0) - 70}px) scale(1.3)`, offset: 0.65, easing: 'ease-in' }, { transform: 'none' }], 1100);
    after(1050, () => { for (let i = 0; i < 7; i++) bit('drip fly', el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight * 0.7, some(5, 10), some(-45, 45), -some(20, 60)); });
  };

  const aim: Hold = { squint: 0, nod: 0, thrust: 0, breath: 0, lift: 0, foot: 0.3 };
  const hold: Hold = { ...aim };
  let lean = 0;
  let happy = 0;
  let lastFrame = 0;
  /** The finger on the picture, as shares of it, and when it last rubbed. */
  let touch = { x: 0.5, y: 0.5, when: -1e9 };
  /** The animal is alive: it breathes and blinks, leans into the sponge, squints when it comes near the eye, and lifts a foot that is washed. */
  const live = (now: number): void => {
    if (!stage.isConnected) return body?.free();
    requestAnimationFrame(live);
    if (!body) return;
    const dt = Math.min(50, now - lastFrame);
    lastFrame = now;
    const look = lookOf(img, d.id);
    const rubbing = fingers.size > 0 && now - touch.when < 350;
    const close = Math.hypot(touch.x - look.eye.x, (touch.y - look.eye.y) * look.ratio) < 0.26;
    const phase = bath?.phase ?? 'mud';
    Object.assign(aim, {
      squint: now < happy || (rubbing && (close || phase === 'wet')) ? 1 : now % 3700 < 150 ? 1 : 0,
      nod: rubbing && close ? 0.025 * Math.sin(now / 110) : phase === 'foam' && rubbing ? 0.02 : 0,
      thrust: 0,
      lift: rubbing && touch.y > 0.68 ? 1 : 0,
    });
    if (hold.lift < 0.06) hold.foot = touch.x;
    const sneeze = sneezed && now - sneezed;
    if (sneeze && sneeze < ACHOO_MS + 260) Object.assign(aim, sneeze < ACHOO_MS ? { thrust: 0.045, nod: -0.035, squint: 1 } : { thrust: -0.07, nod: 0.05, squint: 1 });
    const k = 1 - Math.exp(-dt / (sneeze && sneeze > ACHOO_MS && sneeze < ACHOO_MS + 260 ? 35 : 90));
    for (const key of ['squint', 'nod', 'thrust', 'lift'] as const) hold[key] += (aim[key] - hold[key]) * k;
    hold.breath = 0.007 * (1 + Math.sin(now / 620));
    lean += ((rubbing ? Math.max(-5, Math.min(5, (touch.x - 0.5) * 11)) + 1.1 * Math.sin(now / 95) : 0) - lean) * k;
    washed.style.rotate = `${lean.toFixed(2)}deg`;
    if (dirty) { body.coat(canvas); dirty = false; }
    body.draw(hold);
  };
  /** The foam tickles, once in every bath. */
  const sneeze = (): void => {
    if (sneezed || calm() || !body) return;
    sneezed = performance.now();
    after(ACHOO_MS, () => {
      const { mouth } = lookOf(img, d.id);
      const [x, y] = [washed.offsetLeft + mouth.x * washed.clientWidth, washed.offsetTop + mouth.y * washed.clientHeight];
      ctx.chime('munch');
      for (let i = 0; i < 16; i++) bit('bubble', x + some(-6, 14), y + some(-10, 10), some(10, 34), -some(20, Math.max(50, x)), some(-90, 60));
    });
  };

  const finish = (): void => {
    baths++;
    ctx.hush();
    tool.hidden = true;
    hint.hidden = true;
    const still = calm();
    after(still ? 0 : 250, () => {
      ctx.chime('splash');
      if (still) return;
      washed.animate([0, -7, 7, -7, 6, -5, 3, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })), { duration: 750 });
      const [x, y, w, h] = [washed.offsetLeft, washed.offsetTop, washed.clientWidth, washed.clientHeight];
      for (let i = 0; i < 26; i++) {
        const side = some(-1, 1);
        bit('drip fly', x + w * (0.5 + side * 0.4), y + h * some(0.2, 0.8), some(6, 14), side * w * some(0.2, 0.5), -h * some(0.1, 0.5));
      }
      washed.insertAdjacentHTML('beforeend', burstHtml());
    });
    after(still ? 100 : 1050, () => { happy = performance.now() + 900; if (!still) shine(); ctx.roar(d.id, art, true); });
    after(ADMIRE_MS + (still ? 0 : 1050), () => {
      showEnd();
      end.classList.add('on');
      end.querySelector('p')!.innerHTML = `${nameHtml(d.name)} ${t(l, 'isClean')}`;
      end.querySelector('.clean-fact')!.innerHTML = ctx.read(nextFact('clean', d, l));
      end.querySelector('div')!.hidden = false;
      button.hidden = ended = true;
      stage.classList.add('done');
      fit();
      end.querySelector<HTMLElement>('.again')!.focus({ preventScroll: true });
    });
  };

  /** Drops of water where the foam was. */
  const wet = (): void => {
    foam!.globalCompositeOperation = 'source-over';
    const cell = canvas.width / COLS;
    for (const i of undone(bath!)) for (let n = 0; n < 3; n++) {
      const c = centre(bath!, i);
      const [x, y, r] = [(c.x + some(-0.5, 0.5)) * cell, (c.y + some(-0.5, 0.5)) * cell, cell * some(0.1, 0.24)];
      const drop = foam!.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
      for (const [at, colour] of [[0, '#fff'], [0.25, '#d8f1fb'], [0.8, '#7cc3e0'], [1, '#3f8fb4']] as const) drop.addColorStop(at, colour);
      foam!.fillStyle = drop;
      foam!.beginPath();
      foam!.arc(x, y, r, 0, 7);
      foam!.fill();
    }
  };

  const goOn = (): void => {
    [...things].forEach((one, i) => after(i * 130, () => { if (things.includes(one)) loosen(one); }));
    nextPhase(bath!);
    [progress, began, busy] = [performance.now(), 0, false];
    const { phase } = bath!;
    mud!.clearRect(0, 0, canvas.width, canvas.height);
    if (phase === 'clean') {
      g!.clearRect(0, 0, canvas.width, canvas.height);
      if (body) { body.coat(canvas); dirty = false; }
      foam!.canvas.width = 0;
      canvas.hidden = busy = true;
      return finish();
    }
    if (phase === 'wet') wet();
    show();
    foam!.globalCompositeOperation = 'destination-out';
    foam!.fillStyle = '#000';
    tool.classList.remove(plan.tool, plan.rinse);
    tool.classList.add(phase === 'wet' ? 'towel' : plan.rinse);
    if (!fingers.size) { tool.classList.add('idle'); fit(); }
    const key = phase === 'wet' ? 'dry' : 'rinse';
    ctx.hush();
    hint.textContent = `${t(l, key)}!`;
    hint.classList.remove('gone');
    button.textContent = t(l, key);
    ctx.say(key);
  };

  /** Draws what was rubbed, and goes on to the next phase when enough is done. */
  const rubbed = (cells: readonly number[]): void => {
    cover(cells);
    if (cells.length) progress = performance.now();
    if (bath!.phase === 'mud' && shareDone(bath!) > 0.4) sneeze();
    if (shareDone(bath!) >= enough(began ? performance.now() - began : 0)) {
      busy = true;
      const rest = finishCells(bath!, 1).sort(() => Math.random() - 0.5);
      const all = rest.length;
      const t0 = performance.now();
      const step = (): void => {
        if (!stage.isConnected) return;
        const due = calm() ? 0 : Math.ceil(all * (1 - (performance.now() - t0) / REST_MS));
        cover(rest.splice(Math.max(0, due)));
        show();
        if (rest.length) requestAnimationFrame(step);
        else goOn();
      };
      return step();
    }
    show();
  };

  /** What is left sparkles, and a tool nobody holds goes there and shows how. */
  const point = (): void => {
    const size = washed.clientWidth / COLS;
    const left = undone(bath!).sort(() => Math.random() - 0.5).map((i) => { const c = centre(bath!, i); return { x: washed.offsetLeft + c.x * size, y: washed.offsetTop + c.y * size }; });
    left.slice(0, 9).forEach((at, i) => after(i * 90, () => bit('twinkle', at.x, at.y, Math.max(26, size * 1.1), 0, 0)));
    if (fingers.size || !left[0]) return;
    tool.classList.add('idle');
    setTool(left[0].x, left[0].y);
  };
  const look = (): void => after(900, () => {
    if (!bath || bath.phase === 'clean') return;
    const wait = performance.now() - progress;
    if (!busy && began) rubbed([]);
    if (!busy && wait > STUCK_MS) point();
    look();
  });

  /** The finger, in the stage and on the picture. */
  const move = (e: PointerEvent): void => {
    const box = stage.getBoundingClientRect();
    const at = { x: e.clientX - box.left, y: e.clientY - box.top };
    const from = fingers.get(e.pointerId) ?? at;
    fingers.set(e.pointerId, at);
    if ([...fingers.keys()].at(-1) === e.pointerId) setTool(at.x, at.y);
    if (busy || !bath) return;
    if (from !== at && from.x === at.x && from.y === at.y) return;
    const px = canvas.width / washed.clientWidth; // px on the paper for each px on the screen
    const cell = canvas.width / COLS;
    const { phase } = bath;
    const big = phase === 'foam' && plan.rinse === 'bucket';
    const r = reach() * px * (big ? 1.5 : 1);
    const on = (p: Point): Point => ({ x: ((p.x - washed.offsetLeft) * px) / cell, y: ((p.y - washed.offsetTop) * px) / cell });
    const [a, b] = [on(from), on(at)];
    for (const one of [...things]) if (!one.friend && Math.hypot(one.at.x - b.x, one.at.y - b.y) < (1.2 * r) / cell) { loosen(one); ctx.chime('scrub'); }
    const { touched, done } = rub(bath, a, b, r / cell);
    if (!touched) return;
    for (const one of [...things]) if (one.friend && bath.left[COLS * Math.floor(one.at.y) + Math.floor(one.at.x)] === 0) loosen(one);
    began ||= performance.now();
    touch = { x: (at.x - washed.offsetLeft) / washed.clientWidth, y: (at.y - washed.offsetTop) / washed.clientHeight, when: performance.now() };
    hint.classList.add('gone');
    const steps = Math.ceil((Math.hypot(b.x - a.x, b.y - a.y) * cell) / (r * 0.45)) || 1;
    for (let i = 1; i <= steps; i++) {
      const [x, y] = [mix(a.x, b.x, i / steps) * cell, mix(a.y, b.y, i / steps) * cell];
      if (phase !== 'mud') rinse(x + some(-0.5, 0.5) * r, y + some(-0.4, 0.8) * r, r * some(0.3, 0.5));
      else puff(x + some(-0.75, 0.75) * r, y + some(-0.75, 0.75) * r, r * some(0.2, 0.45));
    }
    const now = performance.now();
    if (now - sounded > SOUND_MS) { sounded = now; ctx.chime(big ? 'splash' : phase === 'foam' ? 'rain' : 'scrub'); }
    if (now - bubbled > 90) {
      bubbled = now;
      const s = reach();
      if (phase === 'wet') bit('twinkle', at.x + some(-1, 1) * s, at.y + some(-1, 1) * s, s * some(0.6, 1), 0, 0);
      else if (phase === 'foam') bit(big && Math.random() < 0.6 ? 'drip run' : 'suds', at.x + some(-1, 1) * s, at.y + s * 0.6, s * some(0.25, 0.6), some(-8, 8), Math.max(20, washed.offsetTop + washed.clientHeight - at.y));
      else bit('bubble', at.x + some(-1, 1) * s, at.y - s * 0.4, s * some(0.3, 0.9), some(-40, 40), -s * some(3, 6));
    }
    rubbed(done);
  };
  const lift = (e: PointerEvent): void => {
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    tool.classList.remove('pour');
    ctx.hush();
  };

  stage.addEventListener('pointerdown', (e) => {
    if (e.button || !bath || (e.target as Element).closest('button, a, .run-end.on')) return;
    if (bath.phase === 'clean') {
      const box = washed.getBoundingClientRect();
      // Clean and shining: a tap on it, and it says hello.
      if (!end.classList.contains('on') || e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) return;
      happy = performance.now() + 700;
      if (!calm()) { jump(); shine(); }
      return ctx.roar(d.id, art, true);
    }
    wakeSound();
    button.blur(); // WebKit may show it after a tap on a link
    fingers.delete(e.pointerId);
    try { stage.setPointerCapture(e.pointerId); } catch { /* capture is nice-to-have */ }
    tool.classList.remove('idle');
    tool.classList.add('pour');
    move(e);
  });
  stage.addEventListener('pointermove', (e) => { if (fingers.has(e.pointerId)) move(e); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) stage.addEventListener(type, lift);
  // No touch gestures: Chromium takes the next tap for the end of a fling and drops it.
  stage.addEventListener('touchstart', (e) => { if (!(e.target as Element).closest('button, a')) e.preventDefault(); });
  // For the keyboard and the screen reader. A held Enter is stopped for the whole page in main.ts.
  button.addEventListener('click', () => {
    if (busy || !bath) return;
    hint.classList.add('gone');
    ctx.chime(bath.phase === 'foam' ? 'splash' : 'scrub');
    began ||= performance.now();
    for (const one of things.slice(0, 2)) loosen(one);
    rubbed(finishCells(bath, 0.25));
  });
  end.querySelector('.again')!.addEventListener('click', () => renderBath(view, ctx));

  const begin = (): void => {
    if (!stage.isConnected || !img.complete) return;
    fit();
    body?.free();
    body?.canvas.remove();
    body = calm() ? null : makeBather(img, lookOf(img, d.id), img.src.includes('/cute/'));
    if (body) art.append(body.canvas);
    art.classList.toggle('live', !!body);
    if (bath) return show(); // the child's painting has taken the drawing's place: the same animal, so the bath goes on
    const { ratio, mouth } = lookOf(img, d.id);
    const w = Math.round(SIZE / Math.max(1, ratio));
    const h = Math.round(w * ratio);
    Object.assign(canvas, { width: w, height: h });
    g = canvas.getContext('2d');
    mud = paper(w, h);
    foam = paper(w, h);
    if (!g || !mud || !foam) return finish();
    g.drawImage(img, 0, 0, w, h);
    const alpha = g.getImageData(0, 0, w, h).data;
    const muddy = mudCoat(mud, alpha, { x: mouth.x * w, y: mouth.y * h }, plan.coat);
    mud.globalCompositeOperation = 'destination-out';
    const cell = w / COLS;
    const cells = Array<number>(COLS * Math.ceil(h / cell)).fill(0);
    muddy.forEach((m, i) => { if (m && alpha[i * 4 + 3]! > 128) cells[COLS * Math.floor(Math.floor(i / w) / cell) + Math.floor((i % w) / cell)]! += 1 / (cell * cell); });
    bath = newBath(cells, COLS, plan.towel);
    if (!bath.counts.includes(true)) return finish(); // nothing to rub: never leave the child with a sponge that does nothing
    show();
    strew();
    progress = performance.now();
    look();
    if (body) requestAnimationFrame(live);
  };
  /** The leaves stick where they like, and the friends sit in the thick of the mud, away from each other. */
  const strew = (): void => {
    const all = bath!.counts.flatMap((counts, i) => (counts ? [i] : [])).sort(() => Math.random() - 0.5);
    const inside = all.filter((i) => [i - 1, i + 1, i - COLS, i + COLS].every((j) => bath!.counts[j]));
    const put = (i: number, html: string, kind: string, friend: boolean): void => {
      const [el, at] = [document.createElement('span'), centre(bath!, i)];
      el.className = kind;
      el.innerHTML = html;
      el.style.left = `${(100 * at.x) / COLS}%`;
      el.style.top = `${(100 * at.y * canvas.width) / COLS / canvas.height}%`;
      if (!friend) el.style.rotate = `${some(-80, 80)}deg`;
      stuck.append(el);
      things.push({ el, at, friend });
    };
    plan.friends.forEach((f, n) => { const i = inside[n * 5] ?? all[n]; if (i !== undefined) put(i, pal(f), 'lump', true); });
    all.slice(-plan.leaves || all.length).forEach((i, n) => put(i, LEAVES[n % 4]!, 'leaf', false));
  };
  // WebKit draws nothing on a canvas from a picture that has loaded but is not decoded yet.
  img.addEventListener('load', () => void img.decode().then(begin, begin));
  // Offline before the picture was saved: the page-wide handler takes the <img> away, and Back is what is left.
  img.addEventListener('error', () => {
    root.classList.add('failed');
    hint.textContent = t(l, 'paintMissing');
  });
  ctx.showArt(img);
  // Fires with the first size, when the screen is turned, and once more when the view is left.
  const watch = new ResizeObserver(() => {
    if (stage.isConnected) return fit();
    ctx.hush();
    watch.disconnect();
  });
  watch.observe(stage);
  button.focus({ preventScroll: true });
  ctx.say('rub');
}
