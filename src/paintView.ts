import type { Dino, Lang } from './dinos.ts';
import { COLOURS, ERASER, FILL, PATTERNS, WIDTHS, addPoint, simplify, type PaintStore, type Stroke } from './paint.ts';
import { icon } from './icons.ts';
import { wakeSound } from './sound.ts';
import { t } from './text.ts';

const lineSrc = (id: string): string => `img/line/${id}.webp`;

/** `new Image`, not an <img> in the page: the page-wide error handler takes a broken one away without a word. */
async function loadLine(id: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = lineSrc(id);
  await img.decode();
  return img;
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

function drawStroke(g: CanvasRenderingContext2D, s: Stroke): void {
  const { width: w, height: h } = g.canvas;
  g.fillStyle = g.strokeStyle = COLOURS[s.c]?.hex ?? '#fff';
  if (s.w === FILL) return g.fillRect(0, 0, w, h);
  if (s.w > FILL) return drawPattern(g, PATTERNS[s.w - FILL - 1]!);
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
  const h = Math.round((w * line.naturalHeight) / line.naturalWidth);
  const paint = canvasOf(w, h);
  for (const s of strokes) drawStroke(paint, s);
  const out = canvasOf(w, h);
  compose(out, line, paint.canvas);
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
        <button type="button" class="paint-tool" data-do="undo" aria-label="${t(l, 'undo')}">${icon('undo')}</button>
        <button type="button" class="chip" data-do="over">${icon('trash')} <span>${t(l, 'removePainting')}</span></button>
      </div>
      <div class="paint-sheet"><canvas role="img" aria-label="${d.name}"></canvas></div>
      <div class="palette" role="group" aria-label="${t(l, 'colours')}">
        ${COLOURS.map((c, i) => `<button type="button" data-colour="${i}" aria-label="${c.name[l]}" style="--paint:${c.hex}">${icon('check')}</button>`).join('')}
      </div>
      <div class="paint-tools">
        <button type="button" class="paint-tool" data-width="0" aria-label="${t(l, 'thinBrush')}"><i></i></button>
        <button type="button" class="paint-tool" data-width="1" aria-label="${t(l, 'thickBrush')}"><i></i></button>
        <button type="button" class="paint-tool" data-colour="${ERASER}" aria-label="${t(l, 'eraser')}">${icon('eraser')}</button>
        <button type="button" class="paint-tool" data-do="fill" aria-label="${t(l, 'paintAll')}">${icon('fill')}</button>
        ${PATTERNS.map((p, i) => `<button type="button" class="paint-tool" data-pattern="${FILL + 1 + i}" aria-label="${t(l, p)}">${icon(p)}</button>`).join('')}
      </div>
      <a class="big paint-done" href="#/scen/${d.id}/min">${icon('check')}${t(l, 'done')}</a>
    </section>`;

  const root = view.querySelector<HTMLElement>('.paint')!;
  const sheet = root.querySelector<HTMLElement>('.paint-sheet')!;
  const canvas = sheet.querySelector('canvas')!;
  const over = root.querySelector<HTMLButtonElement>('[data-do="over"]')!;
  const overText = over.querySelector('span')!;
  const g = canvas.getContext('2d')!;
  const paint = canvasOf(1, 1);
  let line: HTMLImageElement | null = null;
  let colour = 0; // chosen already, so the first touch paints
  let width = 1;
  let stroke: Stroke | null = null;
  // Several fingers: the last one steers, as in the scene.
  let finger = -1;

  /** Everything from the strokes, at the size the sheet has now: also after a turned screen, mid-stroke included. */
  const redraw = (): void => {
    const strokes = store.of(d.id);
    for (const what of ['undo', 'over']) root.querySelector(`[data-do="${what}"]`)!.setAttribute('aria-disabled', String(!strokes.length));
    if (!line || !sheet.clientWidth) return;
    const box = getComputedStyle(sheet);
    const pad = 2 * parseFloat(box.paddingTop);
    const scale = Math.min((sheet.clientWidth - pad) / line.naturalWidth, (sheet.clientHeight - pad) / line.naturalHeight);
    const w = Math.max(1, line.naturalWidth * scale);
    const h = Math.max(1, line.naturalHeight * scale);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = paint.canvas.width = Math.round(w * dpr);
    canvas.height = paint.canvas.height = Math.round(h * dpr); // setting the size also clears both
    for (const s of stroke ? [...strokes, stroke] : strokes) drawStroke(paint, s);
    compose(g, line, paint.canvas);
  };
  const save = (strokes: Stroke[]): void => { store.set(d.id, strokes); redraw(); };
  const end = (): void => {
    if (!stroke) return;
    const s = stroke;
    stroke = null;
    save([...store.of(d.id), { ...s, p: simplify(s.p) }]);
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
    stroke = { c: colour, w: width, p: point(e) };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* capture is nice-to-have */ }
    drawStroke(paint, stroke);
    compose(g, line, paint.canvas);
  });
  // No touch gesture at all: after a quick stroke Chromium takes the next tap (a colour, Done) for the end of a fling and drops it.
  canvas.addEventListener('touchstart', (e) => e.preventDefault());
  canvas.addEventListener('pointermove', (e) => {
    if (!stroke || !line || e.pointerId !== finger || !addPoint(stroke.p, ...point(e))) return;
    drawStroke(paint, { ...stroke, p: stroke.p.slice(-4) });
    compose(g, line, paint.canvas);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) canvas.addEventListener(type, (e) => { if (e.pointerId === finger) end(); });

  const mark = (): void => {
    root.querySelectorAll<HTMLElement>('[data-colour]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.colour) === colour)));
    root.querySelectorAll<HTMLElement>('[data-width]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.width) === width)));
  };
  let armed = 0;
  let armedAt = 0;
  const disarm = (): void => {
    clearTimeout(armed);
    armed = 0;
    overText.textContent = t(l, 'removePainting');
    over.classList.remove('confirm');
  };
  root.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button, .paint-done');
    if (!b) return;
    end(); // another finger may still be painting
    if (b.dataset.do === 'over') {
      if (!store.of(d.id).length) return;
      // Two taps, like the other buttons that throw something away.
      if (!armed) {
        armedAt = performance.now();
        overText.textContent = t(l, 'tapAgain');
        over.classList.add('confirm');
        armed = window.setTimeout(disarm, 4000);
      } else if (performance.now() - armedAt >= 600) { // a double tap is one tap
        disarm();
        save([]);
      }
      return;
    }
    disarm();
    if (b.dataset.colour) colour = Number(b.dataset.colour);
    if (b.dataset.width) width = Number(b.dataset.width);
    if (b.dataset.do === 'fill') save([...store.of(d.id), { c: colour, w: FILL, p: [] }]);
    if (b.dataset.pattern) save([...store.of(d.id), { c: colour, w: Number(b.dataset.pattern), p: [] }]);
    if (b.dataset.do === 'undo') save(store.of(d.id).slice(0, -1));
    if (b.matches('.paint-done')) wakeSound(); // the roar comes in the next view, and phones allow sound only from a tap
    mark();
  });

  mark();
  redraw();
  // Fires when the sheet gets its size, when the screen is turned, and once more when the view is left: a stroke in progress is saved then.
  const watch = new ResizeObserver(() => {
    if (canvas.isConnected) return redraw();
    clearTimeout(armed);
    end();
    watch.disconnect();
  });
  watch.observe(sheet);
  loadLine(d.id).then((img) => { line = img; redraw(); }, () => {
    if (!root.isConnected) return;
    root.classList.add('failed'); // only Back is left
    sheet.innerHTML = `<p role="alert">${t(l, 'paintMissing')}</p>`;
  });
}
