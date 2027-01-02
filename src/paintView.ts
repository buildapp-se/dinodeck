import type { Dino, Lang } from './dinos.ts';
import { AREA, COLOURS, ERASER, FILL, PATTERN, PATTERNS, SEEN, WIDTHS, addPoint, partAt, partsOf, pixelsOf, rgb, shade, simplify, type PaintStore, type Parts, type Stroke } from './paint.ts';
import { icon } from './icons.ts';
import { wakeSound } from './sound.ts';
import { t } from './text.ts';

const lineSrc = (id: string): string => `img/line/${id}.webp`;

/** The black drawing and, once somebody fills a part, its parts and what they look like in each colour. */
interface Line { img: HTMLImageElement; parts?: Parts; filled: Map<string, HTMLCanvasElement> }

/** `new Image`, not an <img> in the page: the page-wide error handler takes a broken one away without a word. */
async function loadLine(id: string): Promise<Line> {
  const img = new Image();
  img.src = lineSrc(id);
  await img.decode();
  return { img, filled: new Map() };
}

function partsIn(line: Line): Parts {
  if (line.parts) return line.parts;
  const g = canvasOf(line.img.naturalWidth, line.img.naturalHeight);
  g.drawImage(line.img, 0, 0);
  return (line.parts = partsOf(g.getImageData(0, 0, g.canvas.width, g.canvas.height).data, g.canvas.width, g.canvas.height));
}

/** One part in one colour. Found and filled at the drawing's own size and then scaled, so it is the same part on a phone, on a tablet and in the scene. */
function drawArea(g: CanvasRenderingContext2D, line: Line, s: Stroke, hex: string): void {
  const parts = partsIn(line);
  const part = partAt(parts, s.p[0]!, s.p[1]!);
  if (!part) return;
  let art = line.filled.get(`${part} ${hex}`);
  if (!art) {
    const paint = canvasOf(parts.w, parts.h);
    const data = paint.createImageData(parts.w, parts.h);
    const [red, green, blue] = rgb(hex);
    for (const i of pixelsOf(parts, part)) data.data.set([red, green, blue, 255], i * 4);
    paint.putImageData(data, 0, 0);
    line.filled.set(`${part} ${hex}`, (art = paint.canvas));
  }
  g.drawImage(art, 0, 0, g.canvas.width, g.canvas.height);
}

/** A pattern that shows everywhere: where the ground has its colour already it takes another shade. Bare paper is white ground. */
function drawSeen(g: CanvasRenderingContext2D, kind: (typeof PATTERNS)[number], hex: string): void {
  const { width: w, height: h } = g.canvas;
  const over = canvasOf(w, h);
  over.fillStyle = over.strokeStyle = hex;
  drawPattern(over, kind);
  const [ground, marks] = [g.getImageData(0, 0, w, h).data, over.getImageData(0, 0, w, h)];
  const own = rgb(hex);
  const other = shade(own);
  for (let i = 0; i < ground.length; i += 4) {
    if (!marks.data[i + 3]) continue;
    const bare = ground[i + 3]! < 128;
    if (own.every((v, k) => Math.abs(v - (bare ? 255 : ground[i + k]!)) < 40)) marks.data.set(other, i);
  }
  over.putImageData(marks, 0, 0);
  g.drawImage(over.canvas, 0, 0);
}

/** The same spots, stripes and scales every time: it is drawn anew on each change. Sizes follow the width, so it looks alike on every screen. */
function drawPattern(g: CanvasRenderingContext2D, kind: (typeof PATTERNS)[number]): void {
  const { width: w, height: h } = g.canvas;
  const s = w / (kind === 'scales' ? 22 : 13);
  g.lineWidth = s * (kind === 'scales' ? 0.16 : 0.42);
  g.lineCap = 'round';
  for (let row = 0; row * s < h + s; row++) {
    for (let col = -1; col * s < w + s; col++) {
      const wob = Math.sin(row * 12.9 + col * 78.2); // uneven, like on an animal
      const x = (col + (row % 2) / 2) * s;
      const y = row * s;
      g.beginPath();
      if (kind === 'dots') { g.ellipse(x + wob * s * 0.15, y, s * (0.27 + 0.07 * wob), s * 0.25, wob, 0, 7); g.fill(); }
      else if (kind === 'scales') { g.arc(x, y * 0.75, s / 2, 0, Math.PI); g.stroke(); }
      else if (row === 0) {
        g.moveTo(x, 0);
        for (let d = 0; d <= h; d += s / 2) g.lineTo(x + Math.sin(d / s + col) * s * 0.28, d);
        g.stroke();
      }
    }
  }
}

function drawStroke(g: CanvasRenderingContext2D, s: Stroke, line: Line): void {
  const { width: w, height: h } = g.canvas;
  const hex = COLOURS[s.c]?.hex ?? '#ffffff';
  g.fillStyle = g.strokeStyle = hex;
  if (s.w === FILL) return g.fillRect(0, 0, w, h);
  if (s.w === AREA) return drawArea(g, line, s, hex);
  if (s.w >= SEEN) return drawSeen(g, PATTERNS[s.w - SEEN]!, hex);
  if (s.w >= PATTERN) return drawPattern(g, PATTERNS[s.w - PATTERN]!);
  g.lineWidth = WIDTHS[s.w]! * w;
  g.lineCap = g.lineJoin = 'round';
  const at = (i: number): [number, number] => [(s.p[i]! / 1000) * w, (s.p[i + 1]! / 1000) * h];
  g.beginPath();
  g.arc(...at(0), g.lineWidth / 2, 0, 7); // a tap is a dot
  g.fill();
  g.beginPath();
  g.moveTo(...at(0));
  for (let i = 2; i < s.p.length; i += 2) g.lineTo(...at(i));
  g.stroke();
}

/** Paint inside the animal only, its black lines on top, nothing outside. */
function compose(g: CanvasRenderingContext2D, line: HTMLImageElement, paint: HTMLCanvasElement): void {
  const { width: w, height: h } = g.canvas;
  const steps: [GlobalCompositeOperation, CanvasImageSource][] = [['copy', line], ['source-atop', paint], ['multiply', line], ['destination-in', line]];
  for (const [how, what] of steps) {
    g.globalCompositeOperation = how;
    g.drawImage(what, 0, 0, w, h);
  }
}

function canvasOf(width: number, height: number): CanvasRenderingContext2D {
  const g = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d');
  if (!g) throw new Error('No canvas');
  return g;
}

async function paintedUrl(id: string, strokes: readonly Stroke[]): Promise<string> {
  const line = await loadLine(id);
  const w = 600;
  const h = Math.round((w * line.img.naturalHeight) / line.img.naturalWidth);
  const paint = canvasOf(w, h);
  for (const s of strokes) drawStroke(paint, s, line);
  const out = canvasOf(w, h);
  compose(out, line.img, paint.canvas);
  const blob = await new Promise<Blob | null>((done) => out.canvas.toBlob(done));
  if (!blob) throw new Error(`${id}: no picture`);
  return URL.createObjectURL(blob);
}

const made = new Map<string, { strokes: readonly Stroke[]; ready: Promise<string>; url?: string }>();

/** Shows the child's painting in an <img>: the uncoloured drawing until it is ready, `plain` when there is none. */
export function showPainted(img: HTMLImageElement, id: string, strokes: readonly Stroke[], plain: string): void {
  if (!strokes.length) { img.src = plain; return; }
  let m = made.get(id);
  if (m?.strokes !== strokes) {
    void m?.ready.then(URL.revokeObjectURL, () => {});
    const fresh: typeof m = { strokes, ready: paintedUrl(id, strokes) };
    fresh.ready.then((url) => { fresh.url = url; }, () => { if (made.get(id) === fresh) made.delete(id); });
    made.set(id, (m = fresh));
  }
  img.src = m!.url ?? lineSrc(id);
  if (!m!.url) m!.ready.then((url) => { if (made.get(id)?.url === url) img.src = url; }, () => { /* the drawing stays */ });
}

export interface PaintContext {
  lang: Lang;
  dino: Dino;
  store: PaintStore;
  /** Where Back leads. */
  back: string;
}

export function renderPaint(view: HTMLElement, ctx: PaintContext): void {
  const { lang: l, dino: d, store } = ctx;
  view.innerHTML = `
    <section class="paint">
      <h2 class="visually-hidden">${t(l, 'paint')} <span lang="la">${d.name}</span></h2>
      <div class="paint-top">
        <a class="chip" href="${ctx.back}">${icon('next')} ${t(l, 'back')}</a>
        <button type="button" class="paint-tool" data-do="undo" aria-label="${t(l, 'undo')}">${icon('undo')}<span class="point" aria-hidden="true">${icon('hand')}</span></button>
        <button type="button" class="paint-tool" data-do="over" aria-label="${t(l, 'removePainting')}">${icon('trash')}</button>
      </div>
      <div class="paint-sheet"><canvas role="img" aria-label="${d.name}"></canvas></div>
      <div class="palette" role="group" aria-label="${t(l, 'colours')}">
        ${COLOURS.map((c, i) => `<button type="button" data-colour="${i}" aria-label="${c.name[l]}" style="--paint:${c.hex}">${icon('check')}</button>`).join('')}
      </div>
      <div class="paint-tools">
        <button type="button" class="paint-tool" data-tool="0" aria-label="${t(l, 'thinBrush')}"><i></i></button>
        <button type="button" class="paint-tool" data-tool="1" aria-label="${t(l, 'thickBrush')}"><i></i></button>
        <button type="button" class="paint-tool" data-tool="${AREA}" aria-label="${t(l, 'paintPart')}">${icon('fill')}</button>
        <button type="button" class="paint-tool" data-tool="eraser" aria-label="${t(l, 'eraser')}">${icon('eraser')}</button>
        <button type="button" class="paint-tool" data-all="${FILL}" aria-label="${t(l, 'paintAll')}"><i class="whole" style="-webkit-mask-image:url('${lineSrc(d.id)}');mask-image:url('${lineSrc(d.id)}')"></i></button>
        ${PATTERNS.map((p, i) => `<button type="button" class="paint-tool" data-all="${SEEN + i}" aria-label="${t(l, p)}">${icon(p)}</button>`).join('')}
      </div>
      <a class="big paint-done" href="#/scen/${d.id}/min">${icon('check')}${t(l, 'done')}</a>
    </section>`;

  const root = view.querySelector<HTMLElement>('.paint')!;
  const sheet = root.querySelector<HTMLElement>('.paint-sheet')!;
  const canvas = sheet.querySelector('canvas')!;
  const undo = root.querySelector<HTMLButtonElement>('[data-do="undo"]')!;
  const over = root.querySelector<HTMLButtonElement>('[data-do="over"]')!;
  const g = canvas.getContext('2d')!;
  const paint = canvasOf(1, 1);
  let line: Line | null = null;
  let colour = 0; // chosen already, so the first touch paints
  /** A brush (index in WIDTHS), AREA, or the eraser. Stays in the hand until another one is taken. */
  let tool: number | 'eraser' = 1;
  /** What the bin threw away, the latest last. Undo takes it out again, until the child leaves. */
  const binned: (readonly Stroke[])[] = [];
  let stroke: Stroke | null = null;
  // Several fingers: the last one steers, as in the scene.
  let finger = -1;

  /** Everything from the strokes, at the size the sheet has now: also after a turned screen, mid-stroke included. */
  const redraw = (): void => {
    const strokes = store.of(d.id);
    undo.setAttribute('aria-disabled', String(!strokes.length && !binned.length));
    undo.classList.toggle('calls', !strokes.length && binned.length > 0);
    over.setAttribute('aria-disabled', String(!strokes.length));
    if (!line || !sheet.clientWidth) return;
    const box = getComputedStyle(sheet);
    const pad = 2 * parseFloat(box.paddingTop);
    const scale = Math.min((sheet.clientWidth - pad) / line.img.naturalWidth, (sheet.clientHeight - pad) / line.img.naturalHeight);
    const w = Math.max(1, line.img.naturalWidth * scale);
    const h = Math.max(1, line.img.naturalHeight * scale);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = paint.canvas.width = Math.round(w * dpr);
    canvas.height = paint.canvas.height = Math.round(h * dpr); // setting the size also clears both
    for (const s of stroke ? [...strokes, stroke] : strokes) drawStroke(paint, s, line);
    compose(g, line.img, paint.canvas);
  };
  const save = (strokes: Stroke[]): void => { store.set(d.id, strokes); redraw(); };
  const add = (s: Stroke): void => save([...store.of(d.id), s]);
  const end = (): void => {
    if (!stroke) return;
    const s = stroke;
    stroke = null;
    add({ ...s, p: simplify(s.p) });
  };

  const point = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    const unit = (v: number): number => Math.round(1000 * Math.min(1, Math.max(0, v)));
    return [unit((e.clientX - r.left) / r.width), unit((e.clientY - r.top) / r.height)];
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || !line) return;
    end();
    finger = e.pointerId;
    const at = point(e);
    // A tap where no part is near leaves no stroke behind: Undo would seem to do nothing.
    if (tool === AREA) { if (partAt(partsIn(line), ...at)) add({ c: colour, w: AREA, p: at }); return; }
    stroke = tool === 'eraser' ? { c: ERASER, w: 1, p: at } : { c: colour, w: tool, p: at };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* capture is nice-to-have */ }
    drawStroke(paint, stroke, line);
    compose(g, line.img, paint.canvas);
  });
  // No touch gesture at all: after a quick stroke Chromium takes the next tap (a colour, Done) for the end of a fling and drops it.
  canvas.addEventListener('touchstart', (e) => e.preventDefault());
  canvas.addEventListener('pointermove', (e) => {
    if (!stroke || !line || e.pointerId !== finger || !addPoint(stroke.p, ...point(e))) return;
    drawStroke(paint, { ...stroke, p: stroke.p.slice(-4) }, line);
    compose(g, line.img, paint.canvas);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) canvas.addEventListener(type, (e) => { if (e.pointerId === finger) end(); });

  const mark = (): void => {
    root.style.setProperty('--now', COLOURS[colour]!.hex);
    root.querySelectorAll<HTMLElement>('[data-colour]').forEach((b) => b.setAttribute('aria-pressed', String(tool !== 'eraser' && Number(b.dataset.colour) === colour)));
    root.querySelectorAll<HTMLElement>('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === String(tool))));
  };
  let brush = tool;
  root.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button, .paint-done');
    if (!b) return;
    end(); // another finger may still be painting
    const strokes = store.of(d.id);
    if (b === over && strokes.length) {
      binned.push(strokes);
      save([]);
    }
    if (b === undo) {
      if (strokes.length) save(strokes.slice(0, -1));
      else if (binned.length) save([...binned.pop()!]);
    }
    if (b.dataset.colour) { colour = Number(b.dataset.colour); tool = brush; } // a new colour is for painting, not for the eraser
    if (b.dataset.tool === 'eraser') tool = 'eraser';
    else if (b.dataset.tool) brush = tool = Number(b.dataset.tool);
    if (b.dataset.all) add({ c: colour, w: Number(b.dataset.all), p: [] });
    if (b.matches('.paint-done')) wakeSound(); // the roar comes in the next view, and phones allow sound only from a tap
    mark();
  });

  mark();
  redraw();
  // Fires when the sheet gets its size, when the screen is turned, and once more when the view is left: a stroke in progress is saved then.
  const watch = new ResizeObserver(() => {
    if (canvas.isConnected) return redraw();
    end();
    watch.disconnect();
  });
  watch.observe(sheet);
  loadLine(d.id).then((drawing) => {
    line = drawing;
    redraw();
    setTimeout(() => { if (root.isConnected) partsIn(drawing); }, 300); // ready before the first tap with the bucket
  }, () => {
    if (!root.isConnected) return;
    root.classList.add('failed'); // only Back is left
    sheet.innerHTML = `<p role="alert">${t(l, 'paintMissing')}</p>`;
  });
}
