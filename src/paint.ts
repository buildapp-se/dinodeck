import type { Lang } from './dinos.ts';
import { isId } from './state.ts';

/** One stroke of paint. Strokes are saved, never pictures: 70 painted bitmaps would not fit in localStorage. */
export interface Stroke {
  /** Index in COLOURS, or ERASER. */
  c: number;
  /** Index in WIDTHS, or FILL. */
  w: number;
  /** x,y,x,y as whole numbers 0 to 1000, fractions of the drawing's width and height. Empty for FILL. */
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

const STEP = 8;
/** Adds a point, unless it is too close to the last one to be seen. */
export function addPoint(p: number[], x: number, y: number): boolean {
  const n = p.length;
  if (n && Math.hypot(x - p[n - 2]!, y - p[n - 1]!) < STEP) return false;
  p.push(x, y);
  return true;
}

// shortcut: 4 000 points an animal (about 30 kB), past it the oldest strokes go. Move to IndexedDB if children paint that much.
export const MAX_POINTS = 4000;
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
    if (!index(s.c, ERASER) || !index(s.w, FILL)) return [];
    if (s.w === FILL) return [{ c: s.c, w: s.w, p: [] }];
    const from: unknown[] = Array.isArray(s.p) ? s.p : [];
    const p: number[] = [];
    for (let i = 0; i + 1 < from.length; i += 2) {
      const [x, y] = [from[i], from[i + 1]];
      if (finite(x) && finite(y)) p.push(unit(x), unit(y));
    }
    return p.length ? [{ c: s.c, w: s.w, p }] : [];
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
