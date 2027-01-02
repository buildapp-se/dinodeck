import { LEVELS, REMEMBERED, RUNGS, SKILLS, WINS_NEEDED, type Level, type Rung, type Skill } from './challenge.ts';
import { MOST } from './charms.ts';
import type { Lang, Period } from './dinos.ts';

/** One animal placed in the scene. x and y are the centre, as fractions of the scene's width and height. */
export interface SceneItem {
  id: string;
  x: number;
  y: number;
  /** Width as a fraction of the scene's width. */
  size: number;
  flip: boolean;
  /** The child's own painting of the animal (src/paint.ts), not the card's art. */
  mine?: true;
  /** New here and its picture has not loaded yet: how tall it is, and so where its feet go, is known only then. Saved, or a child who leaves before that finds it below the edge. */
  unfitted?: true;
  /** Counts up with every animal placed: the lowest has stood here longest. Those placed before 2026-12-29 have none, and came first. */
  nr?: number;
  /** Came by itself to an empty scene, and the child has not touched it since. */
  guest?: true;
}

export interface Scene {
  bg: Period;
  items: SceneItem[];
}

export const MAX_SCENE_ITEMS = 20;
/** Puts an animal in the scene. In a full one the animal that has stood there longest goes out, but never one in `held` (under a finger). Returns the one that left. */
export function enter(items: SceneItem[], item: SceneItem, held: ReadonlySet<SceneItem> = new Set()): SceneItem | undefined {
  const age = (i: SceneItem): number => i.nr ?? 0;
  const oldest = items.filter((i) => !held.has(i)).sort((a, b) => age(a) - age(b))[0];
  const out = items.length >= MAX_SCENE_ITEMS ? oldest : undefined;
  if (out) items.splice(items.indexOf(out), 1);
  item.nr = 1 + Math.max(0, ...items.map(age));
  items.push(item);
  return out;
}
export const MIN_SIZE = 0.01;
export const MAX_SIZE = 0.8;

const clamp = (v: unknown, lo: number, hi: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;

function parseScene(raw: unknown, knownIds: readonly string[]): Scene {
  const s = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const bg = s.bg === 'triassic' || s.bg === 'jurassic' || s.bg === 'cretaceous' ? s.bg : 'jurassic';
  const items = (Array.isArray(s.items) ? s.items : [])
    .filter((i): i is Record<string, unknown> => typeof i === 'object' && i !== null)
    .filter((i) => typeof i.id === 'string' && knownIds.includes(i.id))
    .slice(0, MAX_SCENE_ITEMS)
    .map((i) => ({
      id: i.id as string,
      x: clamp(i.x, 0, 1, 0.5),
      y: clamp(i.y, 0, 1, 0.7),
      size: clamp(i.size, MIN_SIZE, MAX_SIZE, 0.3),
      flip: i.flip === true,
      ...(i.mine === true && { mine: true as const }),
      ...(i.unfitted === true && { unfitted: true as const }),
      ...(i.guest === true && { guest: true as const }),
      ...(Number.isSafeInteger(i.nr) && (i.nr as number) > 0 && { nr: i.nr as number }),
    }));
  return { bg, items };
}

/** Animals this version does not know, saved by a newer one with more of them: kept as they are and read back once they are known. */
export type Later = Record<'favorites' | 'won' | 'seen' | 'hatched' | 'gold' | 'silver', string[]> & { wonOn: Record<string, string> };
const noLater = (): Later => ({ favorites: [], won: [], seen: [], hatched: [], gold: [], silver: [], wonOn: {} });

/** How far an animal has come in the games: runs and baths finished, each new one has something new in it, the flowers it keeps, and how many thirds of the next one it has. */
export interface Games { runs: number; baths: number; charms: number; petals: number }
export const NO_GAMES: Games = { runs: 0, baths: 0, charms: 0, petals: 0 };
function parseGames(raw: unknown): Record<string, Games> {
  const count = (v: unknown): number => (Number.isInteger(v) ? clamp(v, 0, 999, 0) : 0);
  const all = typeof raw === 'object' && raw !== null ? Object.entries(raw) : [];
  // Also for an animal only a newer version knows: nothing here lists them.
  return Object.fromEntries(all.filter(([id, g]) => isId(id) && typeof g === 'object' && g !== null).slice(0, MAX_LATER).map(([id, g]) => [id, { runs: count(g.runs), baths: count(g.baths), charms: Math.min(MOST, count(g.charms)), petals: Math.min(2, count(g.petals)) }]));
}

/** A challenge begun but not won: picking the same age for the same card goes on from its stars. */
export interface Round { id: string; level: Level; right: number; /** Questions missed so far. */ slips: number }

function parseRound(raw: unknown, knownIds: readonly string[]): Round | null {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const level = LEVELS.find((l) => l === r.level);
  const right = Number.isInteger(r.right) ? (r.right as number) : 0;
  return typeof r.id === 'string' && knownIds.includes(r.id) && level && right > 0 && right < WINS_NEEDED
    ? { id: r.id, level, right, slips: Number.isInteger(r.slips) ? clamp(r.slips, 0, 99, 0) : 2 } : null; // not written down before 2027-01-02: then it is not known to be a good one
}

/** The last answers of each kind of question, oldest first: 1 was right at once, 0 took more than one try. Only on this device, for parent mode. */
export type Practice = Partial<Record<Skill, string>>;
const PRACTICE_KEPT = 10;
export const practise = (p: Practice, skill: Skill, atOnce: boolean): Practice => ({ ...p, [skill]: ((p[skill] ?? '') + (atOnce ? 1 : 0)).slice(-PRACTICE_KEPT) });
/** In words for a parent. Nothing before four answers; a third right is what guessing gives. */
export function howItGoes(answers = ''): 'goesWell' | 'goesSoSo' | 'goesHard' | null {
  if (answers.length < 4) return null;
  const share = answers.replaceAll('0', '').length / answers.length;
  return share >= 0.75 ? 'goesWell' : share > 0.45 ? 'goesSoSo' : 'goesHard';
}
function parsePractice(raw: unknown): Practice {
  const p = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  return Object.fromEntries(SKILLS.flatMap((s) => (typeof p[s] === 'string' && /^[01]{1,10}$/.test(p[s]) ? [[s, p[s]]] : [])));
}

export interface State {
  v: 1;
  lang: Lang;
  favorites: string[];
  /** Ids won in challenges. Starters are open without being listed here. */
  won: string[];
  /** Won cards that have been turned over: the NY badge on the front is gone. */
  seen: string[];
  scene: Scene;
  /** Parent mode: every card open without touching what has been won. */
  unlockAll: boolean;
  muted: boolean;
  /** Parent mode: the cute art and roars where a card has them (src/cute.ts). */
  cute: boolean;
  onboarded: boolean;
  /** Babies hatched from the daily egg, in the order they came. */
  hatched: string[];
  /** The local date (YYYY-MM-DD) the last egg was opened: one egg a day. */
  eggDay: string;
  /** The local date (YYYY-MM-DD) each card was won on, for the parent's week. Cards won before 2026-11-25 have none. */
  wonOn: Record<string, string>;
  /** Parent mode: minutes of play before the dinosaurs go to sleep. 0 is off. */
  timer: Timer;
  /** The local date (YYYY-MM-DD) the play time ran out: asleep for the rest of that day, until a parent's long press. */
  sleptOn: string;
  /** Play time used today while the timer is on. Saved, so a reload does not hand out the time again. */
  played: Played;
  round: Round | null;
  /** How hard the rounds for 8 to 10 are now. */
  rung: Rung;
  practice: Practice;
  /** The last questions asked, oldest first, by their key (src/challenge.ts): they wait before they come again. */
  asked: string[];
  /** With every card won a round gives one of the animals a golden frame: those that have one. */
  gold: string[];
  /** The cards with a silver edge, for a round with hardly a miss (challenge.ts, shines). */
  silver: string[];
  games: Record<string, Games>;
  later: Later;
  /** What a hand has shown in the scene, once: how an animal and how food is dragged out. */
  tips: Tip[];
}

export const TIMERS = [0, 10, 20, 30] as const;
export type Timer = (typeof TIMERS)[number];

/** Has the play time run out? Never with the timer off. */
export const timeUp = (playedMs: number, timer: Timer): boolean => timer > 0 && playedMs >= timer * 60_000;

/** Does this choice give more play time than is left, or take the limit away? Then it takes a grown-up. A first time does not. */
export const givesMore = (now: Timer, left: number, chosen: Timer): boolean => now > 0 && (chosen === 0 || chosen > left);

/** What has been begun may be finished when the time is up, but not for longer than this. */
export const GRACE_MS = 5 * 60_000;
/** The last minute shows a moon, and so does the time a begun round gets to finish. */
export const bedtime = (playedMs: number, timer: Timer, busy: boolean): 'play' | 'soon' | 'sleep' => {
  if (!timer || playedMs < (timer - 1) * 60_000) return 'play';
  return !timeUp(playedMs, timer) || (busy && playedMs < timer * 60_000 + GRACE_MS) ? 'soon' : 'sleep';
};

/** Is a day that was saved still the one it is now? Also when it lies a day or two ahead: then the clock has been set back, and that gives no new play time.
 *  shortcut: a clock set forward and left there is a new day, only a server could tell. */
export const sameDay = (saved: string, today: string): boolean => {
  const ahead = Date.parse(saved) - Date.parse(today);
  return ahead >= 0 && ahead <= 2 * 86_400_000;
};

/** Play time counted on one local day (YYYY-MM-DD). */
export interface Played { day: string; ms: number }

/** Adds play time. A new day starts from zero: an installed app is resumed day after day without a reload. */
export const addPlay = (p: Played, day: string, ms: number): Played => (sameDay(p.day, day) ? { day: p.day, ms: p.ms + ms } : { day, ms });

/** Shaped like an animal's id. Anything else in a save file is junk, not an animal of a newer version. */
export const isId = (v: unknown): v is string => typeof v === 'string' && v.length <= 60 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v);
const MAX_LATER = 500;
const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

function parsePlayed(raw: unknown): Played {
  const p = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  return isDay(p.day) ? { day: p.day, ms: clamp(p.ms, 0, 24 * 3_600_000, 0) } : { day: '', ms: 0 };
}

/** Minutes left today. Not rounded: a minute begun and chosen again would be a minute more. */
export const minutesLeft = (p: Played, day: string, timer: Timer): number =>
  Math.max(0, timer - (sameDay(p.day, day) ? p.ms : 0) / 60_000);

/** Nobody has touched the screen for this long: the tablet lies on a table, and that is not play. Longer than any text takes to hear. */
export const IDLE_MS = 2 * 60_000;

/** Do two saves differ in nothing but the play time? Then another tab has nothing new to draw. */
export const onlyPlayed = (a: State, b: State): boolean => {
  const rest = (s: State): string => JSON.stringify({ ...s, played: 0 });
  return rest(a) === rest(b);
};

const TIPS = ['place', 'feed', 'play1', 'play2', 'play3'] as const;
export type Tip = (typeof TIPS)[number];

export const KEY = 'dinodeck';

/** Parses whatever localStorage held. Anything unusable falls back to the default, never throws. */
export function parseState(raw: string | null, knownIds: readonly string[], fallbackLang: Lang): State {
  const fresh: State = { v: 1, lang: fallbackLang, favorites: [], won: [], seen: [], scene: parseScene(null, knownIds), unlockAll: false, muted: false, cute: false, onboarded: false, hatched: [], eggDay: '', wonOn: {}, timer: 0, sleptOn: '', played: { day: '', ms: 0 }, round: null, rung: 0, practice: {}, asked: [], gold: [], silver: [], games: {}, later: noLater(), tips: [] };
  if (!raw) return fresh;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return fresh;
  }
  if (typeof data !== 'object' || data === null) return fresh;
  const d = data as Record<string, unknown>;
  const object = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {});
  const kept = object(d.later);
  const later = noLater();
  const idList = (key: Exclude<keyof Later, 'wonOn'>): string[] => {
    const all = [d[key], kept[key]].flatMap((v): unknown[] => (Array.isArray(v) ? v : []));
    const ids = [...new Set(all.filter(isId))];
    later[key] = ids.filter((id) => !knownIds.includes(id)).slice(0, MAX_LATER);
    return ids.filter((id) => knownIds.includes(id));
  };
  const days = Object.entries({ ...object(kept.wonOn), ...object(d.wonOn) }).filter((e): e is [string, string] => isId(e[0]) && isDay(e[1]));
  later.wonOn = Object.fromEntries(days.filter(([id]) => !knownIds.includes(id)).slice(0, MAX_LATER));
  return {
    v: 1,
    lang: d.lang === 'sv' || d.lang === 'en' ? d.lang : fallbackLang,
    favorites: idList('favorites'),
    won: idList('won'),
    seen: idList('seen'),
    scene: parseScene(d.scene, knownIds),
    unlockAll: d.unlockAll === true,
    muted: d.muted === true,
    cute: d.cute === true,
    onboarded: d.onboarded === true,
    hatched: idList('hatched'),
    eggDay: isDay(d.eggDay) ? d.eggDay : '',
    wonOn: Object.fromEntries(days.filter(([id]) => knownIds.includes(id))),
    timer: TIMERS.find((m) => m === d.timer) ?? 0,
    sleptOn: isDay(d.sleptOn) ? d.sleptOn : '',
    played: parsePlayed(d.played),
    round: parseRound(d.round, knownIds),
    rung: RUNGS.find((r) => r === d.rung) ?? 0,
    practice: parsePractice(d.practice),
    asked: (Array.isArray(d.asked) ? d.asked : []).filter((k): k is string => typeof k === 'string' && /^[\w ×+−-]{1,200}$/.test(k)).slice(-REMEMBERED),
    gold: idList('gold'),
    silver: idList('silver'),
    games: parseGames(d.games),
    later,
    tips: TIPS.filter((tip) => Array.isArray(d.tips) && d.tips.includes(tip)),
  };
}

/** Is this text a save file from parent mode? A broken or foreign file must be refused: parseState would read it as an empty collection. */
export function isBackup(raw: string): boolean {
  try {
    const d: unknown = JSON.parse(raw);
    return typeof d === 'object' && d !== null && (d as { v?: unknown }).v === 1 && Array.isArray((d as { won?: unknown }).won);
  } catch {
    return false;
  }
}

/** Parent mode's reset: the collection starts over, the device's settings (language, sound, style, play time) stay. */
export function resetCollection(state: State): State {
  return { v: 1, lang: state.lang, muted: state.muted, cute: state.cute, onboarded: state.onboarded, unlockAll: false, favorites: [], won: [], seen: [], scene: { bg: 'jurassic', items: [] }, hatched: [], eggDay: '', wonOn: {}, timer: state.timer, sleptOn: state.sleptOn, played: state.played, round: null, rung: 0, practice: {}, asked: [], gold: [], silver: [], games: {}, later: noLater(), tips: [] };
}

/** A save file takes the place of the collection. What only a grown-up may change stays as it is on this device: play time and "all cards open". */
export const restoreInto = (state: State, file: State): State =>
  ({ ...file, timer: state.timer, sleptOn: state.sleptOn, played: state.played, unlockAll: state.unlockAll });

/** Cards won in the seven days up to and including `today` (YYYY-MM-DD), newest first. */
export function wonThisWeek(wonOn: Readonly<Record<string, string>>, today: string): string[] {
  const [y, m, d] = today.split('-').map(Number);
  const from = new Date(Date.UTC(y!, m! - 1, d! - 6)).toISOString().slice(0, 10);
  return Object.entries(wonOn)
    .filter(([, day]) => day >= from && day <= today)
    .sort((a, b) => b[1].localeCompare(a[1]))
    .map(([id]) => id);
}

export function toggleFavorite(favorites: readonly string[], id: string): string[] {
  return favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
}

/** A won card keeps its NY badge until it has been turned over once. */
export function markSeen(seen: readonly string[], id: string): string[] {
  return seen.includes(id) ? [...seen] : [...seen, id];
}

/** The top card goes to the back: nothing is ever dismissed for good. */
export function advance(queue: readonly string[]): string[] {
  const [top, ...rest] = queue;
  return top === undefined ? [] : [...rest, top];
}

/**
 * The deck: the open cards with the next few to win mixed in, two to four open cards apart.
 * Only `shown` locked cards are dealt, so the deck never turns into a run of silhouettes.
 */
export function deckOrder(open: readonly string[], toWin: readonly string[], shown = 3): string[] {
  const dealt = toWin.slice(0, shown);
  const step = Math.min(4, Math.max(2, Math.floor(open.length / Math.max(1, dealt.length))));
  const out = [...open];
  dealt.forEach((id, i) => out.splice(Math.min(out.length, (i + 1) * step + i), 0, id));
  return out;
}

// What storage held when this copy of the app last read or wrote it.
let known: string | null = null;

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // Private mode or blocked storage: run with defaults.
  }
}

export function loadState(knownIds: readonly string[], fallbackLang: Lang): State {
  known = readRaw();
  return parseState(known, knownIds, fallbackLang);
}

/**
 * Changes the state and saves it. If another copy of the app has saved since, its state is read in first, so only
 * this change is added. Storage that is empty or still as we left it is not read: if saving fails, the session lives in `state` alone.
 */
export function updateState(state: State, knownIds: readonly string[], change: () => void): void {
  const raw = readRaw();
  if (raw !== null && raw !== known) Object.assign(state, loadState(knownIds, state.lang));
  change();
  saveState(state);
}

export function saveState(state: State): void {
  try {
    const next = JSON.stringify(state);
    localStorage.setItem(KEY, next);
    known = next;
  } catch {
    // Storage full or blocked: the session still works, it just is not remembered.
  }
}
