/**
 * Makes a still picture of an animal move. The paintings have one pose each, so they are bent by a shader instead of
 * redrawn: the legs walk (makeWalker), or the head, one foot and the eye react to a sponge (makeBather).
 */
const VERT = 'attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x + 1., 1. - p.y) / 2.; gl_Position = vec4(p, 0., 1.); }';
/** The room around the picture, as a share of its size, for feet, wings and heads that swing outside it. */
const M = 0.12;
const HEAD = `precision mediump float; varying vec2 v; uniform sampler2D t, m, n;
vec4 skin(sampler2D s, vec2 u) { vec2 on = step(vec2(0.), u) * step(u, vec2(1.)); return texture2D(s, u) * on.x * on.y; }
`;
const AT = `vec2 u = (v - .5) * ${(1 + 2 * M).toFixed(2)} + .5;`;

// Every leg moves as one piece: `n` says which way each point swings, one leg against the next, and 0 halfway between two.
const WALK = `${HEAD}uniform float a, much, flies, reach;
void main() {
  ${AT}
  float leg = smoothstep(.56, .95, u.y) * (1. - flies);
  float way = texture2D(n, u).r * 2. - 1.;
  u.y += much * (1. - leg) * .012 * sin(a * 2. + u.x * 4.) * (1. - flies);
  u.x += much * leg * reach * way * sin(a);
  u.y += much * leg * .07 * max(0., way * cos(a));
  u.y += much * flies * .2 * sin(a) * pow(abs(u.x - .5) * 2., 1.5);
  gl_FragColor = skin(t, u);
}`;

// `m` is what lies on the animal: mud, foam, drops. It bends with the body under it.
const BATHE = `${HEAD}uniform vec2 eye, head; uniform float ratio, er, hr, squint, nod, thrust, breath, foot, side, lift;
void main() {
  ${AT}
  float h = 1. - smoothstep(.45 * hr, 1.6 * hr, distance((u - head) * vec2(1., ratio), vec2(0.)));
  u += h * vec2(-thrust, -nod);
  u.y += (1. - u.y) * breath;
  float leg = clamp(side * (texture2D(n, u).r * 2. - 1.), 0., 1.) * (1. - smoothstep(.16, .24, abs(u.x - foot)));
  u.y += lift * .1 * smoothstep(.55, .9, u.y) * leg;
  vec4 c = skin(t, u);
  vec2 e = (u - eye) * vec2(1., ratio) / er;
  float lid = mix(-1.3, .75, squint) - .45 * e.x * e.x * squint;
  if (squint > .05 && length(e) < 1.15) {
    vec4 fur = skin(t, eye + vec2(e.x * .7, -1.35 - .25 * (e.y + 1.)) * er / vec2(1., ratio));
    // Right under the top of the head there is only air above the eye: then from in front of it.
    vec4 front = skin(t, eye + vec2(-1.45 + .15 * e.x, .1 * e.y) * er / vec2(1., ratio));
    fur = mix(front, fur, step(.9, fur.a));
    float edge = 1. - smoothstep(.95, 1.15, length(e));
    c = mix(c, fur, edge * (1. - smoothstep(lid - .1, lid, e.y)) * step(.9, fur.a));
    c = mix(c, vec4(.1, .06, .05, 1.), edge * (1. - smoothstep(.1, .2, abs(e.y - lid))) * c.a);
  }
  vec4 on = skin(m, u) * c.a;
  gl_FragColor = on + c * (1. - on.a);
}`;

interface Skin { canvas: HTMLCanvasElement; set(name: string, ...v: number[]): void; /** What lies on the animal. */ coat(c: HTMLCanvasElement): void; /** Which way each leg goes, and how far. */ legs(): { way(x: number, y: number): number; reach: number }; draw(): void; free(): void }

/** Null where there is no WebGL: the picture then stays as it is. */
function makeSkin(img: HTMLImageElement, frag: string, shown = 900): Skin | null {
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('webgl', { alpha: true, antialias: false });
  if (!g || !img.naturalWidth) return null;
  // No more pixels than are seen: a small friend costs a slow phone little.
  const width = Math.round(Math.min(900, img.naturalWidth, Math.max(80, 1.5 * shown * devicePixelRatio)));
  canvas.width = Math.round(width * (1 + 2 * M));
  canvas.height = Math.round(((width * img.naturalHeight) / img.naturalWidth) * (1 + 2 * M));
  canvas.className = 'walker';
  Object.assign(canvas.style, { inset: `${-100 * M}%`, width: `${100 * (1 + 2 * M)}%`, height: `${100 * (1 + 2 * M)}%` });
  const prog = g.createProgram()!;
  for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, frag]] as const) {
    const s = g.createShader(type)!;
    g.shaderSource(s, src);
    g.compileShader(s);
    g.attachShader(prog, s);
  }
  g.linkProgram(prog);
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) return null;
  g.useProgram(prog);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
  g.enableVertexAttribArray(g.getAttribLocation(prog, 'p'));
  g.vertexAttribPointer(g.getAttribLocation(prog, 'p'), 2, g.FLOAT, false, 0, 0);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const names = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string): WebGLUniformLocation | null => names.get(name) ?? (names.set(name, g.getUniformLocation(prog, name)), names.get(name)!);
  const blank = new Uint8Array(4);
  ['m', 'n', 't'].forEach((name, unit) => {
    g.activeTexture(g.TEXTURE0 + unit);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]] as const) g.texParameteri(g.TEXTURE_2D, k, v);
    g.uniform1i(at(name), unit);
    if (name === 't') {
      const small = Object.assign(document.createElement('canvas'), { width, height: Math.round((width * img.naturalHeight) / img.naturalWidth) });
      const pen = small.getContext('2d')!;
      pen.imageSmoothingQuality = 'high';
      pen.drawImage(img, 0, 0, small.width, small.height);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, small);
    }
    else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, blank);
  });
  g.viewport(0, 0, canvas.width, canvas.height);
  return {
    canvas,
    set(name, ...v) { if (v.length === 2) g.uniform2f(at(name), v[0]!, v[1]!); else g.uniform1f(at(name), v[0]!); },
    coat(c) {
      g.activeTexture(g.TEXTURE0);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c);
    },
    legs() {
      const [w, h] = [72, Math.max(8, Math.round((72 * img.naturalHeight) / img.naturalWidth))];
      const p = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d')!;
      p.drawImage(img, 0, 0, w, h);
      const { data } = p.getImageData(0, 0, w, h);
      const { way, reach } = legMap((x, y) => data[(y * w + x) * 4 + 3]! > 110, w, h);
      g.activeTexture(g.TEXTURE1);
      g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
      g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, w, h, 0, g.LUMINANCE, g.UNSIGNED_BYTE, Uint8Array.from(way, (s) => 127.5 + 127.5 * s));
      return { way: (x, y) => way[Math.min(h - 1, Math.max(0, Math.floor(y * h))) * w + Math.min(w - 1, Math.max(0, Math.floor(x * w)))]!, reach };
    },
    draw: () => g.drawArrays(g.TRIANGLE_STRIP, 0, 4),
    // Browsers allow about 16 of these at a time, and round after round would use them up.
    free: () => g.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}

/** From here up, a column of picture is a leg or the body, not a foot. */
const FOOT = 0.82;
/**
 * Which leg each point belongs to, from the outline alone: every foot is followed upwards row by row. `way` is 1 and -1 for
 * one leg and the next, `reach` how far a foot can swing without going into its neighbour's space (shares of the width).
 */
export function legMap(solid: (x: number, y: number) => boolean, w: number, h: number): { way: Int8Array; reach: number } {
  const own = new Int16Array(w * h).fill(-1);
  const same: number[] = [];
  const root = (i: number): number => (same[i] === i ? i : root(same[i]!));
  const at: { sum: number; n: number }[] = [];
  const nearest = (y: number, x: number): number => {
    for (let d = 0; d < w; d++) for (const s of [x - d, x + d]) if (s >= 0 && s < w && own[y * w + s]! >= 0) return own[y * w + s]!;
    return -1;
  };
  for (let y = h - 1; y >= 0; y--) for (let x = 0; x < w; x++) {
    if (!solid(x, y)) continue;
    let end = x;
    while (end < w && solid(end, y)) end++;
    const below = new Set<number>();
    if (y < h - 1) for (let i = Math.max(0, x - 1); i <= Math.min(w - 1, end); i++) if (own[(y + 1) * w + i]! >= 0) below.add(own[(y + 1) * w + i]!);
    const low = y >= FOOT * h;
    // Toes that meet are one foot.
    if (low) for (const b of below) same[root(b)] = root([...below][0]!);
    if (low && !below.size) { same.push(same.length); at.push({ sum: 0, n: 0 }); below.add(same.length - 1); }
    for (let i = x; i < end; i++) {
      const id = low ? [...below][0]! : y < h - 1 ? nearest(y + 1, i) : -1;
      own[y * w + i] = id;
      if (low && id >= 0) { at[id]!.sum += i; at[id]!.n++; }
    }
    x = end;
  }
  const feet = new Map<number, { sum: number; n: number }>();
  at.forEach((a, i) => { const f = feet.get(root(i)) ?? { sum: 0, n: 0 }; feet.set(root(i), { sum: f.sum + a.sum, n: f.n + a.n }); });
  const order = [...feet].map(([id, f]) => ({ id, x: f.sum / f.n })).sort((a, b) => a.x - b.x);
  const gaps = order.slice(1).map((f, i) => (f.x - order[i]!.x) / w);
  const signs = new Map(order.map((f, i) => [f.id, i % 2 ? -1 : 1]));
  const way = new Int8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const id = nearest(y, x);
    way[y * w + x] = id < 0 ? 0 : signs.get(root(id))!;
  }
  return { way, reach: Math.max(0.025, Math.min(0.07, 0.42 * Math.min(1, ...gaps))) };
}

export interface Walker { canvas: HTMLCanvasElement; draw(phase: number, much: number): void; free(): void }

/** `shown`: how wide the picture is on the screen, in px. */
export function makeWalker(img: HTMLImageElement, flies: boolean, shown?: number): Walker | null {
  const skin = makeSkin(img, WALK, shown);
  if (!skin) return null;
  const { reach } = skin.legs();
  skin.set('flies', flies ? 1 : 0);
  skin.set('reach', reach);
  return {
    canvas: skin.canvas,
    draw(phase, much) {
      skin.set('a', phase);
      skin.set('much', much);
      skin.draw();
    },
    free: skin.free,
  };
}

/** How the animal in the bath holds itself: 0 is at rest. `foot` is where the lifted foot is, as a share of the width. */
export interface Hold { squint: number; nod: number; thrust: number; breath: number; lift: number; foot: number }
export interface Bather { canvas: HTMLCanvasElement; coat(c: HTMLCanvasElement): void; draw(hold: Hold): void; free(): void }

export function makeBather(img: HTMLImageElement, look: { ratio: number; mouth: { x: number; y: number }; eye: { x: number; y: number } }, cute: boolean): Bather | null {
  const skin = makeSkin(img, BATHE);
  if (!skin) return null;
  const { ratio, mouth, eye } = look;
  const face = Math.hypot(eye.x - mouth.x, (eye.y - mouth.y) * ratio);
  const { way } = skin.legs();
  skin.set('ratio', ratio);
  skin.set('er', cute ? Math.min(0.05, Math.max(0.024, 0.27 * face)) : Math.min(0.02, Math.max(0.01, 0.15 * face)));
  // The painted eyes of the cute ones look forward: the iris is left of the middle.
  skin.set('eye', eye.x + (cute ? 0.05 * face : 0), eye.y);
  skin.set('head', (eye.x + mouth.x) / 2, (eye.y + mouth.y) / 2);
  skin.set('hr', Math.max(0.1, 0.9 * face));
  return {
    canvas: skin.canvas,
    coat: skin.coat,
    draw(hold) {
      skin.set('side', way(hold.foot, 0.93));
      for (const k of ['squint', 'nod', 'thrust', 'breath', 'lift', 'foot'] as const) skin.set(k, hold[k]);
      skin.draw();
    },
    free: skin.free,
  };
}
