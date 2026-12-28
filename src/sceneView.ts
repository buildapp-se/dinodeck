import type { Dino, Lang, Period } from './dinos.ts';
import { dragScroll } from './dragScroll.ts';
import { MAX_SCENE_ITEMS, MAX_SIZE, MIN_SIZE, type Scene, type SceneItem } from './state.ts';
import { icon } from './icons.ts';
import { periodName, t } from './text.ts';

export interface SceneContext {
  lang: Lang;
  /** Only open cards can be placed: winning a card is what brings the animal here. */
  open: readonly Dino[];
  scene: Scene;
  selectId?: string;
  /** `selectId` is the child's own painting, sent here by Done in the paint view. */
  selectMine?: boolean;
  /** Animals the child has painted. */
  painted: ReadonlySet<string>;
  /** Image path per animal: the cute style swaps some (src/cute.ts). */
  art(id: string): string;
  /** Puts the child's painting of the animal in the picture. */
  showMine(img: HTMLImageElement, id: string): void;
  save(): void;
  /** The scene as a colouring page: the animals it shows, no locked ones. */
  print(scene: Scene): void;
  /** Two quick taps on a placed animal. */
  roar(id: string, el: HTMLElement): void;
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

/** Bigger animals start bigger, so a Diplodocus dwarfs a Velociraptor before anyone resizes anything. */
export const startSize = (d: Dino): number => clamp(0.12 + (d.lengthM / 35) * 0.5, MIN_SIZE, MAX_SIZE);

/** Only open animals stand in the scene. One placed while parent mode had every card open is hidden once that is off,
 *  and kept in the save, so it is back when the switch is (or the card is won). */
export const shownItems = (items: readonly SceneItem[], open: readonly Dino[]): SceneItem[] =>
  items.filter((i) => open.some((d) => d.id === i.id));

export function renderScene(view: HTMLElement, ctx: SceneContext): void {
  const { lang: l, scene } = ctx;
  let selected: SceneItem | null = null;
  // Set when an animal is placed right now: it drops in with a bounce instead of just appearing.
  let fresh: SceneItem | null = null;
  // The card just won. In a full scene it waits, address and all, until something is taken away.
  let prize = ctx.open.find((animal) => animal.id === ctx.selectId);
  // ponytail: hidden (locked) animals count towards the cap, since the save holds at most MAX_SCENE_ITEMS
  const full = (): boolean => scene.items.length >= MAX_SCENE_ITEMS;
  const placePrize = (): void => {
    // Painted once more: the copy already standing here shows the new painting, a second one would only be in the way.
    const here = ctx.selectMine && prize ? scene.items.find((i) => i.mine && i.id === prize!.id) : undefined;
    if (here) {
      selected = fresh = here;
      prize = undefined;
      scene.items.splice(scene.items.indexOf(here), 1);
      scene.items.push(here); // in front: a bigger animal may have hidden it
    }
    if (prize && full()) return;
    if (prize) {
      selected = { id: prize.id, x: 0.5, y: 0.7, size: startSize(prize), flip: false, ...(ctx.selectMine && { mine: true as const }) };
      fresh = selected;
      scene.items.push(selected);
      prize = undefined;
      ctx.save();
    }
    // Forget the id once it is placed, or Back, reload or a relaunch on this address adds another copy.
    if (ctx.selectId) history.replaceState(null, '', '#/scen');
  };
  placePrize();

  view.innerHTML = `
    <section class="scene">
      <div class="seg" role="group">
        ${PERIODS.map((p) => `<button type="button" data-bg="${p}"><img src="img/bg-${p}-thumb.webp" alt="" width="120" height="80">${periodName(l, p)}</button>`).join('')}
        <button type="button" class="print-btn" data-print aria-label="${t(l, 'printColour')}">${icon('print')}</button>
      </div>
      <div class="stage"></div>
      <div class="tools">
        <button type="button" data-tool="smaller" aria-label="${t(l, 'smaller')}">${icon('minus')}</button>
        <button type="button" data-tool="bigger" aria-label="${t(l, 'bigger')}">${icon('plus')}</button>
        <button type="button" data-tool="flip" aria-label="${t(l, 'turn')}">${icon('mirror')}</button>
        <button type="button" data-tool="remove" aria-label="${t(l, 'takeAway')}">${icon('close')}</button>
      </div>
      <p class="scene-full" role="status" hidden></p>
      <div class="tray">
        ${ctx.open.filter((d) => ctx.painted.has(d.id)).map((d) => `<button type="button" data-add="${d.id}" data-mine aria-label="${t(l, 'my')} ${d.name}"><img alt="" draggable="false"></button>`).join('')}
        ${ctx.open.map((d) => `<button type="button" data-add="${d.id}" aria-label="${d.name}"><img src="${ctx.art(d.id)}" alt="" draggable="false"></button>`).join('')}
      </div>
    </section>`;

  const stage = view.querySelector<HTMLElement>('.stage')!;
  const tools = view.querySelector<HTMLElement>('.tools')!;
  const fullNote = view.querySelector<HTMLElement>('.scene-full')!;
  // A mouse has no finger to swipe the tray with, and its scrollbar is hidden: drag it or turn the wheel.
  const tray = view.querySelector<HTMLElement>('.tray')!;
  dragScroll(tray);
  tray.addEventListener('wheel', (e) => { if (!e.deltaX) tray.scrollLeft += e.deltaY; }, { passive: true });
  const frame = (): StageFrame => {
    const { width, height } = stage.getBoundingClientRect();
    const worldHeight = Math.max(height, width / 1.5);
    const worldWidth = worldHeight * 1.5;
    return { worldWidth, worldHeight, left: (width - worldWidth) / 2, top: (height - worldHeight) / 2 };
  };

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

  const place = (el: HTMLElement, item: SceneItem): void => {
    const s = itemStyle(frame(), item);
    el.style.translate = s.translate;
    el.style.width = s.width;
    el.style.transform = s.transform;
    el.classList.toggle('selected', item === selected);
    el.setAttribute('aria-pressed', String(item === selected));
  };

  const draw = (): void => {
    const hadFocus = stage.contains(document.activeElement); // the animals are drawn anew: keep the keyboard on the chosen one
    stage.dataset.bg = scene.bg;
    stage.classList.toggle('empty-stage', scene.items.length === 0);
    stage.innerHTML = `<img class="bg" src="img/bg-${scene.bg}.webp" alt="">`;
    for (const item of shownItems(scene.items, ctx.open)) {
      const el = document.createElement('img');
      el.className = 'item';
      showArt(el, item.id, item.mine);
      el.alt = `${item.mine ? `${t(l, 'my')} ` : ''}${ctx.open.find((d) => d.id === item.id)!.name}`;
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      el.draggable = false;
      place(el, item);
      drag(el, item);
      stage.append(el);
      if (hadFocus && item === selected) el.focus({ preventScroll: true });
    }
    tools.classList.toggle('on', selected !== null);
    fullNote.hidden = !full();
    fullNote.textContent = full() ? `${t(l, 'sceneFull')}${prize ? ` ${t(l, 'sceneFullPrize')} ${prize.name}.` : ''}` : '';
    // aria-disabled, not disabled: the button that placed the last one keeps the keyboard's focus.
    view.querySelectorAll('[data-add]').forEach((b) => b.setAttribute('aria-disabled', String(full())));
    view.querySelectorAll<HTMLButtonElement>('button[data-bg]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.bg === scene.bg)),
    );
  };

  /** A new animal falls in from above and lands with a bounce. The last keyframe is place()'s own transform. */
  const elOf = (item: SceneItem): HTMLElement | undefined => stage.querySelectorAll<HTMLElement>('.item')[shownItems(scene.items, ctx.open).indexOf(item)];
  const dropIn = (item: SceneItem): void => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = elOf(item);
    if (!el) return;
    const s = item.flip ? -1 : 1;
    el.animate([
      { transform: `translate(-50%, -50%) translateY(-140%) scaleX(${s})`, easing: 'ease-in' },
      { transform: `translate(-50%, -50%) translateY(5%) scaleX(${s})`, offset: 0.65, easing: 'ease-out' },
      { transform: `translate(-50%, -50%) translateY(-2.5%) scaleX(${s})`, offset: 0.82 },
      { transform: `translate(-50%, -50%) scaleX(${s})` },
    ], 600);
  };

  /** The prize arrives. The child's own painting roars as it lands. */
  const arrive = (item: SceneItem): void => {
    dropIn(item);
    if (item.mine) setTimeout(() => { const el = stage.isConnected && elOf(item); if (el) ctx.roar(item.id, el); }, 600);
  };

  const drag = (el: HTMLElement, item: SceneItem): void => {
    let offX = 0;
    let offY = 0;
    let startX = 0;
    let startY = 0;
    let down = false;
    // Two fingers on the same animal: the last one steers, or it jumps between them.
    let finger = -1;
    let moved = false;
    let lastTap = 0;
    // Without a pointer: Enter picks the animal, Enter again makes it roar (two quick taps).
    el.addEventListener('keydown', (e) => {
      if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      if (selected === item) return ctx.roar(item.id, el);
      selected = item;
      draw();
    });
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      down = true;
      finger = e.pointerId;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      selected = item;
      const r = stage.getBoundingClientRect();
      const f = frame();
      offX = e.clientX - (r.left + f.left + item.x * f.worldWidth);
      offY = e.clientY - (r.top + f.top + item.y * f.worldHeight);
      try { el.setPointerCapture(e.pointerId); } catch { /* capture is nice-to-have */ }
      stage.querySelectorAll('.item').forEach((i) => { i.classList.toggle('selected', i === el); i.setAttribute('aria-pressed', String(i === el)); });
      tools.classList.add('on');
    });
    el.addEventListener('pointermove', (e) => {
      if (!down || e.pointerId !== finger) return;
      // A hand that shakes a little is still tapping: without this, two quick taps rarely roar.
      if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) <= 5) return;
      moved = true;
      const r = stage.getBoundingClientRect();
      const f = frame();
      Object.assign(item, keepInView(f, (e.clientX - offX - r.left - f.left) / f.worldWidth, (e.clientY - offY - r.top - f.top) / f.worldHeight));
      place(el, item);
    });
    const up = (e: PointerEvent): void => {
      if (!down || e.pointerId !== finger) return;
      down = false;
      ctx.save();
    };
    // Counted by hand: the browser's own dblclick does not fire reliably for a finger on an element that is also dragged.
    el.addEventListener('pointerup', (e) => {
      if (!down || moved || e.pointerId !== finger) return;
      if (e.timeStamp - lastTap < 400) {
        lastTap = 0;
        ctx.roar(item.id, el);
      } else lastTap = e.timeStamp;
    });
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  };

  stage.addEventListener('pointerdown', () => {
    selected = null;
    draw();
  });

  view.querySelectorAll<HTMLButtonElement>('button[data-bg]').forEach((b) =>
    b.addEventListener('click', () => {
      scene.bg = b.dataset.bg as Period;
      ctx.save();
      draw();
    }),
  );

  view.querySelectorAll<HTMLButtonElement>('[data-add]').forEach((b) =>
    b.addEventListener('click', () => {
      const d = ctx.open.find((x) => x.id === b.dataset.add);
      if (!d || full()) return;
      selected = { id: d.id, x: 0.5 + [0, -0.1, 0.1, -0.2, 0.2][scene.items.length % 5]!, y: 0.7, size: startSize(d), flip: false, ...('mine' in b.dataset && { mine: true as const }) };
      scene.items.push(selected);
      ctx.save();
      draw();
      dropIn(selected);
    }),
  );

  view.querySelector('[data-print]')!.addEventListener('click', () => ctx.print({ ...scene, items: shownItems(scene.items, ctx.open) }));

  tools.addEventListener('click', (e) => {
    const tool = (e.target as Element).closest<HTMLElement>('[data-tool]')?.dataset.tool;
    if (!tool || !selected) return;
    if (tool === 'bigger' || tool === 'smaller') {
      selected.size = clamp(selected.size * (tool === 'bigger' ? 1.2 : 1 / 1.2), MIN_SIZE, MAX_SIZE);
      const index = scene.items.indexOf(selected);
      if (index !== -1) {
        scene.items.splice(index, 1);
        if (tool === 'bigger') scene.items.push(selected);
        else scene.items.unshift(selected);
      }
    }
    if (tool === 'flip') selected.flip = !selected.flip;
    if (tool === 'remove') {
      scene.items.splice(scene.items.indexOf(selected), 1);
      fresh = null;
      placePrize();
      selected = null; // not the prize either: a double tap or a held key would take it away again
    }
    ctx.save();
    draw();
    if (tool === 'remove' && fresh) arrive(fresh);
  });

  // Delete (Backspace on a Mac keyboard) does what the take-away button does; the arrows move it, as a drag would.
  const onKey = (e: KeyboardEvent): void => {
    if (!stage.isConnected) return document.removeEventListener('keydown', onKey);
    if (!selected) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      tools.querySelector<HTMLElement>('[data-tool="remove"]')!.click();
    }
    const step = ARROWS[e.key];
    if (step) {
      e.preventDefault();
      Object.assign(selected, keepInView(frame(), selected.x + step[0], selected.y + step[1]));
      ctx.save();
      draw();
    }
  };
  document.addEventListener('keydown', onKey);

  const back = fresh as SceneItem | null;
  if (back) {
    // Placed while the phone was held the other way, it may stand outside what the screen shows now: start from the middle again.
    const seen = keepInView(frame(), back.x, back.y);
    if (seen.x !== back.x || seen.y !== back.y) Object.assign(back, { x: 0.5, y: 0.7 });
    ctx.save();
  }
  draw();
  if (fresh) arrive(fresh);
  // Redraw rather than re-place by index: a picture that failed to load is removed, which would shift the indexes.
  // The first notification only repeats the size draw() already drew with, and would replace a dropping animal mid-bounce.
  let size = stage.getBoundingClientRect();
  const watch = new ResizeObserver(() => {
    // Fires once more when the scene leaves the page: the place to let go of everything.
    if (!stage.isConnected) {
      document.removeEventListener('keydown', onKey);
      return watch.disconnect();
    }
    const r = stage.getBoundingClientRect();
    if (r.width === size.width && r.height === size.height) return;
    size = r;
    draw();
  });
  watch.observe(stage);
}
