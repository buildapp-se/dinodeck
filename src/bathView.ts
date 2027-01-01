import { COLS, STUCK_MS, centre, enough, finishCells, newBath, nextPhase, rub, shareDone, undone, type Bath, type Point } from './bath.ts';
import { burstHtml } from './challengeView.ts';
import type { Dino, Lang } from './dinos.ts';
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
  roar(id: string, el: HTMLElement): void;
  chime(kind: 'scrub' | 'splash' | 'rain'): void;
  hush(): void;
  /** Reads the instruction aloud, for the child who cannot read it. */
  say(key: 'rub' | 'rinse'): void;
}

/** The mud and the foam are drawn at this size (longest side) and stretched over the picture, so a turned screen changes nothing. */
const SIZE = 640;
/** How much of the animal is muddy at the start. */
const MUDDY = 0.7;
const REST_MS = 500;
const SOUND_MS = 300;
/** As in the run: a child who is still rubbing must not press the end panel away. */
const END_MS = 1000;

const SPONGE = '<svg class="sponge" viewBox="0 0 100 76" aria-hidden="true"><path d="M14 12Q50 2 86 12q12 4 11 24t-9 30q-38 10-76 0Q3 58 3 36T14 12z" fill="#f2c14a"/><path d="M5 48q45 14 90 0-2 13-7 18-38 10-76 0-5-5-7-18z" fill="#cf9327"/><g fill="#c98d24"><ellipse cx="26" cy="25" rx="7" ry="5"/><ellipse cx="50" cy="17" rx="4" ry="3"/><ellipse cx="68" cy="28" rx="8" ry="6"/><ellipse cx="44" cy="37" rx="5" ry="4"/><ellipse cx="85" cy="40" rx="4" ry="4"/><ellipse cx="18" cy="42" rx="4" ry="3"/></g></svg>';
const SHOWER = '<svg class="head" viewBox="0 0 100 76" aria-hidden="true"><path d="M52 30Q56 6 94 5" fill="none" stroke="#4c6b7c" stroke-width="11" stroke-linecap="round"/><path d="M10 58q4-32 40-32t40 32z" fill="#7f9fb0"/><path d="M20 50q6-17 26-18" fill="none" stroke="#dcebf2" stroke-width="5" stroke-linecap="round"/><rect x="5" y="56" width="90" height="12" rx="6" fill="#4c6b7c"/></svg>';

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

/** Thick wet mud over most of the animal, thickest low down and thin round the face. Lit from the upper left, like the paintings. */
function mudCoat(g: CanvasRenderingContext2D, alpha: Uint8ClampedArray, face: Point): Uint8Array {
  const { width: w, height: h } = g.canvas;
  const lie = new Float32Array(w * h);
  const on: number[] = [];
  for (let i = 0; i < lie.length; i++) {
    if (!alpha[i * 4 + 3]) { lie[i] = -9; continue; } // air
    const x = (i % w) / SIZE;
    const y = Math.floor(i / w) / SIZE;
    const bare = Math.max(0, 1 - Math.hypot(x - face.x / SIZE - 0.08, y - face.y / SIZE + 0.03) / 0.2);
    lie[i] = 0.62 * hills(x * 8, y * 8) + 0.26 * hills(x * 19 + 7, y * 19) + 0.12 * hills(x * 45, y * 45 + 3) + (0.2 * y * SIZE) / h - 0.5 * bare;
    if (alpha[i * 4 + 3]! > 128 && i % 3 === 0) on.push(lie[i]!);
  }
  const shore = on.sort((a, b) => a - b)[Math.floor((1 - MUDDY) * on.length)] ?? 0;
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
    paint.data[i * 4] = mix(mix(52, 124, deep) * (1 + light), 246, wet);
    paint.data[i * 4 + 1] = mix(mix(30, 80, deep) * (1 + light), 220, wet);
    paint.data[i * 4 + 2] = mix(mix(15, 46, deep) * (1 + light), 184, wet);
    paint.data[i * 4 + 3] = 255 * smooth(over);
  }
  g.putImageData(paint, 0, 0);
  return muddy;
}

export function renderBath(view: HTMLElement, ctx: BathContext): void {
  const { lang: l, dino: d } = ctx;
  view.innerHTML = `
    <section class="bath">
      <h2 class="visually-hidden">${t(l, 'bath')} <span lang="la">${d.name}</span></h2>
      <div class="run-top"><a class="chip" href="${ctx.back}">${icon('next')} ${t(l, 'back')}</a></div>
      <div class="stage bath-stage">
        <i class="pool"></i>
        <div class="washed"><div class="art"><span class="art-missing">${icon('scene')}</span><img alt=""><canvas aria-hidden="true"></canvas></div></div>
        <i class="pool near"></i>
        <div class="bits" aria-hidden="true"></div>
        <div class="bath-tool idle" aria-hidden="true">${SPONGE}${SHOWER}<i class="water"></i><span class="point">${icon('hand')}</span></div>
        <p class="run-hint" role="status">${t(l, 'rub')}!</p>
        <button type="button" class="big bath-do">${t(l, 'rub')}</button>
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
  const [root, stage, washed, art, bits, tool, hint, button, end] = ['.bath', '.bath-stage', '.washed', '.bath .art', '.bits', '.bath-tool', '.bath .run-hint', '.bath-do', '.run-end'].map((s) => $(s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  const img = $<HTMLImageElement>('.bath .art img');
  const canvas = $<HTMLCanvasElement>('.bath .art canvas');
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
  let ended = 0;
  /** When the last spot got clean, and how many times the child has been stuck in this phase. */
  let progress = performance.now();
  let stuck = 0;
  let eased = 0;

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
      if (bath!.phase === 'foam') rinse(c.x * cell, c.y * cell, cell * 0.85);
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
    // Room for the end panel over the animal's head: it is lower on a low screen, as in style.css.
    const room = 0.92 * h - (matchMedia('(max-height: 540px)').matches ? 116 : w < 340 ? 176 : 152);
    const width = Math.min(0.92 * w, 820, room / ratio);
    const lift = 0.4 * (room - width * ratio); // a tall screen: the pool comes up towards the middle
    stage.style.setProperty('--lift', `${lift}px`);
    washed.style.width = `${width}px`;
    washed.style.height = `${width * ratio}px`;
    tool.style.setProperty('--r', `${reach()}px`);
    if (tool.classList.contains('idle')) setTool(w / 2 + width * 0.12, 0.92 * h - lift - width * ratio * 0.5);
  };

  const finish = (): void => {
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
    after(still ? 100 : 1050, () => ctx.roar(d.id, art));
    after(still ? 800 : 1500, () => {
      ended = performance.now();
      end.classList.add('on');
      end.querySelector('p')!.innerHTML = `${nameHtml(d.name)} ${t(l, 'isClean')}`;
      end.querySelector('div')!.hidden = false;
      button.hidden = true;
      end.querySelector<HTMLElement>('.again')!.focus({ preventScroll: true });
    });
  };

  const goOn = (): void => {
    nextPhase(bath!);
    [progress, stuck] = [performance.now(), 0];
    busy = false;
    if (bath!.phase === 'clean') { foam!.canvas.width = 0; canvas.hidden = true; busy = true; return finish(); }
    mud!.clearRect(0, 0, canvas.width, canvas.height);
    show();
    foam!.globalCompositeOperation = 'destination-out';
    foam!.fillStyle = '#000';
    tool.classList.add('shower');
    if (!fingers.size) { tool.classList.add('idle'); fit(); }
    hint.textContent = `${t(l, 'rinse')}!`;
    hint.classList.remove('gone');
    button.textContent = t(l, 'rinse');
    ctx.say('rinse');
  };

  /** Draws what was rubbed, and goes on to the next phase when enough is done. */
  const rubbed = (cells: readonly number[]): void => {
    cover(cells);
    if (cells.length) progress = performance.now();
    if (shareDone(bath!) >= enough(stuck)) {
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
  const look = (): void => after(1300, () => {
    if (!bath || bath.phase === 'clean') return;
    const wait = performance.now() - progress;
    if (!busy && wait > STUCK_MS) {
      if (shareDone(bath) && performance.now() - eased > STUCK_MS) { eased = performance.now(); stuck++; rubbed([]); }
      if (!busy) point();
    }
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
    const rinsing = bath.phase === 'foam';
    const r = reach() * px;
    const on = (p: Point): Point => ({ x: ((p.x - washed.offsetLeft) * px) / cell, y: ((p.y - washed.offsetTop) * px) / cell });
    const [a, b] = [on(from), on(at)];
    const { touched, done } = rub(bath, a, b, r / cell);
    if (!touched) return;
    hint.classList.add('gone');
    const steps = Math.ceil((Math.hypot(b.x - a.x, b.y - a.y) * cell) / (r * 0.45)) || 1;
    for (let i = 1; i <= steps; i++) {
      const [x, y] = [mix(a.x, b.x, i / steps) * cell, mix(a.y, b.y, i / steps) * cell];
      if (rinsing) rinse(x + some(-0.5, 0.5) * r, y + some(-0.4, 0.8) * r, r * some(0.3, 0.5));
      else puff(x + some(-0.75, 0.75) * r, y + some(-0.75, 0.75) * r, r * some(0.2, 0.45));
    }
    const now = performance.now();
    if (now - sounded > SOUND_MS) { sounded = now; ctx.chime(rinsing ? 'rain' : 'scrub'); }
    if (now - bubbled > 90) {
      bubbled = now;
      const s = reach();
      if (rinsing) bit('suds', at.x + some(-1, 1) * s, at.y + s * 0.6, s * some(0.25, 0.6), some(-8, 8), Math.max(20, washed.offsetTop + washed.clientHeight - at.y));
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
    if (e.button || !bath || bath.phase === 'clean' || (e.target as Element).closest('button, a')) return;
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
    rubbed(finishCells(bath, 0.25));
  });
  end.addEventListener('click', (e) => { if (performance.now() - ended < END_MS) { e.preventDefault(); e.stopPropagation(); } }, true);
  end.querySelector('.again')!.addEventListener('click', () => renderBath(view, ctx));

  const begin = (): void => {
    if (!stage.isConnected || !img.complete) return;
    fit();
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
    const muddy = mudCoat(mud, alpha, { x: mouth.x * w, y: mouth.y * h });
    mud.globalCompositeOperation = 'destination-out';
    const cell = w / COLS;
    const cells = Array<number>(COLS * Math.ceil(h / cell)).fill(0);
    muddy.forEach((m, i) => { if (m && alpha[i * 4 + 3]! > 128) cells[COLS * Math.floor(Math.floor(i / w) / cell) + Math.floor((i % w) / cell)]! += 1 / (cell * cell); });
    bath = newBath(cells, COLS);
    if (!bath.counts.includes(true)) return finish(); // nothing to rub: never leave the child with a sponge that does nothing
    show();
    progress = performance.now();
    look();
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
