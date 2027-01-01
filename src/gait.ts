/**
 * Makes a still picture of an animal walk. The paintings have one pose each, so the legs are bent instead of redrawn:
 * a shader slides every point below the belly back and forth, neighbouring legs in turn, and lifts the foot on its way
 * forward. A flyer's wing tips beat instead.
 */
const VERT = 'attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x + 1., 1. - p.y) / 2.; gl_Position = vec4(p, 0., 1.); }';
// M is the room around the picture, as a share of its size, for feet and wings that swing outside it.
const M = 0.12;
const FRAG = `precision mediump float; varying vec2 v; uniform sampler2D t; uniform float a, much, flies;
void main() {
  vec2 u = (v - .5) * ${(1 + 2 * M).toFixed(2)} + .5;
  float leg = smoothstep(.56, 1., u.y) * (1. - flies);
  float turn = a + u.x * 11.;
  u.x += much * leg * .075 * sin(turn);
  u.y += much * leg * .07 * max(0., cos(turn));
  u.y += much * (1. - leg) * .012 * sin(a * 2. + u.x * 4.) * (1. - flies);
  u.y += much * flies * .2 * sin(a) * pow(abs(u.x - .5) * 2., 1.5);
  vec2 in1 = step(vec2(0.), u) * step(u, vec2(1.));
  gl_FragColor = texture2D(t, u) * in1.x * in1.y;
}`;

export interface Walker { canvas: HTMLCanvasElement; draw(phase: number, much: number): void; free(): void }

/** Null where there is no WebGL: the picture then stays as it is. */
export function makeWalker(img: HTMLImageElement, flies: boolean): Walker | null {
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('webgl', { alpha: true, antialias: false });
  if (!g || !img.naturalWidth) return null;
  const width = Math.min(900, img.naturalWidth);
  canvas.width = Math.round(width * (1 + 2 * M));
  canvas.height = Math.round(((width * img.naturalHeight) / img.naturalWidth) * (1 + 2 * M));
  canvas.className = 'walker';
  Object.assign(canvas.style, { inset: `${-100 * M}%`, width: `${100 * (1 + 2 * M)}%`, height: `${100 * (1 + 2 * M)}%` });
  const prog = g.createProgram()!;
  for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) {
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
  g.bindTexture(g.TEXTURE_2D, g.createTexture());
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]] as const) g.texParameteri(g.TEXTURE_2D, k, v);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
  const at = (name: string): WebGLUniformLocation | null => g.getUniformLocation(prog, name);
  const [a, m] = [at('a'), at('much')];
  g.uniform1f(at('flies'), flies ? 1 : 0);
  g.viewport(0, 0, canvas.width, canvas.height);
  return {
    canvas,
    draw(phase, much) {
      g.uniform1f(a, phase);
      g.uniform1f(m, much);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    },
    // Browsers allow about 16 of these at a time, and run after run would use them up.
    free: () => g.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
