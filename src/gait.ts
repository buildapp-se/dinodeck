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
/** How high a wing or a beak goes up and down, as a share of the height: less than M, or the tip is cut off. */
const FLAP = 0.11;
/** How high a foot is lifted, as a share of the height. */
const LIFT = 0.04;
const AT = `vec2 u = (v - .5) * ${(1 + 2 * M).toFixed(2)} + .5;`;

// `n` says how each point of the picture swings: 1 in one foot, -1 in the next, and softly from one to the other through the body (legMap),
// and how near us its leg is. What is seen at a place is the point that has swung there, so it is looked for from both sides: read
// where it lands, a leg would be drawn twice. `m` is mud, and it lies from `mud` of the height and down.
const WALK = `${HEAD}uniform float a, much, flies, reach, mud;
vec2 off(float leg, float w) { return much * leg * vec2(reach * w * sin(a), ${LIFT} * max(0., w * cos(a))); }
/** The point that is seen at u, and how surely it is that one. */
vec3 swung(vec2 u, float leg, float w) {
  vec2 q = u;
  for (int i = 0; i < 7; i++) q = u + off(leg, i == 0 ? w : texture2D(n, q).r * 2. - 1.);
  return vec3(q, 1. - smoothstep(.006, .015, distance(q, u + off(leg, texture2D(n, q).r * 2. - 1.))));
}
void main() {
  ${AT}
  float leg = smoothstep(.5, .85, u.y) * (1. - flies);
  u.y += much * (1. - leg) * .012 * sin(a * 2. + u.x * 4.) * (1. - flies);
  u.y += much * flies * ${FLAP} * sin(a) * pow(abs(u.x - .5) * 2., 1.5);
  vec3 p = vec3(u, 1.), q = p;
  if (leg > 0.) { // the head, the back and the wings are not searched for: that is most of the picture
    p = swung(u, leg, 1.);
    q = swung(u, leg, -1.);
    // From a far side the search can get lost in the air beside a thin shank: then from where we stand.
    if (skin(t, p.xy).a * p.z < .5) p = swung(u, leg, 0.);
  }
  vec4 one = skin(t, p.xy) * p.z, other = skin(t, q.xy) * q.z;
  // Where two legs cross, the nearer one is in front.
  bool second = min(one.a, other.a) > .5 ? texture2D(n, q.xy).a > texture2D(n, p.xy).a : other.a > one.a;
  vec4 c = second ? other : one;
  vec2 at = second ? q.xy : p.xy;
  // Mixed in, not laid on top: on top the picture's own pale rim shines through round the legs. And with a crooked edge.
  float rim = mud + .024 * sin(at.x * 23. + 2. * sin(at.y * 9.)) + .016 * sin(at.x * 57. + 3. * sin(at.y * 21.));
  vec4 on = skin(m, at);
  float round = .5 + dot(c.rgb, vec3(.33)) / max(c.a, .01); // the legs keep their light and shade under it
  gl_FragColor = vec4(mix(c.rgb, on.rgb * round * c.a, .93 * on.a * smoothstep(rim - .035, rim + .035, at.y)), c.a);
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
      const [w, h] = [128, Math.max(8, Math.round((128 * img.naturalHeight) / img.naturalWidth))];
      const p = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true })!;
      p.drawImage(img, 0, 0, w, h);
      const { data } = p.getImageData(0, 0, w, h);
      const { way, near, reach } = legMap((x, y) => data[(y * w + x) * 4 + 3]! > 40, w, h);
      g.activeTexture(g.TEXTURE1);
      g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
      g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE_ALPHA, w, h, 0, g.LUMINANCE_ALPHA, g.UNSIGNED_BYTE, Uint8Array.from({ length: 2 * w * h }, (_, i) => (i % 2 ? 255 * near[i >> 1]! : 127.5 + 127.5 * way[i >> 1]!)));
      return { way: (x, y) => way[Math.min(h - 1, Math.max(0, Math.floor(y * h))) * w + Math.min(w - 1, Math.max(0, Math.floor(x * w)))]!, reach };
    },
    draw: () => g.drawArrays(g.TRIANGLE_STRIP, 0, 4),
    // Browsers allow about 16 of these at a time, and round after round would use them up.
    free: () => g.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}

/** From here down the picture is feet, and from there on a foot is stiff. */
const FOOT = 0.82;
const SOLE = 0.91;
/**
 * How each point swings, from the outline alone: `way` is 1 in one foot and -1 in the next, and in between it changes as evenly as heat
 * spreads through the body, so nothing that hangs together is ever torn. `near` is how low its foot stands, and so how near us it is.
 * `reach` is how far a foot can swing without going into its neighbour's space (a share of the width).
 */
export function legMap(solid: (x: number, y: number) => boolean, w: number, h: number): { way: Float32Array; near: Float32Array; reach: number } {
  const full = Uint8Array.from({ length: w * h }, (_, i) => Number(solid(i % w, Math.floor(i / w))));
  const top = Math.ceil(FOOT * h);
  // The feet: what hangs together down there. Toes that meet are one foot.
  const foot = new Int16Array(w * h).fill(-1);
  const feet: { x: number; low: number }[] = [];
  for (let start = top * w; start < w * h; start++) {
    const todo = [start];
    let [sum, n, low] = [0, 0, 0];
    for (let i = todo.pop(); i !== undefined; i = todo.pop()) {
      if (!full[i] || foot[i]! >= 0) continue;
      foot[i] = feet.length;
      const [x, y] = [i % w, Math.floor(i / w)];
      sum += x;
      n++;
      low = Math.max(low, y);
      for (const dy of [-1, 0, 1]) for (const dx of [-1, 0, 1]) if (x + dx >= 0 && x + dx < w && y + dy >= top && y + dy < h) todo.push((y + dy) * w + x + dx);
    }
    if (n) feet.push({ x: sum / n, low: low / h });
  }
  const order = feet.map((f) => f.x).sort((a, b) => a - b);
  const beside = (i: number) => [[i - 1, i % w > 0], [i + 1, i % w < w - 1], [i - w, i >= w], [i + w, i < w * (h - 1)]] as const;
  /** From the feet through the whole body, and then to the air beside it. */
  const spread = (value: (f: { x: number; low: number }) => number): Float32Array => {
    const out = Float32Array.from(foot, (f) => (f < 0 ? 0 : value(feet[f]!)));
    for (let n = 0; n < 300; n++) for (let i = w * h - 1; i >= 0.4 * h * w; i--) {
      if (!full[i] || (foot[i]! >= 0 && i >= SOLE * h * w)) continue;
      const x = i % w; // written out: this runs a million times
      const [l, r, u, d] = [x && full[i - 1]!, x < w - 1 && full[i + 1]!, full[i - w]!, full[i + w] ?? 0];
      const k = +l + +r + u + d;
      if (k) out[i]! += 1.8 * (((l ? out[i - 1]! : 0) + (r ? out[i + 1]! : 0) + (u ? out[i - w]! : 0) + (d ? out[i + w]! : 0)) / k - out[i]!);
    }
    const known = Uint8Array.from(full);
    const edge = [...full.keys()].filter((i) => full[i]);
    for (const i of edge) for (const [j, ok] of beside(i)) if (ok && !known[j]) { known[j] = 1; out[j] = out[i]!; edge.push(j); }
    return out;
  };
  const gaps = order.slice(1).map((x, i) => (x - order[i]!) / w);
  return { way: spread((f) => (order.indexOf(f.x) % 2 ? -1 : 1)), near: spread((f) => f.low), reach: Math.max(0.025, Math.min(0.055, 0.42 * Math.min(1, ...gaps))) };
}

export interface Walker { canvas: HTMLCanvasElement; draw(phase: number, much: number, mud?: number): void; /** What the mud looks like. */ coat(c: HTMLCanvasElement): void; free(): void }

/** Where a point over the legs is while the picture is bent: the same as in WALK. Shares of the picture, as is what comes back: how far up it has gone. */
export const risen = (p: { x: number; y: number }, phase: number, much: number, flies: boolean): number =>
  much * (flies ? FLAP * Math.sin(phase) * Math.abs(p.x - 0.5) ** 1.5 * 2 ** 1.5 : 0.012 * Math.sin(phase * 2 + p.x * 4));

/** `shown`: how wide the picture is on the screen, in px. */
export function makeWalker(img: HTMLImageElement, flies: boolean, shown?: number): Walker | null {
  const skin = makeSkin(img, WALK, shown);
  if (!skin) return null;
  const { reach } = skin.legs();
  skin.set('flies', flies ? 1 : 0);
  skin.set('reach', reach);
  return {
    canvas: skin.canvas,
    coat: skin.coat,
    draw(phase, much, mud = 2) {
      skin.set('mud', mud);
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
