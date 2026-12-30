import type { Period } from './dinos.ts';
import { LANDS, add, along, ashBits, erupt, lavaBits, leap, move, puff, ripples, rockfall, splashAt, swell, type Bit, type Spot, type Swell } from './landscape.ts';
import type { StageFrame } from './sceneView.ts';

/** The backdrop's own life: drawn only, never saved. */
export interface Landscape {
  /** Between the painting and the animals. */
  back: HTMLCanvasElement;
  /** In front of the animals. */
  front: HTMLCanvasElement;
  tap(bg: Period, spot: Spot, at: { x: number; y: number }): void;
  clear(): void;
  /** One picture. `inviting`: a fish leaps and the crater smokes, for a child who has not touched the landscape yet. True while anything moves. */
  step(bg: Period, f: StageFrame, dt: number, inviting: boolean): boolean;
}

const ERUPT_MS = 5000;
const ROCKS_MS = 1800;
const RAIN_MS = 5000;
const BOW_MS = 5000;
const STILL_MS = 1300;
const FIRST_FISH_MS = 2500;
const NEXT_FISH_MS = 12_000;
const MAX_CLOUDS = 6;
const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const ease = (v: number): number => { const c = clamp(v, 0, 1); return c * c * (3 - 2 * c); };
/** The same "random" number every time for the same i. */
const hash = (i: number): number => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };

const paper = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  return [c, c.getContext('2d')!];
};
const puffs = new Map<string, HTMLCanvasElement>();
/** A round dab of paint, lit from the upper left like the clouds in the paintings. With one colour it is flat. */
const dab = (light: string, dark = light): HTMLCanvasElement => {
  const known = puffs.get(light + dark);
  if (known) return known;
  const [c, g] = paper(96, 96);
  for (const [colour, x, y, r] of [[dark, 48, 48, 46], [light, 40, 38, 34]] as const) {
    const paint = g.createRadialGradient(x, y, 0, x, y, r);
    paint.addColorStop(0, colour);
    paint.addColorStop(0.62, colour);
    paint.addColorStop(1, `${colour}00`);
    g.fillStyle = paint;
    g.fillRect(0, 0, 96, 96);
  }
  puffs.set(light + dark, c);
  return c;
};
/** Left, up and size of each dab in a cloud. */
const CLOUD = [[-0.075, 0.004, 0.034], [0.078, 0.006, 0.032], [-0.04, -0.014, 0.046], [0.042, -0.012, 0.044], [0, -0.03, 0.052], [-0.018, 0.012, 0.04], [0.024, 0.014, 0.038]] as const;
const BOW = ['#d9705f', '#e7a25c', '#efd97a', '#8fc08a', '#7fb2d6', '#8d86c4'];

export function landscape(calm: () => boolean): Landscape {
  const [back, front] = ['weather', 'weather near'].map((name) => {
    const c = document.createElement('canvas');
    c.className = name;
    c.setAttribute('aria-hidden', 'true');
    return c;
  }) as [HTMLCanvasElement, HTMLCanvasElement];
  // Without a canvas the taps still say what happens, make their sound and turn the animals.
  const g = back.getContext?.('2d');
  const over = front.getContext?.('2d');
  const fish = document.createElement('img');
  fish.src = 'img/food/fish.webp';

  let bits: Bit[] = [];
  const fire: Swell = { left: 0, level: 0 };
  const rocks: Swell = { left: 0, level: 0 };
  const rain: Swell = { left: 0, level: 0 };
  const bow: Swell = { left: 0, level: 0 };
  /** The sky darkens slower than the crater lights up. */
  const dim: Swell = { left: 0, level: 0 };
  /** How far the lava has run, 0 to 1. */
  let flow = 0;
  let clock = 0;
  /** Less motion: one still picture that comes and goes, and what was tapped to get it. */
  const still: Swell = { left: 0, level: 0 };
  let shows: Spot | undefined;
  let dirty = false;
  /** The near canvas has something on it. Untouched otherwise: every canvas drawn on costs a slow phone a frame. */
  let wet = false;
  /** Ms since the last picture. */
  let waited = 0;
  let touched = false;
  let nextFish = FIRST_FISH_MS;
  let bowArt: [string, HTMLCanvasElement] | undefined;

  const clear = (): void => {
    bits = [];
    for (const s of [fire, rocks, rain, bow, dim, still]) Object.assign(s, { left: 0, level: 0 });
    flow = 0;
  };

  const advance = (bg: Period, dt: number): void => {
    const { top, lava } = LANDS[bg];
    clock += dt;
    const flying = bits.filter((b) => b.kind === 'fish');
    bits = move(bits, dt);
    for (const b of flying) if (!bits.includes(b)) add(bits, ripples(b, Math.random)); // back in the water
    if (fire.left > 0) add(bits, erupt(top, dt, Math.random));
    if (rocks.left > 0) add(bits, rockfall(top, dt, Math.random));
    const raining = rain.left > 0;
    swell(fire, dt, 500, 1600);
    swell(rocks, dt, 300, 600);
    swell(rain, dt, 500, 700);
    if (raining && !rain.left) bow.left = BOW_MS;
    swell(bow, dt, 1200, 1000);
    flow = fire.level ? Math.min(1, flow + (lava ? dt / 1500 : 0)) : 0;
  };

  const tap: Landscape['tap'] = (bg, spot, at) => {
    touched = true;
    const { top, lava } = LANDS[bg];
    const frozen = calm();
    if (frozen) {
      // Tapped again while it shows: the picture stays. Drawn anew it would blink with every tap.
      if (!still.level || shows !== spot) clear();
      else if (spot === 'peak') { still.left = STILL_MS; return; }
      shows = spot;
    }
    if (spot === 'peak') {
      if (lava) { fire.left = ERUPT_MS; add(bits, lavaBits(top, 10, Math.random)); }
      else { rocks.left = ROCKS_MS; add(bits, rockfall(top, 500, Math.random)); }
    } else if (spot === 'water') {
      const to = splashAt(bg, at);
      add(bits, [leap(to), ...ripples(to, Math.random)]);
    } else if (spot === 'sky') {
      rain.left = RAIN_MS;
      bow.left = 0;
      const clouds = bits.filter((b) => b.kind === 'cloud');
      const near = clouds.find((b) => Math.hypot(b.x - at.x, (b.y - at.y) / 1.5) < 0.1);
      if (near) near.life = Math.max(near.life, near.age + RAIN_MS + 700);
      else if (clouds.length < MAX_CLOUDS) add(bits, [{ kind: 'cloud', x: at.x, y: Math.min(at.y, 0.3), vx: 0.000003, vy: 0, g: 0, r: 1, age: 0, life: RAIN_MS + 700 }]);
    } else add(bits, puff(at, Math.random));
    if (!frozen) return;
    // The same things, run ahead to where they show best and stopped there. Nothing in the air.
    for (let i = 0; i < (spot === 'peak' ? 32 : 7); i++) advance(bg, 50);
    bits = bits.filter((b) => !['lava', 'drop', 'fish'].includes(b.kind));
    if (spot === 'sky') Object.assign(bow, { level: 1 });
    rain.level = 0;
    still.left = STILL_MS;
  };

  /** The canvases follow the stage, sharp on a phone but never more than twice its size. */
  const fit = (f: StageFrame, near: boolean): void => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round((f.worldWidth + 2 * f.left) * dpr), Math.round((f.worldHeight + 2 * f.top) * dpr)];
    for (const [c, p] of [[back, g], [front, over]] as const) {
      if (c === front && !near) continue;
      if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
      p!.setTransform(1, 0, 0, 1, 0, 0);
      p!.clearRect(0, 0, w, h);
      p!.setTransform(dpr, 0, 0, dpr, f.left * dpr, f.top * dpr);
    }
  };

  const drawBow = (f: StageFrame, alpha: number): void => {
    const [w, h] = [f.worldWidth + 2 * f.left, f.worldHeight + 2 * f.top];
    const size = `${w}x${h}`;
    if (bowArt?.[0] !== size) {
      const [c, p] = paper(Math.ceil(w), Math.ceil(h));
      const foot = f.top + 0.42 * f.worldHeight; // the far shore
      const r = 0.42 * w;
      const y = 0.06 * h + r;
      const band = Math.max(4, Math.min(r * 0.032, 0.017 * h));
      p.lineWidth = band * 1.35;
      p.filter = `blur(${band * 0.3}px)`; // where it is missing the bands just stay crisp
      BOW.forEach((colour, i) => {
        p.strokeStyle = colour;
        p.beginPath();
        p.arc(w / 2, y, r - i * band, Math.PI, TAU);
        p.stroke();
      });
      p.filter = 'none';
      p.globalCompositeOperation = 'destination-in';
      const fade = p.createLinearGradient(0, foot - 0.14 * f.worldHeight, 0, foot);
      fade.addColorStop(0, '#000');
      fade.addColorStop(1, '#0000');
      p.fillStyle = fade;
      p.fillRect(0, 0, w, h);
      bowArt = [size, c];
    }
    g!.globalAlpha = 0.6 * alpha;
    g!.drawImage(bowArt[1], -f.left, -f.top, Math.ceil(w), Math.ceil(h));
  };

  const drawFire = (bg: Period, f: StageFrame, alpha: number): void => {
    const { top, lava } = LANDS[bg];
    const [W, H] = [f.worldWidth, f.worldHeight];
    const glow = g!.createRadialGradient(top.x * W, top.y * H, 0, top.x * W, top.y * H, 0.1 * W);
    glow.addColorStop(0, '#ffdf8ee6');
    glow.addColorStop(0.2, '#f79a4a80');
    glow.addColorStop(1, '#e8643200');
    g!.globalAlpha = alpha * (0.9 + 0.1 * Math.sin(clock / 260));
    g!.fillStyle = glow;
    g!.fillRect((top.x - 0.1) * W, top.y * H - 0.1 * W, 0.2 * W, 0.2 * W);
    // Thin at the crater, broader and cooler further down, and never quite even: paint, not a tube.
    g!.lineCap = 'round';
    const parts = 16;
    for (const [colour, wide, cools] of [['#a8452f', 0.0125, 0], ['#dd5f2f', 0.009, 0.15], ['#f59a3f', 0.0055, 0.6], ['#ffdf8f', 0.0026, 1.1]] as const) {
      g!.strokeStyle = colour;
      (lava ?? []).forEach((way, n) => {
        for (let i = 0; i < parts * ease(flow); i++) {
          const [a, b] = [along(way, i / parts), along(way, (i + 1) / parts)];
          g!.globalAlpha = alpha * clamp(1.1 - (cools * i) / parts, 0, 1);
          g!.lineWidth = Math.max(1, wide * W * (0.55 + (0.6 * i) / parts + 0.3 * hash(i + 20 * n) + 0.08 * Math.sin(clock / 240 - i)));
          g!.beginPath();
          g!.moveTo(a.x * W, a.y * H);
          g!.lineTo(b.x * W, b.y * H);
          g!.stroke();
        }
      });
    }
  };

  const drawBit = (b: Bit, bg: Period, f: StageFrame, alpha: number): void => {
    if (b.age < 0) return;
    const [W, H] = [f.worldWidth, f.worldHeight];
    const p = b.kind === 'puff' ? over! : g!;
    const at = b.age / b.life;
    const [x, y, r] = [b.x * W, b.y * H, b.r * W];
    const dabAt = (art: HTMLCanvasElement, cx: number, cy: number, size: number): void => p.drawImage(art, cx - size, cy - size, 2 * size, 2 * size);
    p.globalAlpha = alpha;
    if (b.kind === 'ash') {
      const size = r * (1 + 1.9 * at);
      p.globalAlpha = alpha * 0.85 * Math.min(1, at * 6) * (1 - ease((at - 0.45) / 0.55));
      dabAt(dab('#b8a7a4', '#75677a'), x, Math.max(y, -f.top + size * 0.35), size); // spreads out under the top edge of a low, wide screen
    } else if (b.kind === 'dust' || b.kind === 'puff') {
      p.globalAlpha = alpha * 0.75 * Math.min(1, at * 8) * (1 - at);
      dabAt(dab('#f3dcb8', LANDS[bg].dust), x, y, r * (0.7 + 1.5 * at));
    } else if (b.kind === 'cloud') {
      const grown = 0.55 + 0.45 * ease(b.age / 500);
      p.globalAlpha = alpha * Math.min(1, b.age / 250) * Math.min(1, (b.life - b.age) / 900);
      const low = Math.max(y, -f.top + 0.07 * W);
      // The shadow side of the whole cloud first, then its light, or it looks like a bunch of balls.
      for (const [colour, up, big] of [['#8c9bae', 0, 1.12], ['#b9c4d0', -0.006, 1], ['#e9edf0', -0.015, 0.8]] as const) {
        for (const [dx, dy, s] of CLOUD) dabAt(dab(colour), x + dx * W * grown, low + (dy + up) * W * grown, s * big * W * grown);
      }
    } else if (b.kind === 'lava') {
      // A drop with a tail that points back the way it came.
      const way = Math.atan2(b.vy * H, b.vx * W);
      const tail = 1.6 + 3200 * Math.hypot(b.vx * 1.5, b.vy);
      p.globalAlpha = alpha * Math.min(1, (1 - at) * 4);
      for (const [colour, s] of [['#c4482a', 1.15], ['#f08a3c', 0.8], ['#ffdc8c', 0.42]] as const) {
        const round = Math.max(1, r * s * (1 - 0.35 * at));
        p.fillStyle = colour;
        p.beginPath();
        p.arc(x, y, round, way - Math.PI / 2, way + Math.PI / 2);
        p.lineTo(x - Math.cos(way) * round * tail, y - Math.sin(way) * round * tail);
        p.fill();
      }
    } else if (b.kind === 'rock') {
      p.save();
      p.globalAlpha = alpha * Math.min(1, (1 - at) * 5);
      p.translate(x, y - r * 0.6);
      p.rotate(b.vx * b.age * 90);
      for (const [colour, s, off] of [['#7d4636', 1, 0], ['#cf8e68', 0.68, -0.18]] as const) {
        p.fillStyle = colour;
        p.beginPath();
        for (let i = 0; i < 7; i++) {
          const long = r * s * (0.8 + 0.35 * hash(i + Math.round(b.life)));
          p.lineTo(off * r + long * Math.cos((i / 7) * TAU), off * r + long * Math.sin((i / 7) * TAU));
        }
        p.fill();
      }
      p.restore();
    } else if (b.kind === 'ring') {
      p.globalAlpha = alpha * 0.9 * (1 - at);
      p.strokeStyle = '#f4fbff';
      p.lineWidth = Math.max(1.5, 0.004 * W * (1 - at));
      p.beginPath();
      p.ellipse(x, y, r * (0.15 + ease(at)), r * 0.3 * (0.15 + ease(at)), 0, 0, TAU);
      p.stroke();
    } else if (b.kind === 'drop') {
      p.fillStyle = '#eaf6fc';
      p.beginPath();
      p.arc(x, y, Math.max(1.2, r), 0, TAU);
      p.fill();
    } else if (fish.naturalWidth) {
      const size = Math.max(22, r * 1.15);
      p.save();
      p.translate(x, y);
      if (b.vx > 0) p.scale(-1, 1); // the picture faces left
      p.rotate(-Math.atan2(b.vy * H, Math.abs(b.vx) * W) * 0.85);
      p.drawImage(fish, -size, (-size * fish.naturalHeight) / fish.naturalWidth, 2 * size, (2 * size * fish.naturalHeight) / fish.naturalWidth);
      p.restore();
    }
  };

  const drawRain = (f: StageFrame, alpha: number): void => {
    const [W, H] = [f.worldWidth, f.worldHeight];
    const [w, h] = [W + 2 * f.left, H + 2 * f.top];
    const n = Math.round(clamp(w / 3.2, 110, 300));
    over!.lineCap = 'round';
    for (const [colour, wide, from] of [['#6f93b0', 1.8, 0], ['#edf7fd', 2, 1]] as const) {
      over!.globalAlpha = alpha * 0.75;
      over!.strokeStyle = colour;
      over!.lineWidth = wide;
      over!.beginPath();
      for (let i = from; i < n; i += 2) {
        const fall = (hash(i) + (clock / 1000) * (0.95 + 0.5 * hash(i + 500))) % 1;
        const long = (0.035 + 0.03 * hash(i + 900)) * H;
        const x = (hash(i + 300) * 1.1 - 0.02) * w - f.left - fall * 0.06 * w;
        const y = fall * (h + long) - long - f.top;
        over!.moveTo(x, y);
        over!.lineTo(x - long * 0.12, y + long);
      }
      over!.stroke();
    }
    // Where it lands.
    over!.lineWidth = 1.4;
    for (let i = 0; i < 26; i++) {
      const beat = clock / 420 + hash(i + 40);
      const [round, at] = [Math.floor(beat), beat % 1];
      over!.globalAlpha = alpha * 0.7 * (1 - at);
      over!.beginPath();
      over!.ellipse(hash(i * 31 + round) * w - f.left, (0.55 + 0.43 * hash(i * 17 + round + 7)) * H, 2 + 7 * at, 1 + 2.4 * at, 0, 0, TAU);
      over!.stroke();
    }
  };

  const draw = (bg: Period, f: StageFrame, alpha: number): void => {
    const [W, H] = [f.worldWidth, f.worldHeight];
    const shade = (colour: string, top: number, low: number): void => {
      const sky = g!.createLinearGradient(0, 0, 0, 0.55 * H);
      sky.addColorStop(0, colour);
      sky.addColorStop(1, `${colour}00`);
      g!.fillStyle = sky;
      g!.globalAlpha = top;
      g!.fillRect(-f.left, -f.top, W + 2 * f.left, H + 2 * f.top);
      g!.fillStyle = colour;
      g!.globalAlpha = low;
      g!.fillRect(-f.left, -f.top, W + 2 * f.left, H + 2 * f.top);
    };
    // Together never more than a quarter darker, and never at once.
    if (dim.level) shade('#3a2438', 0.14 * dim.level * alpha, 0.1 * dim.level * alpha);
    if (rain.level) shade('#4a6078', 0.12 * rain.level * alpha * (1 - dim.level), 0.08 * rain.level * alpha * (1 - dim.level));
    if (bow.level) drawBow(f, bow.level * alpha);
    const under = (b: Bit): boolean => b.kind === 'ash';
    for (const b of bits) if (under(b)) drawBit(b, bg, f, alpha);
    if (fire.level) drawFire(bg, f, fire.level * alpha);
    for (const b of bits) if (!under(b)) drawBit(b, bg, f, alpha);
    if (rain.level) drawRain(f, rain.level * alpha);
  };

  const step: Landscape['step'] = (bg, f, dt, inviting) => {
    const frozen = calm();
    if (frozen) {
      swell(still, dt, 400, 700);
      if (!still.left && !still.level) clear(); // gone, or motion switched off in the middle of it
    } else {
      if (still.left || still.level) clear();
      const { top, pool, lava } = LANDS[bg];
      if (inviting && !touched) {
        if (lava) add(bits, ashBits(top, Math.floor((4 * dt) / 1000 + Math.random()), Math.random, true));
        if ((nextFish -= dt) <= 0) {
          nextFish = NEXT_FISH_MS;
          const at = { x: pool.x + (Math.random() - 0.5) * 0.08, y: pool.y };
          add(bits, [leap(at), ...ripples(at, Math.random)]);
        }
      }
      advance(bg, dt);
    }
    dim.left = fire.left;
    swell(dim, frozen ? 1e9 : dt, 1300, 1600);
    const big = [fire, rocks, rain, bow, dim].some((s) => s.left > 0 || s.level > 0);
    const alive = bits.length > 0 || big;
    waited += dt;
    // A wisp of smoke drifts for as long as nobody taps: a few pictures a second will do.
    const slow = alive && !big && waited < 80 && bits.every((b) => b.kind === 'ash');
    if (g && over && (alive || dirty) && !slow) {
      waited = 0;
      const near = rain.level > 0 || bits.some((b) => b.kind === 'puff');
      fit(f, near || wet);
      wet = near;
      draw(bg, f, frozen ? ease(still.level) : 1);
      dirty = alive;
    }
    return alive;
  };

  return { back, front, tap, clear, step };
}
