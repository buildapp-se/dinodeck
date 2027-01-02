import type { Lang } from './dinos.ts';
import { isId } from './state.ts';

/** One stroke of paint. Strokes are saved, never pictures: 70 painted bitmaps would not fit in localStorage. */
export interface Stroke {
  /** Index in COLOURS, or ERASER. */
  c: number;
  /** Index in WIDTHS, FILL, AREA, or the first index of a pattern row (PATTERN, SEEN) + an index in PATTERNS. */
  w: number;
  /** x,y,x,y as whole numbers 0 to 1000, fractions of the drawing's width and height. One point for AREA, none for FILL and the patterns. */
  p: number[];
}
export type Art = Record<string, Stroke[]>;

/** Saved by index: add colours at the end, never reorder. */
export const COLOURS: readonly { hex: string; name: Record<Lang, string> }[] = [
  { hex: '#d63a2f', name: { sv: 'Röd', en: 'Red' } },
  { hex: '#f08a24', name: { sv: 'Orange', en: 'Orange' } },
  { hex: '#f7cf3d', name: { sv: 'Gul', en: 'Yellow' } },
  { hex: '#8cc63f', name: { sv: 'Ljusgrön', en: 'Light green' } },
  { hex: '#2f7d4a', name: { sv: 'Grön', en: 'Green' } },
  { hex: '#62bfe4', name: { sv: 'Ljusblå', en: 'Light blue' } },
  { hex: '#2b5fb8', name: { sv: 'Blå', en: 'Blue' } },
  { hex: '#7d4aa5', name: { sv: 'Lila', en: 'Purple' } },
  { hex: '#f08db3', name: { sv: 'Rosa', en: 'Pink' } },
  { hex: '#8a5a33', name: { sv: 'Brun', en: 'Brown' } },
];
/** The eraser paints the drawing's own white. */
export const ERASER = COLOURS.length;
/** Line widths as fractions of the drawing's width. */
export const WIDTHS = [0.03, 0.09] as const;
/** The brush index that paints the whole animal at once. */
export const FILL = WIDTHS.length;
/** A pattern over the whole animal in the chosen colour. Brush indexes are saved: a new pattern or tool comes after LAST, never in between. */
export const PATTERNS = ['dots', 'stripes', 'scales'] as const;
/** Patterns from before 2027-01-02. They vanish on ground of their own colour, and are still drawn that way: a saved painting never changes. */
export const PATTERN = FILL + 1;
/** One part of the animal: the point is where the child tapped. */
export const AREA = PATTERN + PATTERNS.length;
/** Patterns that take another shade where the ground already has their colour. */
export const SEEN = AREA + 1;
export const LAST = SEEN + PATTERNS.length - 1;

type Rgb = readonly [number, number, number];
export const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as Rgb;
/** A shade that shows on the colour itself: darker on a light one, lighter on a dark one. */
export function shade(colour: Rgb): Rgb {
  const light = 0.2126 * colour[0] + 0.7152 * colour[1] + 0.0722 * colour[2] > 115;
  return colour.map((v) => Math.round(light ? v * 0.62 : v + (255 - v) * 0.5)) as unknown as Rgb;
}

/** The drawing cut up in parts: for each pixel its part from 1, 0 on a black line, -1 outside the animal. */
export interface Parts { w: number; h: number; of: Int32Array }
/** A neck of white narrower than twice this divides two parts: the lines of a leg or a head seldom meet all the way round. In pixels of the drawing (1 200 wide). */
const NECK = 24;
/** A piece of white smaller than this is no part of its own when it hangs together with a bigger one. */
const CRUMB = 400;

/**
 * Finds the parts of a line drawing from its own pixels (RGBA), never from the size it is shown at: a tap saved as a
 * point gives the same part on every screen. The wide middles become parts, and then each grows until it meets a line or the next one.
 */
export function partsOf(data: ArrayLike<number>, w: number, h: number, neck = NECK, crumb = CRUMB): Parts {
  const n = w * h;
  const of = new Int32Array(n);
  /** Steps to the nearest line. */
  const far = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    if (data[i * 4 + 3]! <= 128) of[i] = -1;
    else if (data[i * 4]! + data[i * 4 + 1]! + data[i * 4 + 2]! > 450) far[i] = n;
  }
  const near = (i: number, x: number, y: number, side: 1 | -1): void => {
    if (!far[i]) return;
    const at = (dx: number, dy: number): number => (x + dx < 0 || x + dx >= w || y + dy < 0 || y + dy >= h ? 0 : far[i + dx + dy * w]!);
    far[i] = Math.min(far[i]!, 1 + Math.min(at(side, 0), at(-1, side), at(0, side), at(1, side)));
  };
  for (let i = 0; i < n; i++) near(i, i % w, Math.floor(i / w), -1);
  for (let i = n - 1; i >= 0; i--) near(i, i % w, Math.floor(i / w), 1);

  const beside = (i: number): number[] => {
    const x = i % w;
    return [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w < n ? i + w : -1].filter((j) => j >= 0 && far[j]! > 0);
  };
  let parts = 0;
  /** Gives all white that hangs together and lies more than `deep` from a line a number. */
  const spread = (from: number, deep: number): number[] => {
    const all = [from];
    of[from] = ++parts;
    for (const i of all) for (const j of beside(i)) if (!of[j] && far[j]! > deep) { of[j] = parts; all.push(j); }
    return all;
  };
  const edge: number[][] = [];
  for (let i = 0; i < n; i++) {
    if (of[i] || far[i]! <= neck) continue;
    const all = spread(i, neck);
    if (all.length < crumb) for (const j of all) of[j] = -2; // too small: its neighbour takes it
    else for (const j of all) (edge[far[j]!] ??= []).push(j);
  }
  for (let i = 0; i < n; i++) if (of[i] === -2) of[i] = 0;
  // Widest first, so two parts meet where the white is narrowest.
  for (let deep = edge.length - 1; deep > 0; deep--) {
    for (const i of edge[deep] ?? []) for (const j of beside(i)) {
      if (of[j]) continue;
      of[j] = of[i]!;
      (edge[Math.min(deep, far[j]!)] ??= []).push(j);
    }
  }
  for (let i = 0; i < n; i++) if (!of[i] && far[i]) spread(i, 0); // narrow all over: claws, spikes, feathers
  return { w, h, of };
}

/** How far outside a part a tap may land, in pixels of the drawing. */
const MISS = 45;
/** The part at a point (0 to 1000), or the nearest one for a finger on a line or just outside. 0: none. */
export function partAt({ w, h, of }: Parts, x: number, y: number): number {
  const [cx, cy] = [Math.min(w - 1, Math.floor((x / 1000) * w)), Math.min(h - 1, Math.floor((y / 1000) * h))];
  let [best, far] = [0, MISS + 1];
  for (let dy = -MISS; dy <= MISS; dy++) for (let dx = -MISS; dx <= MISS; dx++) {
    const d = Math.hypot(dx, dy);
    if (d >= far || cx + dx < 0 || cx + dx >= w || cy + dy < 0 || cy + dy >= h) continue;
    const part = of[cx + dx + (cy + dy) * w]!;
    if (part > 0) [best, far] = [part, d];
  }
  return best;
}

/** Every pixel of a part, and the black line round it to its middle, so no white shows along the edge. */
export function pixelsOf({ w, h, of }: Parts, part: number): number[] {
  const all: number[] = [];
  const seen = new Uint8Array(w * h);
  for (let i = 0; i < of.length; i++) if (of[i] === part) { all.push(i); seen[i] = 1; }
  for (let step = 0, from = 0; step < 4; step++) {
    const end = all.length;
    for (; from < end; from++) for (const j of [all[from]! - 1, all[from]! + 1, all[from]! - w, all[from]! + w]) {
      if (of[j] === undefined || of[j]! > 0 || seen[j]) continue;
      seen[j] = 1;
      all.push(j);
    }
  }
  return all;
}

const STEP = 8;
/** Adds a point, unless it is too close to the last one to be seen. */
export function addPoint(p: number[], x: number, y: number): boolean {
  const n = p.length;
  if (n && Math.hypot(x - p[n - 2]!, y - p[n - 1]!) < STEP) return false;
  p.push(x, y);
  return true;
}

/** The points that carry the stroke's shape: none left out lies more than 2 units (under a pixel on a phone) from the line without it. */
export function simplify(p: readonly number[]): number[] {
  const n = p.length / 2;
  const keep = new Set([0, n - 1]);
  const spans: [number, number][] = [[0, n - 1]];
  for (let span = spans.pop(); span; span = spans.pop()) {
    const [a, b] = span;
    const [ax, ay] = [p[2 * a]!, p[2 * a + 1]!];
    const [dx, dy] = [p[2 * b]! - ax, p[2 * b + 1]! - ay];
    let far = 2;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = [p[2 * i]! - ax, p[2 * i + 1]! - ay];
      const along = Math.min(1, Math.max(0, (x * dx + y * dy) / (dx * dx + dy * dy || 1)));
      const off = Math.hypot(x - along * dx, y - along * dy);
      if (off > far) [far, at] = [off, i];
    }
    if (at > 0) { keep.add(at); spans.push([a, at], [at, b]); }
  }
  return p.filter((_, i) => keep.has(i >> 1));
}

// shortcut: 20 000 points an animal (about 150 kB, over five minutes with the finger down), past it the oldest strokes go. Move to IndexedDB if children paint that much.
export const MAX_POINTS = 20_000;
/** All paintings together. Browsers give the whole site about 5 million characters, and a won card must always fit. Past it a painting lasts the session only. */
export const MAX_CHARS = 3_000_000;
const cost = (s: Stroke): number => Math.max(1, s.p.length / 2);

/** Drops the oldest strokes past MAX_POINTS. The last whole-animal colour among them stays, or the ground would vanish mid-painting. */
export function limit(strokes: Stroke[]): Stroke[] {
  let room = MAX_POINTS;
  let from = strokes.length;
  while (from > 0 && cost(strokes[from - 1]!) <= room) room -= cost(strokes[--from]!);
  if (from === 0) return strokes;
  const ground = strokes.slice(0, from).filter((s) => s.w === FILL).slice(-1);
  const last = strokes[strokes.length - 1]!;
  return [...ground, ...(from < strokes.length ? strokes.slice(from) : [{ ...last, p: last.p.slice(-2 * MAX_POINTS) }])];
}

const index = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const unit = (v: number): number => Math.min(1000, Math.max(0, Math.round(v)));

function parseStrokes(raw: unknown[]): Stroke[] {
  return limit(raw.flatMap((v): Stroke[] => {
    const s = (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>;
    if (!index(s.c, ERASER) || !index(s.w, LAST)) return [];
    if (s.w >= FILL && s.w !== AREA) return [{ c: s.c, w: s.w, p: [] }];
    const from: unknown[] = Array.isArray(s.p) ? s.p : [];
    const p: number[] = [];
    for (let i = 0; i + 1 < from.length; i += 2) {
      const [x, y] = [from[i], from[i + 1]];
      if (finite(x) && finite(y)) p.push(unit(x), unit(y));
    }
    return p.length ? [{ c: s.c, w: s.w, p: s.w === AREA ? p.slice(0, 2) : p }] : [];
  }));
}

/** Parses saved paintings. Junk is dropped, never thrown. An animal only a newer version knows is kept as it is. */
export function parseArt(file: unknown, knownIds: readonly string[]): Art {
  const art = (file as { art?: unknown } | null | undefined)?.art;
  if (typeof art !== 'object' || art === null) return {};
  return Object.fromEntries(Object.entries(art)
    .filter((e): e is [string, unknown[]] => isId(e[0]) && Array.isArray(e[1]))
    .map(([id, raw]): [string, Stroke[]] => [id, knownIds.includes(id) ? parseStrokes(raw) : (raw as Stroke[])])
    .filter(([, strokes]) => strokes.length));
}

export const PAINT_KEY = 'dinodeck-paint';

/** The paintings, in a key of their own so an older copy of the app that saves the collection cannot erase them. */
export function paintStore(knownIds: readonly string[]) {
  let art: Art = {};
  // What storage held when this copy of the app last read or wrote it.
  let known: string | null = null;
  // Painted while storage was full or blocked: these live in this session alone, over whatever storage says.
  let unsaved: Art = {};

  const read = (): Art => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(PAINT_KEY); } catch { /* blocked: the session's own paintings */ }
    if (raw !== null && raw !== known) {
      known = raw;
      let file: unknown = null;
      try { file = JSON.parse(raw); } catch { /* junk is no paintings */ }
      art = { ...parseArt(file, knownIds), ...unsaved };
    }
    return art;
  };
  const write = (next: Art): boolean => {
    art = next;
    try {
      const raw = JSON.stringify({ v: 1, art });
      if (raw.length > MAX_CHARS) return false;
      localStorage.setItem(PAINT_KEY, raw);
      known = raw;
      unsaved = {};
      return true;
    } catch {
      return false;
    }
  };

  return {
    /** The animal's strokes. The same array until the painting changes. */
    of: (id: string): readonly Stroke[] => read()[id] ?? NONE,
    /** Changes one animal and leaves the others as another tab may just have saved them. */
    set(id: string, strokes: Stroke[]): void {
      if (!write({ ...read(), [id]: limit(strokes) })) unsaved[id] = art[id]!;
    },
    /** Everything, as it goes into a save file. */
    file: (): { v: 1; art: Art } => ({ v: 1, art: read() }),
    /** Replaces every painting with those of a save file. An older file has none. */
    restore(raw: string): void {
      unsaved = {};
      if (!write(parseArt((JSON.parse(raw) as { paint?: unknown }).paint, knownIds))) unsaved = art;
    },
    reset(): void {
      unsaved = {};
      write({});
    },
  };
}
const NONE: readonly Stroke[] = [];
export type PaintStore = ReturnType<typeof paintStore>;
