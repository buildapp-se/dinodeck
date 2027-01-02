import type { Dino, Lang, Period } from './dinos.ts';
import { dragScroll } from './dragScroll.ts';
import { MAX_SCENE_ITEMS, MAX_SIZE, MIN_SIZE, enter, type Scene, type SceneItem, type Tip } from './state.ts';
import { wear } from './charms.ts';
import { FACES, homeOf, type Home } from './faces.ts';
import { FOODS, eats, fitNew, floor, mouthAt, pickEater, pickNewcomer, standAt, stepTo, tall, type Food, type Look } from './feed.ts';
import { NOT_MEAT } from './meals.ts';
import { ROAM, onlookers, pickGuests, shownWidth, strollTo } from './stroll.ts';
import { icon } from './icons.ts';
import { attachHold } from './parentView.ts';
import { onAnimal } from './picture.ts';
import { LANDS, spotAt, type Spot } from './landscape.ts';
import { afloat, berth, clearest, crowded, depthAt, dry, foodStrip, frameOf, freest, inTheWay, inWater, makeRoom, moor, ownSize, pinchOf, scaled, toolSpot, type Area } from './spots.ts';
import { landscape } from './landscapeView.ts';
import { wakeSound } from './sound.ts';
import { periodName, t } from './text.ts';

export interface SceneContext {
  lang: Lang;
  /** Only open cards can be placed: winning a card is what brings the animal here. */
  open: readonly Dino[];
  scene: Scene;
  /** The child just came here: an empty scene gets guests. Not when another tab's save draws the page again. */
  visit?: boolean;
  selectId?: string;
  /** `selectId` is the child's own painting, sent here by Done in the paint view. */
  selectMine?: boolean;
  /** Animals the child has painted. */
  painted: ReadonlySet<string>;
  /** Image path per animal: the cute style swaps some (src/cute.ts). */
  art(id: string): string;
  /** How many flowers it has kept from its runs. */
  charms(id: string): number;
  /** Puts the child's painting of the animal in the picture. */
  showMine(img: HTMLImageElement, id: string): void;
  /** What the hand has shown already. What it shows from now on is added. */
  tips: Tip[];
  save(): void;
  /** The scene as a colouring page: the animals it shows, no locked ones. */
  print(scene: Scene): void;
  /** One tap on a placed animal, a prize that lands, or a finished meal. `named`: and then its name. */
  roar(id: string, el: HTMLElement, named?: boolean): void;
  /** Says what a new animal is called. */
  sayName(id: string): void;
  /** Says a sentence that begins with the animal's name. False, and silent, until its end is recorded. */
  tell(id: string, key: string): boolean;
  say(key: string): void;
  /** A bite of food, or the landscape answering a tap. */
  chime(kind: 'munch' | 'splash' | 'rumble' | 'rain'): void;
  /** Stops the rumble and the rain: the child has left. */
  hush(): void;
}

const PERIODS: readonly Period[] = ['triassic', 'jurassic', 'cretaceous'];
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
/** A keyboard step for the selected animal, as a fraction of the scene. */
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, -0.03], ArrowDown: [0, 0.03] };

export interface StageFrame {
  worldWidth: number;
  worldHeight: number;
  left: number;
  top: number;
}

/** How an item sits on the stage. The position goes in `translate`, never left/top: left/top would run layout on every pointermove while dragging. */
export const itemStyle = (f: StageFrame, item: SceneItem): { translate: string; width: string; transform: string } => ({
  translate: `${f.left + item.x * f.worldWidth}px ${f.top + item.y * f.worldHeight}px`,
  width: `${item.size * f.worldWidth}px`,
  transform: `translate(-50%, -50%) scaleX(${item.flip ? -1 : 1})`,
});

/**
 * Where an animal's centre may be moved: inside the scene and inside the part this screen shows. An upright phone
 * cuts the scene's sides off, and an animal dragged out there could never be reached again.
 */
export const keepInView = (f: StageFrame, x: number, y: number): { x: number; y: number } => ({
  x: clamp(x, Math.max(0, -f.left / f.worldWidth), Math.min(1, 1 + f.left / f.worldWidth)),
  y: clamp(y, Math.max(0, -f.top / f.worldHeight), Math.min(1, 1 + f.top / f.worldHeight)),
});

/** A new animal lands whole on the screen and beside the food buttons: an upright phone shows only the middle of the scene. */
export function fitAcross(f: StageFrame, item: { x: number; size: number }): { x: number; size: number } {
  const shown = f.worldWidth + 2 * Math.min(0, f.left);
  const from = (foodStrip(shown) - Math.min(0, f.left)) / f.worldWidth;
  const to = (shown - 6 - Math.min(0, f.left)) / f.worldWidth;
  const size = Math.max(MIN_SIZE, Math.min(item.size, to - from));
  return { size, x: size >= to - from ? (from + to) / 2 : clamp(item.x, from + size / 2, to - size / 2) };
}

/** Only open animals stand in the scene. One placed while parent mode had every card open is hidden once that is off,
 *  and kept in the save, so it is back when the switch is (or the card is won). */
export const shownItems = (items: readonly SceneItem[], open: readonly Dino[]): SceneItem[] =>
  items.filter((i) => open.some((d) => d.id === i.id));

/** Something larger stands in front of it, and could hide it. A chosen giant stays where it is, or it would hide the small ones. */
export const outsized = (items: readonly SceneItem[], item: SceneItem): boolean => items.slice(items.indexOf(item) + 1).some((i) => i.size > item.size);

/** How an animal looks right now when that is not as saved. The saved place is its home: one that strolls or eats is only drawn elsewhere. A newcomer on its way to food has its home where it is going, so a save halfway is never outside the picture. */
interface Pose { x: number; y: number; flip: boolean; tilt: number; lift: number }
/** Food in the scene, never saved. x is its middle, y the line it lies on, as fractions of the scene. */
interface Meal {
  food: Food;
  x: number;
  y: number;
  el: HTMLImageElement;
  bites: number;
  /** Bites already taken when this animal began to eat. */
  bites0: number;
  eater?: SceneItem;
  /** The eater came in from outside for this food, and stays where it ate. */
  guest?: boolean;
  /** The side the animal would rather face from, and the way it looks while walking. */
  prefer: boolean;
  ahead: boolean;
  speed: number;
  eating: boolean;
  /** Milliseconds into the walk or the eating. */
  t: number;
  /** When a food nobody here eats goes away. */
  until?: number;
  /** In the water, by the mouth of one that swims. */
  wet?: boolean;
  /** The one the child gave it to, if it eats this. */
  wanted?: SceneItem;
  /** Ms left while somebody sniffs at it and says no. */
  sniffed: number;
  sniffer?: SceneItem;
}
/** An animal on its own, between walks or (with `to`) on one. Only drawn, never saved. */
interface Stroll {
  rest: number;
  to?: number;
  /** Back to its own place after a meal: also while it is the chosen one. */
  home?: true;
  speed: number;
  /** Milliseconds into the walk. */
  t: number;
}
/** Without a touch: the chosen animal is let go, and after a while all of them stand still. */
const LET_GO_MS = 5000;
const REST_MS = 60_000;
/** How long the child can call an animal back. */
const UNDO_MS = 8000;
/** How long a new animal stands in front of all the others, so that the child sees it come. */
const NEW_MS = 4000;
/** A drawing may be smaller than a finger needs (px): then the air around it answers too. */
const FINGER = 44;
/** The minus and a pinch stop here, in px: the long-tailed ones are mostly tail. */
const LEAST = 48;
/** One finger on each of two animals is two-hand play when the first one has dragged for this long. Before that they pinch. */
const PINCH_MS = 700;
/** The groups in the tray, as small pictures. */
const KINDS: readonly Home[] = ['ground', 'water', 'air'];
const KIND_PIC = {
  ground: '<path d="M0 15Q6 9 12 13T24 12V24H0z" fill="#b97a3e"/><path d="M12 14V7M12 9Q8 4 5 7M12 9Q16 4 19 7M12 8Q11 3 7 3M12 8Q13 3 17 3" fill="none" stroke="#2f6b3c" stroke-width="2.200" stroke-linecap="round"/>',
  water: '<path d="M0 11Q3 8 6 11T12 11T18 11T24 11V24H0z" fill="#3f93c4"/><path d="M0 17Q3 14 6 17T12 17T18 17T24 17" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.800"/>',
  air: '<path d="M5 17a4 4 0 0 1 .5-8 6 6 0 0 1 11.300 1A3.700 3.700 0 0 1 18 17z" fill="#fff"/>',
};
/** Every kind at once, where the three are one button: one picture, not three. */
const ALL_PIC = '<defs><clipPath id="all-pic"><circle cx="12" cy="12" r="11.500"/></clipPath></defs><g clip-path="url(#all-pic)"><path d="M0 0h24v24H0z" fill="#bfe3f2"/><path d="M4 8a2 2 0 0 1 .3-4 3 3 0 0 1 5.600.5A1.800 1.800 0 0 1 10 8z" fill="#fff"/><path d="M4 18Q12 9 24 12V24H4z" fill="#b97a3e"/><path d="M17 13V7M17 8Q14 4 11.500 7M17 8Q20 4 22.500 7M17 7Q16 3 13 3.500M17 7Q18 3 21 3.500" fill="none" stroke="#2f6b3c" stroke-width="1.800" stroke-linecap="round"/><path d="M0 17Q3 14 6 17T12 17T18 17T24 17V24H0z" fill="#3f93c4"/></g>';
/** An animal that is dragged out of the tray or back to it, under the finger. */
const ghostOf = (picture: HTMLElement, width: number): HTMLElement => {
  const ghost = picture.cloneNode() as HTMLElement;
  ghost.removeAttribute('style');
  ghost.className = 'ghost';
  ghost.style.width = `${width}px`;
  return ghost;
};
const within = (e: PointerEvent, el: Element): boolean => {
  const r = el.getBoundingClientRect();
  return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
};
const MAX_FOOD = 5;
const BITES = 3;
const BITE_MS = 450;
const SNIFF_MS = 1700;
const HAPPY_MS = 500;
/** "Tyrannosaurus rex eats meat" takes this long to say: the roar after the meal waits for it. */
const TELL_MS = 2600;
/** The animals look up at the landscape at most this often, so a child who hammers on it does not make them jitter. */
const STIR_MS = 1500;
const SPOTS = ['peak', 'sky', 'water'] as const;
const WORD = { meat: 'meat', plants: 'plants', fish: 'fish' } as const;
const LABEL = { meat: 'giveMeat', plants: 'givePlants', fish: 'giveFish' } as const;

const NO_FACE = [0, 35, 12, 25, 0, 35, 12, 25];
/** The picture's shape, and for an animal where its mouth and eye are. */
export function lookOf(img: HTMLImageElement, id = ''): Look {
  const ratio = img.complete && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 0.6;
  const [mx, my, ex, ey] = (FACES[id] ?? NO_FACE).slice(img.src.includes('/cute/') || img.dataset?.cute ? 4 : 0) as [number, number, number, number];
  return { ratio, mouth: { x: mx / 100, y: my / 100 }, eye: { x: ex / 100, y: ey / 100 } };
}

export function renderScene(view: HTMLElement, ctx: SceneContext): void {
  const { lang: l, scene } = ctx;
  let selected: SceneItem | null = null;
  // Set when an animal is placed right now: it drops in with a bounce instead of just appearing.
  let fresh: SceneItem | null = null;
  // The card just won.
  let prize = ctx.open.find((animal) => animal.id === ctx.selectId);
  // Nothing in the scene is the child's own doing yet: it takes the animal's time.
  if (prize && scene.items.every((i) => i.guest)) scene.bg = prize.period;
  /** The groups there are any of. */
  /** One that flies but is drawn standing is looked for in both places. */
  const isKind = (d: Dino, k: Home): boolean => homeOf(d) === k || (k === 'air' && d.group === 'pterosaur');
  const kinds = KINDS.filter((k) => ctx.open.some((d) => isKind(d, k)));
  let kind: Home | undefined;
  // ponytail: hidden (locked) animals count towards the cap, since the save holds at most MAX_SCENE_ITEMS
  const els = new Map<SceneItem, HTMLImageElement>();
  /** Under a finger. More than one when two hands play. */
  const held = new Set<SceneItem>();
  // The animal that just made room for a new one, until the scene has said so.
  let left: { item: SceneItem; at: number; by: SceneItem } | undefined;
  /** The last one that came, as long as it stands in front of the others. */
  let newest: SceneItem | undefined;
  /** When each one last got food. */
  const fed = new WeakMap<SceneItem, number>();
  /** The chosen one, once it has got food: after that it waits for its turn as the others do. */
  let treated: SceneItem | null = null;
  /** The one the child came with: large in front. */
  let lead: SceneItem | undefined;
  /** New, and its place is given: by the finger or by the food. The others look for a free one, once their picture, and so their shape, is known. */
  const settled = new Set<SceneItem>();
  const dinoById = (id: string): Dino => ctx.open.find((d) => d.id === id)!;
  const dinoOf = (item: SceneItem): Dino => dinoById(item.id);
  const here = (): SceneItem[] => shownItems(scene.items, ctx.open);
  const ratioOf = (item: SceneItem): number => { const el = els.get(item); return el ? lookOf(el, item.id).ratio : 0.6; };
  /** Another size, standing on the same spot. */
  const resize = (item: SceneItem, size: number, f = frame()): void => {
    const home = homeOf(dinoOf(item));
    if (home === 'ground') item.y += (tall(f, item.size, ratioOf(item)) - tall(f, size, ratioOf(item))) / 2;
    if (home === 'water') item.y = afloat(scene.bg, tall(f, size, ratioOf(item)));
    item.size = size;
  };
  /** One more or one less: all of them get smaller or larger together, so that the big ones are still the big ones. */
  const crowd = (before: number, but?: SceneItem): void => {
    const [f, k] = [frame(), crowded(here().length) / crowded(before)];
    if (k !== 1) for (const i of here()) if (i !== but) resize(i, clamp(scaled(f, i.size, k), MIN_SIZE, MAX_SIZE), f);
  };
  const come = (item: SceneItem): void => {
    offer();
    const [before, were] = [here().length, [...scene.items]];
    const out = enter(scene.items, item, held);
    item.size = scaled(frame(), item.size, crowded(here().length));
    crowd(before, item);
    newest = item;
    setTimeout(() => {
      if (newest !== item) return;
      newest = undefined;
      const el = stage.isConnected && els.get(item);
      if (el) place(el, item);
    }, NEW_MS);
    if (!out) return;
    if (ctx.open.some((d) => d.id === out.id)) left = { item: out, at: were.indexOf(out), by: item }; // a hidden one leaves without a word
    els.get(out)?.remove();
    els.delete(out);
    if (selected === out) selected = null;
  };
  const placePrize = (): void => {
    // It already stands here (and shows a new painting too): a second copy would only be in the way.
    const same = prize && scene.items.find((i) => !!i.mine === !!ctx.selectMine && i.id === prize!.id);
    if (same) {
      selected = fresh = same;
      prize = undefined;
      scene.items.splice(scene.items.indexOf(same), 1);
      enter(scene.items, same); // in front: a bigger animal may have hidden it
    }
    if (prize) {
      selected = { id: prize.id, x: deserted ? 0.5 : spread(), y: 0.7, size: ownSize(frame(), prize.lengthM), flip: false, unfitted: true, ...(ctx.selectMine && { mine: true as const }) };
      fresh = lead = selected;
      come(selected);
      prize = undefined;
      ctx.save();
    }
    // Forget the id once it is placed, or Back, reload or a relaunch on this address adds another copy.
    if (ctx.selectId) history.replaceState(null, '', '#/scen');
  };
  /** New animals spread out from the middle instead of landing in one heap. */
  const spread = (): number => 0.5 + [0, -0.1, 0.1, -0.2, 0.2][scene.items.length % 5]!;
  const deserted = !shownItems(scene.items, ctx.open).length;
  const coming = prize?.id;

  view.innerHTML = `
    <section class="scene">
      <div class="seg" role="group">
        ${PERIODS.map((p) => `<button type="button" data-bg="${p}"><img src="img/bg-${p}-thumb.webp" alt="" width="120" height="80">${periodName(l, p)}</button>`).join('')}
        <a class="night-btn" href="#/natt" aria-label="${t(l, 'torch')}">${icon('moon')}</a>
        <button type="button" class="print-btn hold" data-print aria-label="${t(l, 'printColour')}: ${t(l, 'holdHint')}">${icon('print')}</button>
      </div>
      <div class="stage">
        <div class="animals"></div>
        ${SPOTS.map((s) => `<button type="button" class="spot" data-spot="${s}" aria-label="${t(l, s)}"></button>`).join('')}
        <div class="foods">
          ${FOODS.map((f) => `<button type="button" data-food="${f}" aria-label="${t(l, LABEL[f])}"><img src="img/food/${f}.webp" alt="" draggable="false"></button>`).join('')}
        </div>
        <p class="eat-note" role="status"></p>
        <button type="button" class="undo-note" hidden></button>
      </div>
      <div class="tools">
        <button type="button" data-tool="smaller" aria-label="${t(l, 'smaller')}">${icon('minus')}</button>
        <button type="button" data-tool="bigger" aria-label="${t(l, 'bigger')}">${icon('plus')}</button>
        <button type="button" data-tool="flip" aria-label="${t(l, 'turn')}">${icon('mirror')}</button>
        <button type="button" data-tool="remove" aria-label="${t(l, 'takeAway')}">${icon('close')}</button>
      </div>
      <div class="shelf">
      ${kinds.length > 1 ? `<div class="kinds">${kinds.map((k) => `<button type="button" data-kind="${k}" aria-pressed="false" aria-label="${t(l, k)}"><svg viewBox="0 0 24 24" aria-hidden="true">${KIND_PIC[k]}</svg></button>`).join('')}<button type="button" class="kind-step"></button></div>` : ''}
      <div class="tray">
        ${ctx.open.filter((d) => ctx.painted.has(d.id)).map((d) => `<button type="button" data-add="${d.id}" data-mine aria-label="${t(l, 'my')} ${d.name}"><img alt="" draggable="false"></button>`).join('')}
        ${ctx.open.map((d) => `<button type="button" data-add="${d.id}" aria-label="${d.name}"><img src="${ctx.art(d.id)}" alt="" draggable="false"></button>`).join('')}
      </div>
      </div>
    </section>`;

  const stage = view.querySelector<HTMLElement>('.stage')!;
  // The animals and their food. The buttons on the stage lie outside it, or drawing would take the keyboard's focus from them.
  const animals = view.querySelector<HTMLElement>('.animals')!;
  const eatNote = view.querySelector<HTMLElement>('.eat-note')!;
  const undoNote = view.querySelector<HTMLButtonElement>('.undo-note')!;
  let undo: (() => void) | undefined;
  let undoTimer: ReturnType<typeof setTimeout> | undefined;
  /** Shows who left, with a way back. Without an argument: the offer is over. */
  const offer = (item?: SceneItem, back?: () => void): void => {
    clearTimeout(undoTimer);
    undo = back;
    undoNote.hidden = !item;
    if (!item) return;
    undoNote.innerHTML = `<img src="${ctx.art(item.id)}" alt="">${icon('undo')}<span>${t(l, 'undo')}<span class="visually-hidden"> ${dinoOf(item).name}</span></span>`;
    // Never away from under the keyboard: it waits for as long as the focus is on it.
    const over = (): void => { if (keyed && document.activeElement === undoNote) undoTimer = setTimeout(over, UNDO_MS); else offer(); };
    undoTimer = setTimeout(over, UNDO_MS);
  };
  undoNote.addEventListener('pointerdown', (e) => e.stopPropagation()); // the stage would answer too
  undoNote.addEventListener('click', () => {
    const back = undo;
    offer();
    if (!back) return;
    back();
    ctx.save();
    draw();
    if (keyed && selected) els.get(selected)?.focus({ preventScroll: true }); // the button it was on is gone
    wake();
  });
  const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const land = landscape(calm);
  stage.append(land.front);
  const poses = new Map<SceneItem, Pose>();
  const strolls = new Map<SceneItem, Stroll>();
  let meals: Meal[] = [];
  const tools = view.querySelector<HTMLElement>('.tools')!;
  // A mouse has no finger to swipe the tray with, and its scrollbar is hidden: drag it or turn the wheel.
  const tray = view.querySelector<HTMLElement>('.tray')!;
  dragScroll(tray);
  const shelf = view.querySelector<HTMLElement>('.shelf')!;
  /** The child's own paintings first, then those from the landscape's time. The others are still there, after them. */
  const sortTray = (): void => {
    const rank = (b: HTMLElement): number => ('mine' in b.dataset ? 0 : dinoById(b.dataset.add!).period === scene.bg ? 1 : 2);
    const buttons = [...view.querySelectorAll<HTMLElement>('.tray [data-add]')];
    buttons.forEach((b) => { b.hidden = !!kind && !isKind(dinoById(b.dataset.add!), kind); });
    tray.append(...buttons.sort((a, b) => rank(a) - rank(b)));
    tray.scrollTo?.(0, 0);
  };
  /** The one button for all three shows what the tray holds now. */
  const showStep = (): void => {
    const b = view.querySelector<HTMLElement>('.kind-step');
    if (!b) return;
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${kind ? KIND_PIC[kind] : ALL_PIC}</svg>${icon('again')}`;
    b.classList.toggle('on', !!kind);
    b.setAttribute('aria-label', kind ? t(l, kind) : t(l, 'showAll'));
  };
  const pickKind = (k?: Home): void => {
    kind = k;
    view.querySelectorAll<HTMLElement>('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === kind)));
    showStep();
    sortTray();
  };
  // Where there is no room for three, one button goes from one to the next (.kind-step, shown by style.css).
  view.querySelector('.kinds')?.addEventListener('click', (e) => {
    const on = (e.target as Element).closest<HTMLElement>('[data-kind]')?.dataset.kind as Home | undefined;
    pickKind(on ? (on === kind ? undefined : on) : kinds[kind ? kinds.indexOf(kind) + 1 : 0]);
  });
  tray.addEventListener('wheel', (e) => { if (!e.deltaX) tray.scrollLeft += e.deltaY; }, { passive: true });
  const frame = (): StageFrame => {
    const { width, height } = stage.getBoundingClientRect();
    return frameOf(width, height);
  };
  placePrize();

  // An animal without a picture cannot be placed, so its tray button goes too.
  // The button is looked up now: by the time this fires, the page-wide handler has already detached the <img>.
  view.querySelectorAll<HTMLImageElement>('.tray img').forEach((img) => {
    const button = img.parentElement;
    img.addEventListener('error', () => button?.remove());
  });

  const showArt = (img: HTMLImageElement, id: string, mine?: boolean): void => {
    if (mine) ctx.showMine(img, id);
    else img.src = ctx.art(id);
  };
  view.querySelectorAll<HTMLButtonElement>('[data-mine]').forEach((b) => showArt(b.querySelector('img')!, b.dataset.add!, true));

  const place = (el: HTMLElement, item: SceneItem, f = frame()): void => {
    const p = poses.get(item);
    const s = itemStyle(f, p ? { ...item, x: p.x, y: p.y, flip: p.flip } : item);
    el.style.translate = s.translate;
    const air = Math.max(0, FINGER / 2 - 0.2 * item.size * f.worldWidth); // most pictures are at least 0.4 as high as wide
    el.style.width = air ? `${item.size * f.worldWidth + 2 * air}px` : s.width;
    el.style.padding = air ? `${air}px` : '';
    el.classList.toggle('afloat', !held.has(item) && floats(item, f));
    // Rocks on its feet. Written here, not as a CSS animation: that one would take the place of the transform.
    el.style.transform = p ? `${s.transform} translateY(${50 - p.lift}%) rotate(${p.tilt}deg) translateY(-50%)` : s.transform;
    el.classList.toggle('selected', item === selected);
    el.setAttribute('aria-pressed', String(item === selected));
    el.style.zIndex = item === newest || (item === selected && outsized(scene.items, item)) || meals.some((m) => m.eater === item || (m.sniffer === item && m.sniffed > 0)) ? '1' : ''; // in front of the others while it eats or sniffs, or has just come, and a chosen one that a larger one could hide
  };

  /** A sea animal in the water: only what is over the surface shows. Not while it is held, or eats on land. */
  const floats = (item: SceneItem, f: StageFrame): boolean => {
    const at = poses.get(item) ?? item;
    return homeOf(dinoOf(item)) === 'water' && Math.abs(at.y - afloat(scene.bg, tall(f, item.size, ratioOf(item)))) < 0.015;
  };
  /** Where it stands, from the top of the scene: a swimmer at the surface. */
  const feetOf = (item: SceneItem, f = frame()): number => (homeOf(dinoOf(item)) === 'water' ? LANDS[scene.bg].swim[1] : item.y + tall(f, item.size, ratioOf(item)) / 2);
  const floorOf = (item: SceneItem, f: StageFrame): number => floor(f) - tall(f, item.size, ratioOf(item)) / 2;
  /** The nearest place where it belongs: one that stands has its feet on the ground, one that swims is in the water. */
  const rest = (item: SceneItem, f: StageFrame): { x: number; y: number } => {
    const [home, high] = [homeOf(dinoOf(item)), tall(f, item.size, ratioOf(item))];
    if (home === 'water') return { x: inWater(f, scene.bg, item.x, item.size), y: afloat(scene.bg, high) };
    return { x: item.x, y: home === 'ground' ? Math.max(item.y, LANDS[scene.bg].water[3] + 0.02 - high / 2) : item.y };
  };
  /** Let go of anywhere else it falls there, a sea animal with a splash. */
  const settle = (item: SceneItem, f = frame()): void => {
    const el = els.get(item)!;
    const from = { x: item.x, y: item.y };
    Object.assign(item, rest(item, f));
    place(el, item, f);
    const [dx, dy] = [(from.x - item.x) * f.worldWidth, (from.y - item.y) * f.worldHeight];
    const far = Math.hypot(dx, dy);
    if (!far || poses.has(item)) return; // a guest on its way in
    const ms = calm() ? 0 : 320 + 0.6 * far;
    if (ms) el.animate([{ transform: `translate(${dx}px, ${dy}px)`, easing: dy > 0 ? 'ease-in-out' : 'ease-in' }, { transform: 'none', offset: 0.7 }, { transform: 'translateY(-3%)', offset: 0.85 }, { transform: 'none' }], { duration: ms, composite: 'add' });
    if (homeOf(dinoOf(item)) !== 'water' || far < 12) return;
    el.classList.remove('afloat'); // all of it shows until it is in
    setTimeout(() => {
      if (!stage.isConnected || !el.isConnected || held.has(item)) return;
      place(el, item);
      land.tap(scene.bg, 'water', { x: item.x, y: LANDS[scene.bg].swim[1] });
      ctx.chime('splash');
      wake(true);
    }, 0.7 * ms);
  };

  /** The box round an animal as it is seen now, as fractions of the scene. */
  const boxOf = (f: StageFrame, item: SceneItem): Area => {
    const [at, height] = [poses.get(item) ?? item, tall(f, item.size, lookOf(els.get(item)!, item.id).ratio)];
    return { left: at.x - item.size / 2, top: at.y - height / 2, width: item.size, height: floats(item, f) ? dry(height, item.size) : height, air: homeOf(dinoOf(item)) === 'air' };
  };

  /** Whose tools they are, and where they stand. */
  let toolsAt: { of: SceneItem; left: number; top: number } | undefined;
  /** The tools stand where they hide the least: beside the chosen animal, the food, the lines of words and the way back, and off the others. */
  const clearTools = (): void => {
    if (!selected || !els.has(selected)) return;
    const [f, s] = [frame(), stage.getBoundingClientRect()];
    const px = (b: Area): Area => ({ left: f.left + b.left * f.worldWidth, top: f.top + b.top * f.worldHeight, width: b.width * f.worldWidth, height: b.height * f.worldHeight });
    const on = (r: DOMRect): Area => ({ left: r.left - s.left, top: r.top - s.top, width: r.width, height: r.height });
    Object.assign(tools.style, { left: '', top: '' });
    const home = on(tools.getBoundingClientRect());
    const others = [...els.keys()].filter((i) => i !== selected).map((i) => px(boxOf(f, i)));
    const words = [{ left: 0, top: 68, width: s.width, height: 42 }, { left: 0, top: s.height - 68, width: s.width, height: 68 }];
    const at = toolSpot(s.width, s.height, home, home, px(boxOf(f, selected)), others, [on(view.querySelector('.foods')!.getBoundingClientRect()), ...words], toolsAt?.of === selected ? toolsAt : undefined);
    toolsAt = { of: selected, left: at.left, top: at.top };
    Object.assign(tools.style, { left: `${stage.offsetLeft + at.left + home.width / 2}px`, top: `${stage.offsetTop + at.top}px` });
  };

  /** The animal under a finger: by what is seen of it, the one in front first, and only then by what is near. */
  const under = (x: number, y: number): SceneItem | undefined => {
    const front = [...els].filter(([, el]) => el.isConnected && el.naturalWidth).reverse().sort(([, a], [, b]) => Number(b.style.zIndex) - Number(a.style.zIndex));
    for (const slack of [1, undefined]) for (const [i, el] of front) if (onAnimal(el, x, y, { flip: poses.get(i)?.flip ?? i.flip, slack })) return i;
    return undefined;
  };

  const add = (item: SceneItem): void => {
    const el = document.createElement('img');
    el.className = 'item';
    showArt(el, item.id, item.mine);
    el.alt = `${item.mine ? `${t(l, 'my')} ` : ''}${ctx.open.find((d) => d.id === item.id)!.name}`;
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.draggable = false;
    els.set(item, el);
    place(el, item);
    drag(el, item);
    wear(el, dinoOf(item), ctx.charms(item.id), () => lookOf(el, item.id));
    animals.append(el);
    const loaded = (then: () => void): void => { if (el.complete && el.naturalWidth) then(); else el.addEventListener('load', then, { once: true }); };
    if (raise.delete(item)) loaded(() => {
      if (!el.isConnected) return;
      const [f, y] = [frame(), item.y];
      if (f.top < 0 && homeOf(dinoOf(item)) === 'ground') item.y = Math.min(y, floorOf(item, f));
      Object.assign(item, rest(item, f)); // saved before 2027-01-02 it may hang in the air or lie on land
      if (item.y !== y) meant.set(item, { y, shown: item.y });
      place(el, item, f);
    });
    if (!item.unfitted) return;
    const land = (): void => {
      if (!el.isConnected || !item.unfitted) return;
      delete item.unfitted;
      const f = frame();
      const ratio = el.naturalHeight / el.naturalWidth;
      if (!settled.delete(item)) {
        const others = [...els].filter(([i]) => i !== item && scene.items.includes(i)).map(([i, e]) => ({ x: poses.get(i)?.x ?? i.x, y: i.y, size: i.size, ratio: lookOf(e, i.id).ratio, home: homeOf(dinoOf(i)) }));
        Object.assign(item, berth(f, scene.bg, { home: homeOf(dinoOf(item)), size: item.size, ratio }, others, Math.random, item === lead));
        if (item !== lead) standInLine(item, f);
        if (homeOf(dinoOf(item)) === 'water') stepAside(item, f);
        const [walk, p] = [strolls.get(item), poses.get(item)];
        if (p) p.y = item.y;
        if (walk?.to !== undefined) walk.to = item.x; // a guest, on its way in
      } else {
        Object.assign(item, fitAcross(f, item));
        Object.assign(item, fitNew(f, item, ratio));
        settle(item, f);
      }
      place(el, item);
      clearTools();
      ctx.save();
    };
    loaded(land);
  };
  /** Put in place on another screen: to be lifted if this one cuts their feet off. */
  const raise = new Set<SceneItem>(scene.items);
  /** Where those stood, for when the screen turns back. */
  const meant = new WeakMap<SceneItem, { y: number; shown: number }>();

  /** A swimmer has come: where it is crowded the others swim a little to the side. */
  const stepAside = (item: SceneItem, f: StageFrame): void => {
    const sea = here().filter((i) => els.has(i) && !held.has(i) && (i === item || floats(i, f)));
    makeRoom(f, scene.bg, sea.map((i) => ({ ...boxOf(f, i), left: i.x - i.size / 2 })), here().filter((i) => els.has(i) && !sea.includes(i)).map((i) => boxOf(f, i))).forEach((x, n) => {
      const i = sea[n]!;
      if (Math.abs(x - i.x) < 1e-6) return;
      if (i !== item && !calm() && !meals.some((m) => m.eater === i)) {
        poseOf(i);
        strolls.set(i, { rest: 0, to: x, home: true, speed: 0.0002, t: 0 });
      }
      i.x = x;
    });
  };

  /** Behind those whose feet are nearer, and those in the air: one further off must not cover them. */
  const standInLine = (item: SceneItem, f: StageFrame): void => {
    const feet = (i: SceneItem): number => {
      const [home, high] = [homeOf(dinoOf(i)), tall(f, i.size, ratioOf(i))];
      return home === 'air' ? Infinity : i.y - high / 2 + (home === 'water' ? dry(high, i.size) : high);
    };
    const before = scene.items.find((i) => i !== item && els.has(i) && feet(i) > feet(item));
    if (!before) return;
    scene.items.splice(scene.items.indexOf(item), 1);
    scene.items.splice(scene.items.indexOf(before), 0, item);
    els.get(before)!.before(els.get(item)!);
  };

  /** `up`: in the sky, when it is about an animal that just landed at the front. */
  const note = (text: string, up = false): void => {
    eatNote.textContent = text;
    eatNote.classList.toggle('up', up);
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { eatNote.textContent = ''; }, 2500);
  };

  const status = (): void => {
    if (left) {
      const { item, at, by } = left;
      left = undefined;
      note(`${dinoOf(item).name} ${t(l, 'wentOff')}`, true);
      offer(item, () => {
        const i = scene.items.indexOf(by);
        if (i >= 0) scene.items.splice(i, 1);
        if (selected === by) selected = null;
        scene.items.splice(at, 0, item);
      });
    }
    stage.classList.toggle('empty-stage', scene.items.length === 0);
    tools.classList.toggle('on', selected !== null);
    clearTools();
    // aria-disabled, not disabled: the button that gave the last food keeps the keyboard's focus.
    view.querySelectorAll('[data-food]').forEach((b) => b.setAttribute('aria-disabled', String(meals.length >= MAX_FOOD)));
    view.querySelectorAll<HTMLButtonElement>('button[data-bg]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.bg === scene.bg)),
    );
  };

  /** The keyboard's buttons lie over their part of the painting, as much of it as this screen shows. */
  const fitSpots = (): void => {
    const f = frame();
    const { peak, sky, water } = LANDS[scene.bg];
    const boxes = { peak, sky, water };
    view.querySelectorAll<HTMLElement>('[data-spot]').forEach((b) => {
      const [x0, y0, x1, y1] = boxes[b.dataset.spot as keyof typeof boxes];
      const [from, to] = [keepInView(f, x0, y0), keepInView(f, x1, y1)];
      b.style.translate = `${f.left + from.x * f.worldWidth}px ${f.top + from.y * f.worldHeight}px`;
      b.style.width = `${(to.x - from.x) * f.worldWidth}px`;
      b.style.height = `${Math.max(44, (to.y - from.y) * f.worldHeight)}px`;
    });
  };

  const sized = (item: SceneItem, size: number, f = frame()): number => clamp(size, Math.min(item.size, Math.max(MIN_SIZE, LEAST / f.worldWidth)), MAX_SIZE);

  const letGo = (): void => {
    const item = selected;
    const el = item && els.get(item);
    selected = null;
    if (el) place(el, item);
    status();
  };

  const draw = (): void => {
    const hadFocus = animals.contains(document.activeElement); // the animals are drawn anew: keep the keyboard on the chosen one
    stage.dataset.bg = scene.bg;
    animals.innerHTML = `<img class="bg" src="img/bg-${scene.bg}.webp" alt="">`;
    animals.append(land.back);
    fitSpots();
    els.clear();
    held.clear(); // the animal under the finger is a new element now
    for (const item of shownItems(scene.items, ctx.open)) {
      add(item);
      if (hadFocus && item === selected) els.get(item)!.focus({ preventScroll: true });
    }
    for (const m of meals) {
      if (!m.wet) Object.assign(m, onGround(m.x, m.y));
      animals.append(m.el);
    }
    status();
  };

  const foodWidth = (f: StageFrame): number => Math.max(40, 0.09 * f.worldWidth);
  /** The nearest place food can lie: on the ground, not in the sky, and whole inside what this screen shows. */
  const onGround = (x: number, y: number): { x: number; y: number } => {
    const f = frame();
    const side = foodWidth(f) / 2 / f.worldWidth;
    const left = -f.left / f.worldWidth + side;
    return { x: clamp(x, left, 1 - left), y: clamp(y, 0.62, floor(f)) };
  };
  const placeFood = (m: Meal, f: StageFrame, mouth?: { x: number; y: number }): void => {
    const w = foodWidth(f);
    // At the mouth it is drawn around its middle, on the ground it stands on its lower edge.
    const lying = m.y - (w * lookOf(m.el).ratio) / 2 / f.worldHeight;
    const up = mouth ? Math.min(1, (m.t - m.bites0 * BITE_MS) / 250) : 0;
    const x = m.x + ((mouth?.x ?? 0) - m.x) * up;
    const y = lying + ((mouth?.y ?? 0) - lying) * up;
    m.el.style.width = `${w}px`;
    m.el.style.translate = `${f.left + x * f.worldWidth}px ${f.top + y * f.worldHeight}px`;
    m.el.style.scale = String(1 - 0.28 * m.bites);
  };

  /** Where the animal stands to eat: on the side it would rather come from, unless its body would not fit there. */
  const goal = (m: Meal, item: SceneItem, f: StageFrame): { x: number; y: number; flip: boolean; off: number } => {
    const h = (foodWidth(f) * lookOf(m.el).ratio) / f.worldHeight;
    const at = (flip: boolean) => {
      const p = standAt(f, { x: m.x, y: m.y, h }, item.size, lookOf(els.get(item)!, item.id), flip, homeOf(dinoOf(item)) !== 'ground');
      const x = keepInView(f, p.x, 0).x;
      return { x, y: clamp(p.y, 0, 1), flip, off: Math.abs(x - p.x) };
    };
    const [first, other] = [at(m.prefer), at(!m.prefer)];
    return other.off < first.off ? other : first;
  };

  /** The child takes over: the animal stays where it is now, and what is left of its food waits for the next one. */
  const stop = (item: SceneItem): void => {
    delete item.unfitted;
    delete item.guest;
    strolls.delete(item);
    const p = poses.get(item);
    if (p) Object.assign(item, keepInView(frame(), p.x, p.y), { flip: p.flip });
    poses.delete(item);
    for (const m of meals.filter((x) => x.eater === item)) {
      if (m.bites === BITES) clear(m); // eaten up: nothing left to come back for
      else { m.eater = undefined; m.eating = false; }
    }
  };

  let told = -TELL_MS;
  const send = (m: Meal, item: SceneItem, f: StageFrame, walksIn?: { x: number; flip: boolean }): void => {
    const from = walksIn ?? poses.get(item) ?? item; // one that strolls starts from where it is seen
    strolls.delete(item);
    fed.set(item, performance.now());
    if (item === selected) treated = item;
    m.eater = item;
    m.guest = !!walksIn;
    m.t = 0;
    m.until = undefined;
    m.el.classList.remove('going');
    if (!walksIn) m.prefer = from.x < m.x;
    const to = goal(m, item, f);
    const p: Pose = { x: from.x, y: poses.get(item)?.y ?? item.y, flip: from.flip, tilt: 0, lift: 0 };
    // A step or two back is taken looking at the food, a real walk looking ahead.
    m.ahead = Math.abs(to.x - p.x) > item.size / 2 ? to.x > p.x : to.flip;
    const far = Math.hypot(to.x - p.x, to.y - p.y);
    m.speed = calm() ? 1e9 : far / clamp(far / 0.0003, 600, 2200);
    // One that comes from another time says so: what it eats is seen.
    const line = walksIn && belongs(dinoOf(item)) ? `from-${dinoOf(item).period}` : !(m.food === 'meat' && NOT_MEAT.has(item.id)) && `eats-${m.food}`;
    if (line && ctx.tell(item.id, line)) told = performance.now();
    p.flip = m.ahead;
    poses.set(item, p);
  };

  /** It sniffs, shakes its head, and thinks of what it would rather have. */
  const refuse = (m: Meal, item: SceneItem, f: StageFrame): void => {
    m.sniffer = item;
    m.sniffed = SNIFF_MS;
    const [d, el] = [dinoOf(item), els.get(item)!];
    note(`${d.name} ${t(l, 'eatsNot')} ${t(l, WORD[m.food])}`);
    ctx.tell(d.id, `eats-not-${m.food}`);
    if (!calm()) {
      const p = poseOf(item);
      Object.assign(p, { flip: m.x > p.x, tilt: 0, lift: 0 });
      strolls.set(item, { rest: SNIFF_MS + 600, speed: 0, t: 0 });
      place(el, item, f);
      // The pictures face left, and a turned one is turned after this.
      el.animate([
        { transform: 'none', easing: 'ease-out' }, { transform: 'translateX(-5%) rotate(-7deg)', offset: 0.18 }, { transform: 'translateX(-3%) rotate(-4deg)', offset: 0.27 }, { transform: 'translateX(-5%) rotate(-7deg)', offset: 0.36 }, { transform: 'none', offset: 0.5 },
        { transform: 'scaleX(.8) rotate(3deg)', offset: 0.58 }, { transform: 'scaleX(1.03) rotate(-2deg)', offset: 0.66 }, { transform: 'scaleX(.8) rotate(3deg)', offset: 0.74 }, { transform: 'scaleX(1.03) rotate(-2deg)', offset: 0.82 }, { transform: 'scaleX(.88)', offset: 0.9 }, { transform: 'none' },
      ], { duration: SNIFF_MS, composite: 'add' });
    }
    const wish = document.createElement('span');
    wish.className = 'wish';
    wish.innerHTML = `<img src="img/food/${FOODS.find((x) => eats(d, x))!}.webp" alt="">`;
    const [box, half] = [boxOf(f, item), 32];
    const [w, h] = [f.worldWidth + 2 * f.left, f.worldHeight + 2 * f.top];
    const right = poses.get(item)?.flip ?? item.flip;
    wish.classList.toggle('right', right);
    wish.style.translate = `${clamp(f.left + (box.left + box.width * (right ? 0.6 : 0.4)) * f.worldWidth, half + 4, w - half - 4)}px ${clamp(f.top + box.top * f.worldHeight - half - 8, half + 4, h - half)}px`;
    stage.append(wish);
    setTimeout(() => wish.remove(), SNIFF_MS + 500);
  };

  /** Whose turn it is: the one the child has chosen, once, and then the one that has waited longest. */
  const nextEater = (food: Food, at: { x: number; y: number }, among: readonly SceneItem[], busy: ReadonlySet<SceneItem>): SceneItem | undefined =>
    selected && selected !== treated && among.includes(selected) && !busy.has(selected) && eats(dinoOf(selected), food) ? selected
    : pickEater(among, busy, food, at, ctx.open, (i) => poses.get(i) ?? i, (i) => fed.get(i) ?? 0);

  /** A sea animal eats where it swims: its food rolls into the water. */
  const intoWater = (m: Meal, f: StageFrame): void => {
    const from = m.el.style.translate;
    Object.assign(m, { x: inWater(f, scene.bg, m.x, 0), y: LANDS[scene.bg].swim[1], wet: true });
    placeFood(m, f);
    if (!calm()) m.el.animate([{ translate: from }, { translate: m.el.style.translate }], { duration: 450, easing: 'ease-in' });
  };

  /** Finds the food an eater: one that is here, or else one of the child's own animals from outside the picture. */
  const seat = (m: Meal, f: StageFrame, now: number): void => {
    const here = shownItems(scene.items, ctx.open).filter((i) => els.get(i)?.isConnected);
    const busy = new Set([...meals.map((x) => x.eater), ...held].filter((i) => i !== undefined));
    const wanted = m.wanted && here.includes(m.wanted) ? m.wanted : undefined;
    if (wanted && busy.has(wanted)) return; // given to that one: nobody else takes it meanwhile
    const eater = wanted ?? nextEater(m.food, m, here, busy);
    if (eater) {
      if (homeOf(dinoOf(eater)) === 'water' && !m.wet) intoWater(m, f);
      return send(m, eater, f);
    }
    if (here.some((i) => eats(dinoOf(i), m.food))) return; // busy: the food waits for one of them
    const far = (i: SceneItem): number => Math.hypot(i.x - m.x, i.y - m.y);
    const near = here.filter((i) => !busy.has(i)).sort((a, b) => far(a) - far(b))[0];
    if (near && !m.sniffer) return refuse(m, near, f);
    // An animal whose picture never came has no button in the tray either.
    const d = pickNewcomer(ctx.open.filter((x) => view.querySelector(`[data-add="${x.id}"]`)), m.food, scene.bg, Math.random);
    if (d) {
      const item: SceneItem = { id: d.id, x: m.x, y: 0.7, size: scaled(f, ownSize(f, d.lengthM), depthAt(f, scene.bg, f.top + m.y * f.worldHeight)), flip: false, unfitted: true, ...(ctx.painted.has(d.id) && { mine: true as const }) };
      if (homeOf(d) === 'water') intoWater(m, f);
      come(item);
      settled.add(item);
      add(item);
      for (const [i, e] of els) place(e, i, f);
      m.prefer = m.x > 0.5;
      // It comes from the side its body will stand on: one after another from the right and the left, never in a heap.
      const { flip } = goal(m, item, f);
      const edge = -f.left / f.worldWidth;
      send(m, item, f, { x: flip ? edge - item.size / 2 : 1 - edge + item.size / 2, flip });
      status();
      place(els.get(item)!, item, f);
      return;
    }
    if (m.until !== undefined) return;
    m.until = now + 4000;
  };

  const clear = (m: Meal): void => {
    meals = meals.filter((x) => x !== m);
    m.el.remove();
    status();
  };

  /** Rocks on its feet, or glides. */
  const gait = (item: SceneItem, t: number, much = 1): Pick<Pose, 'tilt' | 'lift'> =>
    homeOf(dinoOf(item)) !== 'ground' ? { tilt: 0, lift: 3 * much * Math.sin(t / 260) } : { tilt: 3 * much * Math.sin(t / 75), lift: Math.abs(2 * much * Math.cos(t / 75)) };

  /** It came for the food: if that lay by the food buttons it walks out from under them. */
  const home = (item: SceneItem, f: StageFrame): void => {
    const { x } = fitAcross(f, item);
    if (x === item.x) return;
    if (!calm()) { poseOf(item); strolls.set(item, { rest: 0, to: x, home: true, speed: 0.0002, t: 0 }); }
    item.x = x;
  };

  /** One picture of one meal. */
  const serve = (m: Meal, f: StageFrame, dt: number, now: number): void => {
    if (m.eater && !(els.get(m.eater)?.isConnected && scene.items.includes(m.eater))) stop(m.eater);
    if (!meals.includes(m)) return;
    if (!m.eater && m.sniffed > 0 && (m.sniffed -= dt) <= 0) {
      const [who, el] = [m.sniffer!, els.get(m.sniffer!)];
      if (el) place(el, who, f);
    }
    if (!m.eater && m.sniffed <= 0) seat(m, f, now);
    const item = m.eater;
    if (!item) {
      placeFood(m, f);
      m.el.classList.toggle('going', m.until !== undefined && now > m.until - 400);
      if (m.until !== undefined && now > m.until) clear(m);
      return;
    }
    const el = els.get(item)!;
    const p = poses.get(item)!;
    const to = goal(m, item, f); // every time: the picture may load, or the screen turn, on the way
    const still = calm();
    if (m.guest) Object.assign(item, { x: to.x, y: to.y, flip: to.flip });
    m.t += dt;
    if (!m.eating) {
      Object.assign(p, stepTo(p, to, m.speed, dt), { flip: m.ahead });
      if (!still) Object.assign(p, gait(item, m.t));
      if (p.x === to.x && p.y === to.y) {
        m.eating = true;
        m.bites0 = m.bites;
        m.t = m.bites * BITE_MS;
        note(`${dinoOf(item).name} ${t(l, 'eats')} ${m.food === 'meat' && NOT_MEAT.has(item.id) ? { sv: 'små djur', en: 'small animals' }[l] : t(l, WORD[m.food])}`, feetOf(item) > floor(f) - 60 / f.worldHeight);
        ctx.save();
      }
      placeFood(m, f);
    } else {
      Object.assign(p, { x: to.x, y: to.y, flip: to.flip, tilt: 0, lift: 0 });
      if (m.bites < BITES && m.t >= 350 + m.bites * BITE_MS) {
        m.bites++;
        ctx.chime('munch');
        if (m.bites === BITES) {
          m.el.hidden = true;
          m.t = 0;
          const wait = told + TELL_MS - performance.now();
          const thank = (): void => { const now = els.get(item); if (now?.isConnected) ctx.roar(item.id, now); };
          if (wait > 0) setTimeout(thank, wait);
          else thank();
        }
      }
      if (m.bites < BITES) {
        if (!still) p.tilt = -4 * Math.sin(Math.PI * Math.min(1, Math.max(0, (m.t - m.bites0 * BITE_MS - 200) % BITE_MS) / 260));
        const mouth = mouthAt(f, to, item.size, lookOf(el, item.id));
        const top = -f.top / f.worldHeight + (0.03 * f.worldWidth) / f.worldHeight;
        const out = ((to.flip ? 0.3 : -0.3) * foodWidth(f)) / f.worldWidth; // in front of the snout, or it hides a small head
        placeFood(m, f, { x: mouth.x + out, y: Math.max(top, mouth.y) }); // a neck longer than the stage: the food stays in the picture
      } else {
        if (!still) p.lift = 9 * Math.abs(Math.sin((Math.PI * 2 * m.t) / HAPPY_MS));
        if (m.t >= HAPPY_MS) {
          const far = Math.hypot(item.x - p.x, item.y - p.y);
          if (still || m.guest) { poses.delete(item); if (m.guest) { settle(item, f); home(item, f); } }
          else strolls.set(item, { rest: 0, to: item.x, home: true, speed: far / clamp(far / 0.0002, 600, 3000), t: 0 }); // back to where the child put it
          clear(m);
          ctx.save();
        }
      }
    }
    place(el, item, f);
  };

  const poseOf = (item: SceneItem): Pose => {
    const p = poses.get(item) ?? { x: item.x, y: item.y, flip: item.flip, tilt: 0, lift: 0 };
    poses.set(item, p);
    return p;
  };

  /** One picture of the animals that have nothing else to do: a few steps, a stop, a few steps more. True while one of them walks. */
  const wander = (f: StageFrame, dt: number): boolean => {
    const eating = new Set(meals.map((m) => m.eater));
    const free = [...els].filter(([i, el]) => el.isConnected && !held.has(i) && (i !== selected || !!strolls.get(i)?.home) && !eating.has(i) && !i.unfitted);
    let walking = free.filter(([i]) => strolls.get(i)?.to !== undefined).length;
    for (const [item, el] of free) {
      const s = strolls.get(item) ?? { rest: 400 + Math.random() * 3000, speed: 0, t: 0 };
      strolls.set(item, s);
      const p = poses.get(item);
      if (s.to === undefined) {
        if ((s.rest -= dt) > 0 || idle > REST_MS || walking >= Math.ceil(els.size / 2)) continue;
        walking++;
        // In a crowd only a step or two, and never to where it would stand in front of somebody when there is a better place.
        const step = (): number => {
          const to = strollTo(f, item, p?.x ?? item.x, Math.random);
          return item.x + ((floats(item, f) ? inWater(f, scene.bg, to, item.size) : to) - item.x) * Math.min(1, 4 / els.size);
        };
        const box = boxOf(f, item);
        const others = free.filter(([i]) => i !== item).map(([i]) => boxOf(f, i));
        const { spot: to } = freest(step, (x) => ({ ...box, left: x - item.size / 2 }), others, 8, () => 0, inTheWay);
        Object.assign(s, { to, speed: 0.00004 + Math.random() * 0.00004, t: 0 });
      }
      const to = { x: s.to!, y: item.y };
      const now = p ?? poseOf(item);
      s.t += dt;
      now.flip = to.x === now.x ? now.flip : to.x > now.x;
      Object.assign(now, stepTo({ x: now.x, y: now.y }, to, s.speed, dt));
      Object.assign(now, gait(item, s.t * 0.6, Math.min(1, Math.abs(to.x - now.x) / 0.01))); // comes to rest, no jerk
      if (now.x === to.x && now.y === to.y) Object.assign(s, { to: undefined, home: undefined, rest: 1500 + Math.random() * 4000 });
      place(el, item, f);
    }
    return walking > 0;
  };

  let noteTimer: ReturnType<typeof setTimeout> | undefined;
  let last = 0;
  let running = false;
  // Milliseconds since the last touch or key, and whether it was a key.
  let idle = 0;
  let keyed = false;
  /** Runs while there is food in the scene or something happens in the landscape, or until the animals have come to rest after the last touch. */
  const tick = (now: number): void => {
    const dt = last ? Math.min(50, now - last) : 0;
    last = now;
    idle = held.size ? 0 : idle + dt;
    const f = frame();
    if (stage.isConnected && !f.worldWidth) return void requestAnimationFrame(tick); // no stage while the page is printed: nobody can be anywhere on it
    if (stage.isConnected) for (const m of [...meals]) serve(m, f, dt, now);
    // Motion switched off while they walk: back home, not halfway through a step.
    if (calm()) for (const i of strolls.keys()) {
      strolls.delete(i);
      poses.delete(i);
      const el = els.get(i);
      if (el) place(el, i, f);
    }
    const roam = stage.isConnected && !calm() && (wander(f, dt) || idle < REST_MS);
    const alive = stage.isConnected && land.step(scene.bg, f, dt, idle < REST_MS);
    if (!stage.isConnected || (!meals.length && !roam && !alive)) { last = 0; running = false; return; }
    // Let go of, so it can stroll as well. The keyboard keeps its animal: the arrows and the tools work on the chosen one.
    if (roam && selected && !keyed && idle > LET_GO_MS) letGo();
    requestAnimationFrame(tick);
  };
  const wake = (alive = false): void => {
    if (running || (!meals.length && !alive && calm())) return;
    running = true;
    requestAnimationFrame(tick);
  };
  const touched = (key: boolean): void => {
    idle = 0;
    keyed = key;
    help();
    wake();
  };

  const knows = (tip: Tip): void => { if (!ctx.tips.includes(tip)) ctx.tips.push(tip); };
  let tipTimer: ReturnType<typeof setTimeout> | undefined;
  let tipHand: HTMLElement | undefined;
  /** For a child who does nothing: a hand drags an animal out of the tray, and later food to an animal. Once each, and gone at the first touch. */
  const help = (): void => {
    clearTimeout(tipTimer);
    tipHand?.remove();
    const eater = here().find((i) => homeOf(dinoOf(i)) === 'ground');
    const tip = !ctx.tips.includes('place') && !fresh ? 'place' : !ctx.tips.includes('feed') && eater ? 'feed' : undefined;
    if (!tip) return;
    tipTimer = setTimeout(() => {
      if (!stage.isConnected || meals.length) return;
      const button = view.querySelector(tip === 'place' ? '[data-add]:not([hidden])' : `[data-food="${FOODS.find((food) => eats(dinoOf(eater!), food))!}"]`)!;
      const [f, r, b] = [frame(), stage.getBoundingClientRect(), button.getBoundingClientRect()];
      const [x, y] = [b.left + b.width / 2, b.top + b.height / 2];
      const to = tip === 'place' ? { x: 0.5, y: floor(f) - 0.12 } : mouthAt(f, poses.get(eater!) ?? eater!, eater!.size, lookOf(els.get(eater!)!, eater!.id));
      const hand = tipHand = document.createElement('span');
      hand.className = 'tip';
      hand.setAttribute('aria-hidden', 'true');
      hand.append(button.querySelector('img')!.cloneNode());
      hand.insertAdjacentHTML('beforeend', icon('hand'));
      hand.style.translate = `${x}px ${y}px`;
      view.querySelector('.scene')!.append(hand);
      note(t(l, tip === 'place' ? 'dragOut' : 'feedIt'), true);
      ctx.say(tip);
      knows(tip);
      ctx.save();
      const [from, there] = [`${x}px ${y}px`, `${r.left + f.left + to.x * f.worldWidth}px ${r.top + f.top + to.y * f.worldHeight}px`];
      hand.animate(calm() ? [{ opacity: 1 }, { opacity: 1 }] : [{ translate: from, opacity: 0 }, { translate: from, opacity: 1, offset: 0.12 }, { translate: from, scale: 0.9, offset: 0.25, easing: 'ease-in-out' }, { translate: there, scale: 0.9, offset: 0.75 }, { translate: there, offset: 0.88, opacity: 1 }, { translate: there, opacity: 0 }], 2800).onfinish = help;
    }, tip === 'place' ? 1500 : 4000);
  };

  let given = 0;
  /** Food falls to clear ground near the front, where nobody hides it. Dropped on an animal it is for that one, and lands by its feet, under its mouth. */
  const give = (food: Food, at?: { x: number; y: number }, finger?: { clientX: number; clientY: number }): void => {
    if (meals.length >= MAX_FOOD) return;
    knows('feed');
    wakeSound();
    const f = frame();
    const shown = shownWidth(f);
    const low = floor(f) - 56 / f.worldHeight; // over the line that says who eats
    const here = scene.items.filter((i) => els.get(i)?.isConnected);
    // Beside them all but in somebody's box: the one whose middle is nearest.
    const off = (i: SceneItem): number => { const b = boxOf(f, i); return at ? Math.max(Math.abs(at.x - b.left - b.width / 2) / b.width, Math.abs(at.y - b.top - b.height / 2) / b.height) : 1; };
    // A fish goes into the water when it is the turn of one that swims, also when it is dropped on the ground and nobody there eats it.
    const turn = food !== 'fish' || (at && here.some((i) => eats(dinoOf(i), food) && !floats(i, f))) ? undefined : nextEater(food, at ?? { x: 0.5, y: low }, here, new Set(meals.flatMap((m) => [m.eater, m.wanted]).filter((i) => i !== undefined)));
    const swimmer = turn && floats(turn, f) ? turn : undefined;
    const to = (finger && under(finger.clientX, finger.clientY)) ?? here.filter((i) => off(i) < 0.5).sort((a, b) => off(a) - off(b))[0] ?? swimmer;
    const likes = to && eats(dinoOf(to), food);
    const pose = to && (poses.get(to) ?? to);
    const steps = [...[-0.08, 0.12, -0.2, 0.26, 0.02].map((_, i, all) => all[(i + given) % 5]!), -0.3, 0.34];
    const taken = [...here.map((i) => boxOf(f, i)), ...meals.map((m) => ({ left: m.x - 0.05 * shown, top: 0, width: 0.1 * shown, height: 2 }))];
    const wide = foodWidth(f) / f.worldWidth;
    const mouth = to && pose && mouthAt(f, pose, to.size, lookOf(els.get(to)!, to.id));
    const wet = !!likes && floats(to, f);
    const spot = wet ? { x: mouth!.x + (pose!.flip ? 0.4 : -0.4) * wide, y: mouth!.y + wide * 0.4 }
      : to && pose ? onGround(mouth!.x + (pose.flip ? 0.4 : -0.4) * wide, Math.min(low, pose.y + boxOf(f, to).height / 2))
      : at ? onGround(at.x, at.y) : clearest(steps.map((x) => onGround(0.5 + x * shown, low)), (s) => ({ left: s.x - wide / 2, top: s.y - wide, width: wide, height: wide }), taken);
    given++;
    const el = document.createElement('img');
    el.className = 'food';
    el.src = `img/food/${food}.webp`;
    el.alt = '';
    el.draggable = false;
    el.setAttribute('aria-hidden', 'true');
    const m: Meal = { food, ...spot, el, bites: 0, bites0: 0, prefer: false, ahead: false, speed: 0, eating: false, t: 0, sniffed: 0, wet, ...(likes && { wanted: to }) };
    placeFood(m, f);
    animals.append(el);
    if (!calm()) {
      const drop = (y: number): string => `translate(-50%, -50%) translateY(${y}%)`;
      el.animate([{ transform: drop(at ? -60 : -220), easing: 'ease-in' }, { transform: drop(0), offset: 0.55, easing: 'ease-out' }, { transform: drop(-28), offset: 0.78, easing: 'ease-in' }, { transform: drop(0) }], 420);
    }
    meals.push(m);
    if (to && !likes && !meals.some((x) => x.eater === to)) refuse(m, to, f);
    status();
    wake();
  };

  /** A new animal falls in from above and lands with a bounce. The last keyframe is place()'s own transform. */
  const dropIn = (item: SceneItem): void => {
    if (calm()) return;
    const el = els.get(item);
    if (!el) return;
    const s = item.flip ? -1 : 1;
    el.animate([
      { transform: `translate(-50%, -50%) translateY(-140%) scaleX(${s})`, easing: 'ease-in' },
      { transform: `translate(-50%, -50%) translateY(5%) scaleX(${s})`, offset: 0.65, easing: 'ease-out' },
      { transform: `translate(-50%, -50%) translateY(-2.5%) scaleX(${s})`, offset: 0.82 },
      { transform: `translate(-50%, -50%) scaleX(${s})` },
    ], 600);
  };

  /** The prize arrives, and roars as it lands. */
  const arrive = (item: SceneItem): void => {
    dropIn(item);
    setTimeout(() => { const el = stage.isConnected && els.get(item); if (el) ctx.roar(item.id, el, true); }, 600);
  };

  let gazes: ReturnType<typeof setTimeout>[] = [];
  /** Something happens at a place: the animals turn to it, nearest first, with a small hop. `roarer` is the one it comes from. */
  const stir = (at: { x: number; y: number }, turn: boolean, roarer?: SceneItem): void => {
    gazes.forEach(clearTimeout);
    gazes = [];
    if (calm()) return;
    const others = [...els.keys()].filter((i) => i !== roarer && !i.unfitted).map((i) => ({ i, x: poses.get(i)?.x ?? i.x, y: i.y }));
    gazes = onlookers(others, at).map(({ who: { i }, delay }) => setTimeout(() => {
      const el = els.get(i);
      if (!stage.isConnected || !el?.isConnected || (roarer && !els.has(roarer)) || held.has(i) || meals.some((m) => m.eater === i)) return;
      const p = poseOf(i);
      if (turn && at.x !== p.x) p.flip = at.x > p.x;
      // One still on its way in from outside the picture only hops: it must not stop out there.
      if (Math.abs(p.x - i.x) <= ROAM + 1e-9) {
        Object.assign(p, { tilt: 0, lift: 0 });
        strolls.set(i, { rest: 1500 + Math.random() * 2500, speed: 0, t: 0 });
      }
      place(el, i);
      el.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-9%)', easing: 'ease-in' }, { transform: 'none' }], { duration: 320, composite: 'add' });
    }, delay));
  };
  /** The child says hello: the animal roars, and the others look. */
  const hail = (item: SceneItem): void => {
    const roarer = els.get(item);
    if (!roarer) return; // taken away under the finger
    ctx.roar(item.id, roarer, true);
    stir(item, true, item);
  };

  let stirred = -STIR_MS;
  /** The landscape answers. `at` is where, as fractions of the scene. */
  const act = (spot: Spot, at: { x: number; y: number }): void => {
    const { top, lava } = LANDS[scene.bg];
    land.tap(scene.bg, spot, at);
    wake(true);
    if (spot === 'ground') return;
    ctx.chime(spot === 'peak' ? 'rumble' : spot === 'sky' ? 'rain' : 'splash');
    const line = spot === 'sky' ? 'raining' : spot === 'water' ? 'splash' : lava ? 'erupts' : 'rocksFall';
    note(t(l, line));
    // The mesa shakes. A little bigger while it does, so that no edge shows.
    if (spot === 'peak' && !lava && !calm()) {
      const jolts = [0, 1, -0.9, 0.7, -0.6, 0.4, -0.2, 0];
      animals.firstElementChild?.animate(jolts.map((j) => ({ transform: `scale(${1 + 0.012 * Math.min(1, Math.abs(j) * 2)}) translate(${0.4 * j}%, ${0.25 * j}%)` })), 700);
    }
    const now = performance.now();
    if (now - stirred < STIR_MS) return;
    stirred = now;
    ctx.say(line === 'rocksFall' ? 'rocks-fall' : line);
    stir(spot === 'peak' ? top : at, spot !== 'sky');
  };

  /** Puts one that is under a finger back where it stood: the finger was the first of two that pinch somebody else. */
  const backs = new WeakMap<SceneItem, () => void>();
  const grabs = new WeakMap<SceneItem, (e: PointerEvent) => void>();
  const drag = (el: HTMLElement, item: SceneItem): void => {
    let offX = 0;
    let offY = 0;
    let startX = 0;
    let startY = 0;
    let down = false;
    // Two fingers on the same animal: the last one steers, or it jumps between them.
    let finger = -1;
    let moved = false;
    /** Where it stood, for when it is not to be moved after all. */
    let stood = { x: 0, y: 0 };
    /** Over the tray: it follows the finger there, to be put back. */
    let ghost: HTMLElement | undefined;
    const noGhost = (): void => { ghost?.remove(); ghost = undefined; el.style.opacity = ''; };
    // Without a pointer: Enter picks the animal and makes it roar, as a tap does.
    el.addEventListener('keydown', (e) => {
      if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      if (!meals.some((m) => m.eater === item)) stop(item); // it stays where it is seen, and one that eats goes on eating
      selected = item;
      ctx.save();
      draw();
      treated = null;
      hail(item);
    });
    // The press may land in the empty part of this picture, on an animal behind it.
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      grabs.get(under(e.clientX, e.clientY) ?? item)?.(e);
    });
    grabs.set(item, (e) => {
      down = true;
      stop(item);
      place(el, item);
      held.add(item);
      el.classList.remove('afloat');
      finger = e.pointerId;
      moved = false;
      stood = { x: item.x, y: item.y };
      startX = e.clientX;
      startY = e.clientY;
      selected = item;
      treated = null;
      const r = stage.getBoundingClientRect();
      const f = frame();
      offX = e.clientX - (r.left + f.left + item.x * f.worldWidth);
      offY = e.clientY - (r.top + f.top + item.y * f.worldHeight);
      try { el.setPointerCapture(e.pointerId); } catch { /* capture is nice-to-have */ }
      els.forEach((e, i) => place(e, i, f));
      tools.classList.add('on');
      clearTools(); // off this one at once
    });
    el.addEventListener('pointermove', (e) => {
      if (!down || e.pointerId !== finger || pinched) return;
      // A hand that shakes a little is still tapping: without this, a tap rarely roars.
      if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) <= 5) return;
      moved = true;
      const r = stage.getBoundingClientRect();
      const f = frame();
      if (!within(e, shelf)) noGhost();
      else if (!ghost) {
        ghost = ghostOf(el, Math.min(item.size * f.worldWidth, 150));
        el.style.opacity = '0';
        view.querySelector('.scene')!.append(ghost);
      }
      if (ghost) ghost.style.translate = `${e.clientX}px ${e.clientY}px`;
      Object.assign(item, keepInView(f, (e.clientX - offX - r.left - f.left) / f.worldWidth, (e.clientY - offY - r.top - f.top) / f.worldHeight));
      place(el, item);
    });
    const up = (e: PointerEvent): void => {
      if (!down || e.pointerId !== finger) return;
      down = false;
      held.delete(item);
      if (ghost) {
        noGhost();
        Object.assign(item, stood);
        if (e.type === 'pointerup') return takeAway(item);
      }
      settle(item);
      clearTools();
      ctx.save();
    };
    el.addEventListener('pointerup', (e) => { if (down && !moved && e.pointerId === finger && !pinched) hail(item); });
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    backs.set(item, () => { if (!down) return; noGhost(); Object.assign(item, stood); held.delete(item); place(el, item); });
  };

  // Two fingers make an animal larger or smaller: the chosen one, also in a crowd where they land on others, or else the one nearest to them.
  const fingers = new Map<number, { x: number; y: number }>();
  let pinch: { item: SceneItem; size: number; apart: number } | undefined;
  /** Until all fingers are gone: the one that is left neither drags nor pats. */
  let pinched: SceneItem | undefined;
  /** When the first finger came, and who was chosen then: it may have landed on somebody else. */
  let first: { item: SceneItem | null; at: number; x: number; y: number } | undefined;
  const two = (): [{ x: number; y: number }, { x: number; y: number }] => [...fingers.values()] as [{ x: number; y: number }, { x: number; y: number }];
  const apart = (): number => { const [a, b] = two(); return Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)); };
  stage.addEventListener('pointerdown', (e) => {
    if (e.isPrimary) { fingers.clear(); pinch = pinched = undefined; }
    if (e.pointerType !== 'touch' || (e.target as Element).closest('.foods, .undo-note')) return;
    if (e.isPrimary) first = { item: selected, at: performance.now(), x: e.clientX, y: e.clientY };
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinched) return e.stopPropagation(); // a third finger
    if (fingers.size !== 2 || held.size > 1 || !first) return;
    const [one] = held;
    const [a, b] = two();
    const hit = under(e.clientX, e.clientY);
    const dragging = !!one && performance.now() - first.at > PINCH_MS && Math.hypot(a.x - first.x, a.y - first.y) > 5;
    if (dragging && hit && hit !== one) return;
    const all = [...els.keys()];
    const [f, r] = [frame(), stage.getBoundingClientRect()];
    const boxes = all.map((i) => { const b = boxOf(f, i); return { left: r.left + f.left + b.left * f.worldWidth, top: r.top + f.top + b.top * f.worldHeight, width: b.width * f.worldWidth, height: b.height * f.worldHeight }; });
    const [x, y] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
    const chosen = dragging ? one : first.item;
    const item = all[pinchOf(boxes, x, y, chosen ? all.indexOf(chosen) : -1, all.indexOf(under(x, y)!))];
    if (!item) return;
    e.stopPropagation();
    if (one !== item) { if (one) backs.get(one)?.(); stop(item); }
    selected = pinched = item;
    pinch = { item, size: item.size, apart: apart() };
    for (const i of one ? [one, item] : [item]) place(els.get(i)!, i);
    status();
  }, true);
  stage.addEventListener('pointermove', (e) => {
    const at = fingers.get(e.pointerId);
    if (at) Object.assign(at, { x: e.clientX, y: e.clientY });
    if (!at || !pinch || !els.has(pinch.item)) return;
    const f = frame();
    resize(pinch.item, sized(pinch.item, (pinch.size * apart()) / pinch.apart, f), f);
    place(els.get(pinch.item)!, pinch.item, f);
  }, true);
  for (const type of ['pointerup', 'pointercancel'] as const) stage.addEventListener(type, (e) => {
    if (fingers.delete(e.pointerId) && pinch) { pinch = undefined; clearTools(); ctx.save(); }
  }, true);

  stage.addEventListener('pointerdown', (e) => {
    letGo(); // no draw(): an animal in the other hand, or in the air, stays as it is
    const r = stage.getBoundingClientRect();
    const f = frame();
    const at = { x: (e.clientX - r.left - f.left) / f.worldWidth, y: (e.clientY - r.top - f.top) / f.worldHeight };
    act(spotAt(scene.bg, at.x, at.y), at);
  });
  stage.addEventListener('pointerup', wakeSound); // a phone lets sound start when the finger lifts, not when it lands
  view.querySelectorAll<HTMLElement>('[data-spot]').forEach((b) => b.addEventListener('click', () => {
    const spot = b.dataset.spot as (typeof SPOTS)[number];
    const [x0, y0, x1, y1] = LANDS[scene.bg][spot];
    const [from, to] = [keepInView(frame(), x0, y0), keepInView(frame(), x1, y1)];
    act(spot, { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 });
  }));

  view.querySelectorAll<HTMLButtonElement>('button[data-bg]').forEach((b) =>
    b.addEventListener('click', () => {
      const [f, was, to] = [frame(), scene.bg, b.dataset.bg as Period];
      here().forEach(stop);
      scene.bg = to;
      sortTray();
      for (const i of here()) if (homeOf(dinoOf(i)) === 'water') { i.x = moor(f, was, to, i.x); Object.assign(i, rest(i, f)); }
      land.clear();
      ctx.hush();
      ctx.save();
      draw();
    }),
  );

  /** From another time than the landscape: the button of its own time calls once, and the line says it. */
  const belongs = (d: Dino): boolean => {
    if (d.period === scene.bg) return false;
    const b = view.querySelector<HTMLElement>(`button[data-bg="${d.period}"]`);
    b?.classList.add('belongs');
    setTimeout(() => b?.classList.remove('belongs'), 2400);
    const period = periodName(l, d.period);
    if (!eatNote.textContent) note(`${d.name} ${t(l, 'isFrom')} ${l === 'sv' ? period.toLowerCase() : period}`, homeOf(d) === 'ground');
    return true;
  };

  // A tap puts the animal on a free place. One dragged out of the tray stands where the finger lets go.
  view.querySelectorAll<HTMLButtonElement>('[data-add]').forEach((b) => {
    const d = ctx.open.find((x) => x.id === b.dataset.add);
    if (!d) return;
    const bring = (at?: { x: number; y: number }): void => {
      const f = frame();
      selected = { id: d.id, x: spread(), y: 0.7, size: ownSize(f, d.lengthM), flip: false, unfitted: true, ...('mine' in b.dataset && { mine: true as const }) };
      if (at) {
        const feet = f.top + (at.y + tall(f, selected.size, 0.6) / 2) * f.worldHeight;
        Object.assign(selected, at, { size: scaled(f, selected.size, homeOf(d) === 'ground' ? depthAt(f, scene.bg, feet) : 0.8) });
        settled.add(selected);
      }
      come(selected);
      knows('place');
      ctx.save();
      draw();
      if (!at) dropIn(selected);
      if (!belongs(d) || !ctx.tell(d.id, `from-${d.period}`)) ctx.sayName(d.id);
    };
    let from: PointerEvent | undefined;
    let ghost: HTMLElement | undefined;
    let dragged = false;
    let scrolls = false; // the browser took the finger to scroll the tray, and sends only touches from then on
    const end = (): void => { ghost?.remove(); from = ghost = undefined; scrolls = false; };
    const within = (r: DOMRect, x: number, y: number): boolean => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    const move = (x: number, y: number): void => {
      if (!from) return;
      if (!ghost) {
        // Along the tray is scrolling, out of it is taking an animal.
        const [dx, dy] = [Math.abs(x - from.clientX), Math.abs(y - from.clientY)];
        const [out, on] = tray.scrollWidth > tray.clientWidth + 1 ? [dy, dx] : [dx, dy];
        if (within(tray.getBoundingClientRect(), x, y) && (scrolls || out < 10 || out < on)) return;
        ghost = ghostOf(b.querySelector('img')!, scaled(frame(), ownSize(frame(), d.lengthM), 0.9 * crowded(here().length + 1)) * frame().worldWidth);
        view.querySelector('.scene')!.append(ghost);
        dragged = true;
        if (!scrolls) try { b.setPointerCapture(from.pointerId); } catch { /* capture is nice-to-have */ }
      }
      ghost.style.translate = `${x}px ${y}px`;
    };
    const drop = (x: number, y: number): void => {
      const r = stage.getBoundingClientRect();
      const f = frame();
      if (ghost && within(r, x, y)) bring(keepInView(f, (x - r.left - f.left) / f.worldWidth, (y - r.top - f.top) / f.worldHeight));
      end();
    };
    b.addEventListener('pointerdown', (e) => {
      end();
      dragged = false;
      if (e.button) return;
      from = e;
      // A mouse leaves the small button at once. A finger is held by it anyway, and may still scroll.
      if (e.pointerType === 'mouse') try { b.setPointerCapture(e.pointerId); } catch { /* capture is nice-to-have */ }
    });
    b.addEventListener('pointermove', (e) => {
      if (e.pointerId !== from?.pointerId) return;
      move(e.clientX, e.clientY);
      if (ghost) e.stopPropagation(); // the tray lies still meanwhile
    });
    b.addEventListener('pointerup', (e) => { if (e.pointerId === from?.pointerId) drop(e.clientX, e.clientY); });
    b.addEventListener('pointercancel', (e) => { if (e.pointerType === 'touch' && from && !ghost) scrolls = true; else end(); });
    b.addEventListener('touchmove', (e) => { if (scrolls) move(e.targetTouches[0]!.clientX, e.targetTouches[0]!.clientY); }, { passive: true });
    b.addEventListener('touchend', (e) => { if (scrolls) drop(e.changedTouches[0]!.clientX, e.changedTouches[0]!.clientY); });
    b.addEventListener('touchcancel', () => { if (scrolls) end(); });
    b.addEventListener('click', (e) => { if (!dragged || e.detail === 0) bring(); }); // 0: the keyboard
  });

  // A tap is enough. A child who drags the food out drops it where the finger lets go.
  view.querySelector('.foods')!.addEventListener('pointerdown', (e) => e.stopPropagation()); // the stage would let go of the chosen animal
  view.querySelectorAll<HTMLButtonElement>('[data-food]').forEach((b) => {
    const food = b.dataset.food as Food;
    let from: PointerEvent | undefined;
    let ghost: HTMLElement | undefined;
    let dragged = false;
    const end = (): void => { ghost?.remove(); from = ghost = undefined; };
    b.addEventListener('pointerdown', (e) => {
      end();
      from = e;
      dragged = false;
      try { b.setPointerCapture(e.pointerId); } catch { /* capture is nice-to-have */ }
    });
    b.addEventListener('pointermove', (e) => {
      if (e.pointerId !== from?.pointerId || meals.length >= MAX_FOOD) return;
      if (!ghost && Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) <= 8) return;
      if (!ghost) {
        ghost = b.querySelector('img')!.cloneNode() as HTMLElement;
        ghost.className = 'food';
        ghost.style.width = `${foodWidth(frame())}px`;
        animals.parentElement!.append(ghost);
      }
      const r = stage.getBoundingClientRect();
      ghost.style.translate = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
    });
    b.addEventListener('pointerup', (e) => {
      if (e.pointerId !== from?.pointerId) return;
      const [r, home] = [stage.getBoundingClientRect(), b.getBoundingClientRect()];
      const inside = (box: DOMRect): boolean => e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
      dragged = ghost !== undefined && !inside(home); // a shaky tap ends where it began
      const f = frame();
      const low = (foodWidth(f) * 0.35) / f.worldHeight; // the finger holds its middle
      if (dragged && inside(r)) give(food, { x: (e.clientX - r.left - f.left) / f.worldWidth, y: (e.clientY - r.top - f.top) / f.worldHeight + low }, e);
      end();
    });
    b.addEventListener('pointercancel', end);
    b.addEventListener('click', (e) => { if (!dragged || e.detail === 0) give(food); }); // 0: the keyboard
  });

  // Held like the way into parent mode: a small child taps everything up here. A tap says how.
  const printBtn = view.querySelector<HTMLElement>('[data-print]')!;
  attachHold(
    printBtn,
    () => { delete printBtn.dataset.hint; ctx.print({ ...scene, items: shownItems(scene.items, ctx.open) }); },
    () => {
      printBtn.dataset.hint = t(l, 'holdPrint');
      setTimeout(() => delete printBtn.dataset.hint, 6000);
    },
  );

  /** By the red cross, the Delete key or back to the tray: the same way back from all of them. */
  const takeAway = (gone: SceneItem): void => {
    const [at, before] = [scene.items.indexOf(gone), here().length];
    scene.items.splice(at, 1);
    crowd(before);
    selected = null;
    offer(gone, () => {
      scene.items.splice(at, 0, gone);
      crowd(before - 1, gone);
      selected = gone;
    });
    ctx.save();
    draw();
    if (keyed) undoNote.focus({ preventScroll: true }); // the animal and its tools are gone: the way back is next
  };
  tools.addEventListener('click', (e) => {
    const tool = (e.target as Element).closest<HTMLElement>('[data-tool]')?.dataset.tool;
    if (!tool || !selected) return;
    stop(selected);
    if (tool === 'bigger' || tool === 'smaller') {
      resize(selected, sized(selected, selected.size * (tool === 'bigger' ? 1.2 : 1 / 1.2)));
      const index = scene.items.indexOf(selected);
      if (index !== -1) {
        scene.items.splice(index, 1);
        if (tool === 'bigger') scene.items.push(selected);
        else {
          // Smaller is further off, but never behind one that stands further off still.
          const feet = feetOf(selected);
          scene.items.splice(scene.items.map((i) => feetOf(i) < feet).lastIndexOf(true) + 1, 0, selected);
        }
      }
    }
    if (tool === 'flip') selected.flip = !selected.flip;
    if (tool === 'remove') return takeAway(selected);
    ctx.save();
    draw();
  });

  // Delete (Backspace on a Mac keyboard) does what the take-away button does; the arrows move it, as a drag would.
  const onKey = (e: KeyboardEvent): void => {
    if (!stage.isConnected) return document.removeEventListener('keydown', onKey);
    touched(true);
    if (!selected) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      tools.querySelector<HTMLElement>('[data-tool="remove"]')!.click();
    }
    const step = ARROWS[e.key];
    if (step) {
      e.preventDefault();
      stop(selected);
      Object.assign(selected, keepInView(frame(), selected.x + step[0], selected.y + step[1]));
      settle(selected);
      ctx.save();
      draw();
    }
  };
  document.addEventListener('keydown', onKey);
  view.querySelector('.scene')!.addEventListener('pointerdown', () => touched(false), true); // on the way down: the animals keep it to themselves

  const back = fresh as SceneItem | null;
  if (back) {
    // Placed while the phone was held the other way, it may stand outside what the screen shows now: start from the middle again.
    const seen = keepInView(frame(), back.x, back.y);
    if (seen.x !== back.x || seen.y !== back.y) { Object.assign(back, { x: 0.5, y: 0.7, unfitted: true }); }
    ctx.save();
  }
  // Nobody home: two of the child's own animals come in from the sides, and stay.
  if (deserted && ctx.visit) {
    const f = frame();
    const shown = shownWidth(f);
    pickGuests(ctx.open, scene.bg, coming, Math.random).forEach((d, i) => {
      if (scene.items.length >= MAX_SCENE_ITEMS) return; // hidden animals fill it: guests send nobody away
      const side = i ? 1 : -1;
      const item: SceneItem = { id: d.id, x: 0.5 + side * 0.27 * shown, y: 0.7, size: ownSize(f, d.lengthM), flip: side < 0, unfitted: true, guest: true, ...(ctx.painted.has(d.id) && { mine: true as const }) };
      come(item);
      if (calm()) return;
      poses.set(item, { x: 0.5 + side * (shown + item.size) / 2, y: item.y, flip: side < 0, tilt: 0, lift: 0 });
      strolls.set(item, { rest: 0, to: item.x, speed: 0.0002, t: 0 });
    });
    scene.items.sort((a, b) => b.size - a.size);
    ctx.save();
  }
  showStep();
  sortTray();
  draw();
  wake();
  help();
  if (fresh) { arrive(fresh); belongs(dinoOf(fresh)); }
  // Redraw rather than re-place by index: a picture that failed to load is removed, which would shift the indexes.
  // The first notification only repeats the size draw() already drew with, and would replace a dropping animal mid-bounce.
  let size = stage.getBoundingClientRect();
  const watch = new ResizeObserver(() => {
    // Fires once more when the scene leaves the page: the place to let go of everything.
    if (!stage.isConnected) {
      document.removeEventListener('keydown', onKey);
      gazes.forEach(clearTimeout);
      clearTimeout(tipTimer);
      ctx.hush();
      return watch.disconnect();
    }
    const r = stage.getBoundingClientRect();
    if (!r.width || (r.width === size.width && r.height === size.height)) return; // none while the page is printed
    size = r;
    for (const i of scene.items) {
      const was = meant.get(i);
      if (was && i.y === was.shown) i.y = was.y;
      meant.delete(i);
      raise.add(i);
    }
    draw();
  });
  watch.observe(stage);
}
