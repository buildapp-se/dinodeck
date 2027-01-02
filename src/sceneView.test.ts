import assert from 'node:assert/strict';

import { test } from 'node:test';

import { fitAcross, itemStyle, keepInView, outsized, renderScene, shownItems } from './sceneView.ts';
import { DINOS } from './catalog.ts';
import { LANDS } from './landscape.ts';
import { MAX_SCENE_ITEMS, parseState, type Scene } from './state.ts';

test('scene items are placed with translate, not left/top (left/top would run layout on every drag move)', () => {
  const f = { worldWidth: 300, worldHeight: 200, left: 10, top: 20 };
  const s = itemStyle(f, { id: 'diplodocus', x: 0.5, y: 0.25, size: 0.5, flip: true });
  assert.equal(s.translate, '160px 70px');
  assert.equal(s.width, '150px');
  assert.equal(s.transform, 'translate(-50%, -50%) scaleX(-1)');
  assert.deepEqual(Object.keys(s).sort(), ['transform', 'translate', 'width'], 'no left/top in the style');
});

test('itemStyle keeps the centre of the item at its x/y, flip only mirrors', () => {
  const f = { worldWidth: 1000, worldHeight: 400, left: 0, top: 0 };
  const s = itemStyle(f, { id: 'velociraptor', x: 0.8, y: 0.5, size: 0.12, flip: false });
  assert.equal(s.translate, '800px 200px');
  assert.equal(s.transform, 'translate(-50%, -50%) scaleX(1)');
});

test('shownItems: an animal locked again (parent mode turned "every card open" off) leaves the scene but is kept in the save', () => {
  const at = (id: string) => ({ id, x: 0.5, y: 0.5, size: 0.3, flip: false });
  const items = [at('spinosaurus'), at('triceratops'), at('allosaurus')];
  const open = DINOS.filter((d) => d.id === 'triceratops' || d.id === 'allosaurus');
  assert.deepEqual(shownItems(items, open).map((i) => i.id), ['triceratops', 'allosaurus']);
  assert.equal(items.length, 3, 'the locked one is hidden, not deleted: turning the switch on again brings it back');
  assert.equal(shownItems(items, open)[0], items[1], 'the same objects, so a drag still moves the saved item');
});

test('outsized: a small animal behind a large one comes forward when chosen, the large one does not', () => {
  const [small, large, last] = [0.1, 0.4, 0.2].map((size) => ({ id: 'triceratops', x: 0.5, y: 0.5, size, flip: false }));
  const items = [small!, large!, last!];
  assert.deepEqual(items.map((i) => outsized(items, i)), [true, false, false]);
});

test('keepInView: an upright phone shows only the middle of the scene, and an animal cannot be moved out of what it shows', () => {
  const phone = { worldWidth: 600, worldHeight: 400, left: -150, top: 0 }; // a 300 px wide stage
  assert.deepEqual(keepInView(phone, 0, 0.5), { x: 0.25, y: 0.5 });
  assert.deepEqual(keepInView(phone, 1, 2), { x: 0.75, y: 1 });
  assert.deepEqual(keepInView(phone, 0.4, -1), { x: 0.4, y: 0 });
  const wide = { worldWidth: 900, worldHeight: 600, left: 0, top: -100 }; // a 400 px high stage
  assert.deepEqual(keepInView(wide, -1, 0), { x: 0, y: 100 / 600 });
  assert.deepEqual(keepInView(wide, 1, 1), { x: 1, y: 1 - 100 / 600 });
});

test('a prize for a full scene sends the oldest animal away, a scene that is left lets go of the keyboard, eaten food calls nobody back, and an animal that strolls still roars and eats', (ctx) => {
  const g = globalThis as unknown as Record<string, unknown>;
  const names = ['document', 'history', 'matchMedia', 'ResizeObserver', 'requestAnimationFrame'];
  const before = names.map((n) => Object.getOwnPropertyDescriptor(g, n));
  ctx.after(() => names.forEach((n, i) => { if (before[i]) Object.defineProperty(g, n, before[i]); else delete g[n]; }));
  const set = (name: string, value: unknown) => Object.defineProperty(g, name, { configurable: true, writable: true, value });
  const box = { left: 0, top: 0, width: 300, height: 200 };
  const items: ReturnType<typeof element>[] = [];
  const element = () => Object.assign(new EventTarget(), {
    style: {}, dataset: {} as Record<string, string>, classList: { toggle() {}, add() {}, remove() {} }, isConnected: true, hidden: false, textContent: '', src: '',
    parentElement: undefined as unknown, querySelector: (): unknown => undefined,
    getBoundingClientRect: () => box, setAttribute() {}, contains: () => false, closest: () => null, cloneNode: (): unknown => element(), removeAttribute() {}, append(el: never) { items.push(el); }, before() {}, querySelectorAll: () => [], setPointerCapture() {}, remove() {}, animate() {},
  });
  let keys = 0;
  let left = (): void => {};
  set('document', { createElement: element, addEventListener: () => keys++, removeEventListener: () => keys-- });
  let address = '#/scen/allosaurus';
  set('history', { replaceState: (_: unknown, __: string, to: string) => (address = to) });
  set('matchMedia', () => ({ matches: true }));
  set('ResizeObserver', class { constructor(fn: () => void) { left = fn; } observe() {} disconnect() {} });

  const shelf = () => Object.assign(element(), { getBoundingClientRect: () => ({ ...box, top: 210, right: 300, bottom: 290 }) });
  const parts: Record<string, ReturnType<typeof element>> = { '.stage': element(), '.animals': element(), '.foods': element(), '.eat-note': element(), '.undo-note': element(), '.tools': element(), '.scene-full': element(), '.tray': element(), '[data-print]': element(), '.scene': element(), '.shelf': shelf() };
  const view = { innerHTML: '', querySelector: (s: string) => parts[s], querySelectorAll: () => [] };
  const scene: Scene = { bg: 'jurassic', items: Array.from({ length: MAX_SCENE_ITEMS }, (_, i) => ({ id: i ? 'triceratops' : 'stegosaurus', x: 0.5, y: 0.5, size: 0.2, flip: false })) };
  renderScene(view as unknown as HTMLElement, { lang: 'sv', open: DINOS, scene, selectId: 'allosaurus', painted: new Set(), art: (id) => id, showMine() {}, charms: () => 0, tips: ['place', 'feed'], sayName() {}, tell: () => false, say() {}, save() {}, print() {}, roar() {}, chime() {}, hush() {} });
  assert.equal(address, '#/scen');
  assert.deepEqual([scene.items.length, scene.items.at(-1)!.id, scene.items.some((i) => i.id === 'stegosaurus')], [MAX_SCENE_ITEMS, 'allosaurus', false], 'the oldest went out');
  assert.equal(parts['.eat-note']!.textContent, 'Stegosaurus gick iväg');

  const click = new Event('click');
  Object.defineProperty(click, 'target', { value: { closest: () => ({ dataset: { tool: 'remove' } }) } });
  items.at(-1)!.dispatchEvent(Object.assign(new Event('pointerdown'), { clientX: 0, clientY: 0, pointerId: 1 }));
  parts['.tools']!.dispatchEvent(click);
  parts['.tools']!.dispatchEvent(click); // a double tap takes one animal away, not two
  assert.equal(scene.items.length, MAX_SCENE_ITEMS - 1);
  parts['.undo-note']!.dispatchEvent(new Event('click'));
  parts['.undo-note']!.dispatchEvent(new Event('click'));
  assert.deepEqual([scene.items.length, scene.items.at(-1)!.id, scene.items[0]!.size.toFixed(6)], [MAX_SCENE_ITEMS, 'allosaurus', '0.200000'], 'one tap brings it back, and the others to their size');

  assert.equal(keys, 1);
  parts['.stage']!.isConnected = false;
  left();
  assert.equal(keys, 0);

  // Painted once more: the copy already here comes to the front, and into the part an upright phone shows.
  Object.assign(box, { width: 100 });
  parts['.stage']!.isConnected = true;
  const mine = { id: 'velociraptor', x: 0.03, y: 0.5, size: 0.2, flip: false, mine: true as const };
  const again: Scene = { bg: 'jurassic', items: [mine, { id: 'triceratops', x: 0.5, y: 0.5, size: 0.6, flip: false }] };
  let saved = 0;
  renderScene(view as unknown as HTMLElement, { lang: 'sv', open: DINOS, scene: again, selectId: 'velociraptor', selectMine: true, painted: new Set(['velociraptor']), art: (id) => id, showMine() {}, charms: () => 0, tips: ['place', 'feed'], sayName() {}, tell: () => false, say() {}, save() { saved++; }, print() {}, roar() {}, chime() {}, hush() {} });
  assert.deepEqual([again.items.map((i) => i.id), saved], [['triceratops', 'velociraptor'], 1]);
  assert.equal(mine.x, 0.5);
  parts['.stage']!.isConnected = false;
  left();

  // Taken by the finger while it hops after a meal: it stays where the child puts it.
  Object.assign(box, { width: 300 });
  parts['.stage']!.isConnected = true;
  let frame: ((now: number) => void) | undefined;
  set('requestAnimationFrame', (fn: typeof frame) => (frame = fn));
  const run = (until: () => boolean): void => { for (let now = 0; frame && !until() && now < 9000; now += 16) { const f = frame; frame = undefined; f(now + 1); } };
  const rex = { id: 'tyrannosaurus-rex', x: 0.5, y: 0.7, size: 0.2, flip: false };
  const meat = Object.assign(element(), { dataset: { food: 'meat' } });
  const fed = { ...view, querySelectorAll: (s: string) => (s === '[data-food]' ? [meat] : []) };
  let bites = 0;
  renderScene(fed as unknown as HTMLElement, { lang: 'sv', open: DINOS, scene: { bg: 'jurassic', items: [rex] }, painted: new Set(), art: (id) => id, showMine() {}, charms: () => 0, tips: ['place', 'feed'], sayName() {}, tell: () => false, say() {}, save() {}, print() {}, roar() {}, chime() { bites++; }, hush() {} });
  const el = items.at(-1)!;
  meat.dispatchEvent(new Event('click'));
  run(() => bites === 3);
  assert.equal(bites, 3);
  for (const [type, clientX] of [['pointerdown', 0], ['pointermove', 60], ['pointerup', 60]] as const) el.dispatchEvent(Object.assign(new Event(type), { clientX, clientY: 0, pointerId: 1 }));
  const put = { ...rex };
  run(() => false);
  assert.deepEqual(rex, put);
  parts['.stage']!.isConnected = false;
  left();

  // On its own it strolls, which is only drawn. One tap roars, and food reaches it from where it is seen.
  parts['.stage']!.isConnected = true;
  set('matchMedia', () => ({ matches: false }));
  let clock = 0;
  const film = (until: () => boolean): void => { for (const end = clock + 20_000; frame && !until() && clock < end; clock += 16) { const f = frame; frame = undefined; f(clock + 1); } };
  const home = { id: 'tyrannosaurus-rex', x: 0.5, y: 0.7, size: 0.2, flip: false };
  const steak = Object.assign(element(), { dataset: { food: 'meat' } });
  const own = { ...view, querySelectorAll: (s: string) => (s === '[data-food]' ? [steak] : []) };
  const tale: string[] = [];
  const saves: string[] = [];
  const alive: Scene = { bg: 'jurassic', items: [home] };
  renderScene(own as unknown as HTMLElement, { lang: 'sv', open: DINOS, scene: alive, visit: true, painted: new Set(), art: (id) => id, showMine() {}, charms: () => 0, tips: ['place', 'feed'], sayName() {}, tell: () => false, say() {}, save() { saves.push(JSON.stringify(alive)); }, print() {}, roar(id) { tale.push(id); }, chime() { tale.push('bite'); }, hush() {} });
  const walker = items.at(-1)!;
  const seen = (): number => parseFloat((walker.style as { translate: string }).translate);
  assert.equal(seen(), 150);
  film(() => Math.abs(seen() - 150) > 4);
  assert.ok(Math.abs(seen() - 150) > 4, 'it strolls');
  assert.deepEqual([saves, home.x, alive.items.length], [[], 0.5, 1], 'nothing saved, and nobody else comes');

  const was = seen();
  steak.dispatchEvent(new Event('click'));
  film(() => seen() !== was);
  assert.ok(Math.abs(seen() - was) < 3, 'no jump back home');
  film(() => tale.length === 4);
  assert.deepEqual(tale, ['bite', 'bite', 'bite', 'tyrannosaurus-rex']);
  film(() => saves.length === 2);
  assert.deepEqual([home.x, home.y], [0.5, 0.7], 'its place is still where the child put it');
  film(() => Math.abs(seen() - 150) < 0.5);
  assert.ok(Math.abs(seen() - 150) < 0.5, 'and it walks back there');

  for (const type of ['pointerdown', 'pointerup']) walker.dispatchEvent(Object.assign(new Event(type), { clientX: 0, clientY: 0, pointerId: 1 }));
  assert.equal(tale.length, 5, 'the first tap roars');
  parts['.stage']!.isConnected = false;
  left();
  film(() => false);
  assert.equal(frame, undefined, 'no loop left behind');

  // One hand holds an animal while another taps the next one: the first still follows its finger.
  parts['.stage']!.isConnected = true;
  const show = (scene: Scene, selectId?: string): void => renderScene(view as unknown as HTMLElement, { lang: 'sv', open: DINOS, scene, visit: true, selectId, painted: new Set(), art: (id) => id, showMine() {}, charms: () => 0, tips: ['place', 'feed'], sayName() {}, tell: () => false, say() {}, save() {}, print() {}, roar() {}, chime() {}, hush() {} });
  const leave = (): void => { parts['.stage']!.isConnected = false; left(); film(() => false); parts['.stage']!.isConnected = true; };
  const at = (e: (typeof items)[number]): number => parseFloat((e.style as { translate: string }).translate);
  show({ bg: 'jurassic', items: [{ ...home, x: 0.5 }, { ...home, id: 'triceratops', x: 0.2 }] });
  const [holds, taps] = items.slice(-2) as [(typeof items)[number], (typeof items)[number]];
  const press = (e: typeof holds, type: string, clientX: number, pointerId: number) => e.dispatchEvent(Object.assign(new Event(type), { clientX, clientY: 0, pointerId }));
  press(holds, 'pointerdown', 0, 1);
  press(taps, 'pointerdown', 0, 2);
  press(taps, 'pointerup', 0, 2);
  const soon = clock + 9000;
  film(() => clock > soon);
  const held = at(holds);
  press(holds, 'pointermove', 30, 1);
  assert.deepEqual([held, at(holds)], [150, 180]);
  press(holds, 'pointerup', 30, 1);

  // Motion switched off in the middle of a stroll: it stands straight, not halfway through a step.
  film(() => / rotate\(-?[1-9]/.test((taps.style as { transform: string }).transform));
  set('matchMedia', () => ({ matches: true }));
  film(() => false);
  assert.doesNotMatch((taps.style as { transform: string }).transform, /rotate/);
  leave();

  // The child leaves before the pictures came: the next visit still fits the new animals to the screen.
  const early: Scene = { bg: 'jurassic', items: [] };
  show(early, 'brachiosaurus');
  assert.equal(early.items.length, 3);
  leave();
  const later = parseState(JSON.stringify({ scene: early }), DINOS.map((d) => d.id), 'sv').scene;
  show(later);
  for (const e of items.slice(-3)) e.dispatchEvent(Object.assign(new Event('load'), Object.assign(e, { naturalWidth: 100, naturalHeight: 100 }) && {}));
  for (const i of later.items) assert.ok(i.y + (i.size * 300) / 200 / 2 <= 1 && !i.unfitted, JSON.stringify(i));
  leave();

  // Nothing here is the child's own doing: the scene takes the animal's time. Once something is, the child's landscape stands.
  for (const [items, bg] of [[[], 'cretaceous'], [[{ ...home, guest: true as const }], 'cretaceous'], [[{ ...home }], 'jurassic']] as const) {
    const scene: Scene = { bg: 'jurassic', items: [...items] };
    show(scene, 'triceratops');
    assert.equal(scene.bg, bg);
    leave();
  }

  // One card after another: not all in one heap.
  const heap: Scene = { bg: 'jurassic', items: [] };
  for (const id of ['triceratops', 'velociraptor', 'ankylosaurus']) { show(heap, id); leave(); }
  const sent = heap.items.filter((i) => ['velociraptor', 'ankylosaurus'].includes(i.id)).map((i) => i.x);
  assert.equal(new Set([0.5, ...sent]).size, 3, String(sent));

  // The one that had to leave a full scene comes back, and the newcomer leaves.
  const full: Scene = { bg: 'jurassic', items: Array.from({ length: MAX_SCENE_ITEMS }, (_, i) => ({ id: i ? 'triceratops' : 'stegosaurus', x: 0.5, y: 0.5, size: 0.2, flip: false })) };
  show(full, 'allosaurus');
  parts['.undo-note']!.dispatchEvent(new Event('click'));
  assert.deepEqual([full.items.length, full.items[0]!.id, full.items.some((i) => i.id === 'allosaurus')], [MAX_SCENE_ITEMS, 'stegosaurus', false]);
  leave();

  // Two fingers make it larger on the spot, and the one left behind neither drags nor roars. In the air it falls to the ground.
  const two = Object.fromEntries(Object.keys(parts).map((k) => [k, k === '.shelf' ? shelf() : element()]));
  const big = { ...home };
  const roars: string[] = [];
  const held2: Scene = { bg: 'jurassic', items: [big] };
  renderScene({ innerHTML: '', querySelector: (s: string) => two[s], querySelectorAll: () => [] } as unknown as HTMLElement, { lang: 'sv', open: DINOS, scene: held2, painted: new Set(), art: (id) => id, showMine() {}, charms: () => 0, tips: ['place', 'feed'], sayName() {}, tell: () => false, say() {}, save() {}, print() {}, roar(id) { roars.push(id); }, chime() {}, hush() {} });
  const own2 = items.at(-1)!;
  const touch = (type: string, pointerId: number, clientX: number, clientY: number, on = [two['.stage']!, own2]): void => on.forEach((e) => e.dispatchEvent(Object.assign(new Event(type), { pointerType: 'touch', isPrimary: pointerId === 1, clientX, clientY, pointerId })));
  const feet = big.y + (big.size * 0.6 * 1.5) / 2;
  touch('pointerdown', 1, 140, 140);
  const stands = big.x;
  touch('pointerdown', 2, 180, 140, [two['.stage']!]);
  touch('pointermove', 2, 220, 140);
  assert.ok(Math.abs(big.size - 0.4) < 1e-9 && big.x === stands, JSON.stringify(big));
  assert.ok(Math.abs(big.y + (big.size * 0.6 * 1.5) / 2 - feet) < 1e-9, 'on the same feet');
  touch('pointerup', 2, 220, 140);
  touch('pointermove', 1, 40, 40);
  touch('pointerup', 1, 40, 40);
  assert.deepEqual([big.x, roars], [stands, []]);
  touch('pointerdown', 1, 140, 140);
  touch('pointermove', 1, 140, 20);
  touch('pointerup', 1, 140, 20);
  assert.ok(Math.abs(big.y + (big.size * 0.6 * 1.5) / 2 - 0.54) < 1e-9, `on the ground: ${big.y}`);
  // Back to the tray: gone, and Undo puts it where it stood.
  const spot = { x: big.x, y: big.y };
  touch('pointerdown', 1, 140, 140);
  touch('pointermove', 1, 150, 250);
  touch('pointerup', 1, 150, 250);
  assert.equal(held2.items.length, 0);
  two['.undo-note']!.dispatchEvent(new Event('click'));
  assert.deepEqual([held2.items.length, big.x, big.y], [1, spot.x, spot.y]);
  two['.stage']!.isConnected = false;
  left();

  // The mountain erupts: the others turn to it, the one that eats goes on eating, and nothing is saved.
  set('matchMedia', () => ({ matches: false }));
  ctx.mock.timers.enable({ apis: ['setTimeout'] });
  // Its own stage: the scenes above still listen to the shared one.
  const own3 = Object.fromEntries(Object.keys(parts).map((k) => [k, k === '.shelf' ? shelf() : element()]));
  const beef = Object.assign(element(), { dataset: { food: 'meat' } });
  const three: Scene = { bg: 'jurassic', items: [{ ...home, x: 0.3 }, { ...home, id: 'triceratops', x: 0.5 }, { ...home, id: 'stegosaurus', x: 0.9, flip: true }] };
  const told: string[] = [];
  let writes = 0;
  renderScene({ innerHTML: '', querySelector: (s: string) => own3[s], querySelectorAll: (s: string) => (s === '[data-food]' ? [beef] : []) } as unknown as HTMLElement, { lang: 'sv', open: DINOS, scene: three, painted: new Set(), art: (id) => id, showMine() {}, charms: () => 0, tips: ['place', 'feed'], sayName() {}, tell: () => false, say() {}, save() { writes++; }, print() {}, roar() {}, chime(kind) { told.push(kind); }, hush() { told.push('hush'); } });
  const [eater, left3, right3] = items.slice(-3) as (typeof items);
  const facesRight = (e: (typeof items)[number]): boolean => (e.style as { transform: string }).transform.includes('scaleX(-1)');
  beef.dispatchEvent(new Event('click'));
  film(() => told.includes('munch'));
  const [saved3, eats3, writes3] = [JSON.stringify(three), (eater!.style as { translate: string }).translate, writes];
  own3['.stage']!.dispatchEvent(Object.assign(new Event('pointerdown'), { clientX: 0.63 * 300, clientY: 0.2 * 200 }));
  ctx.mock.timers.tick(1000);
  assert.deepEqual([facesRight(left3!), facesRight(right3!)], [true, false], 'both look at the crater');
  assert.equal(told.at(-1), 'rumble');
  assert.equal(own3['.eat-note']!.textContent, 'Vulkanen får ett utbrott!');
  assert.deepEqual([JSON.stringify(three), (eater!.style as { translate: string }).translate, writes], [saved3, eats3, writes3]);
  film(() => told.filter((k) => k === 'munch').length === 3);
  assert.equal(told.filter((k) => k === 'munch').length, 3, 'the meal goes on');
  own3['.stage']!.isConnected = false;
  left();
  assert.equal(told.at(-1), 'hush', 'no thunder follows the child out');

  // Nobody here eats meat: the nearest sniffs at it and says no, and only then somebody comes who does.
  const own4 = Object.fromEntries(Object.keys(parts).map((k) => [k, k === '.shelf' ? shelf() : element()]));
  const plain: Scene = { bg: 'jurassic', items: [{ ...home, id: 'triceratops', x: 0.3 }, { ...home, id: 'stegosaurus', x: 0.7 }] };
  const steak4 = Object.assign(element(), { dataset: { food: 'meat' } });
  renderScene({ innerHTML: '', querySelector: (s: string) => own4[s] ?? (s.startsWith('[data-add') ? element() : undefined), querySelectorAll: (s: string) => (s === '[data-food]' ? [steak4] : []) } as unknown as HTMLElement, { lang: 'sv', open: DINOS, scene: plain, visit: true, painted: new Set(), art: (id) => id, showMine() {}, charms: () => 0, tips: ['place', 'feed'], sayName() {}, tell: () => false, say() {}, save() {}, print() {}, roar() {}, chime() {}, hush() {} });
  steak4.dispatchEvent(new Event('click'));
  const from = clock;
  const count = (): number => plain.items.length;
  film(() => count() === 3 || own4['.eat-note']!.textContent !== '');
  assert.equal(count(), 2);
  assert.match(own4['.eat-note']!.textContent, / äter inte kött$/);
  film(() => count() === 3);
  assert.ok(count() === 3 && clock - from > 1500, `after the head shake: ${clock - from}`);
  assert.ok(DINOS.find((d) => d.id === plain.items[2]!.id)!.diet !== 'herbivore');
  own4['.stage']!.isConnected = false;
  left();

  // Two pieces dropped on the same animal: the second waits for it, whoever else stands near and eats meat.
  const own5 = Object.fromEntries(Object.keys(parts).map((k) => [k, k === '.shelf' ? shelf() : element()]));
  const pair: Scene = { bg: 'jurassic', items: [{ ...home, x: 0.35 }, { ...home, id: 'allosaurus', x: 0.6 }] };
  const steak5 = Object.assign(element(), { dataset: { food: 'meat' } });
  steak5.querySelector = () => ({ cloneNode: element });
  steak5.getBoundingClientRect = () => ({ left: -50, top: 0, width: 40, height: 40, right: -10, bottom: 40 }) as never;
  own5['.stage']!.getBoundingClientRect = () => ({ ...box, right: 300, bottom: 200 });
  own5['.animals']!.parentElement = element();
  const eaters: string[] = [];
  const lines: string[] = [];
  renderScene({ innerHTML: '', querySelector: (s: string) => own5[s], querySelectorAll: (s: string) => (s === '[data-food]' ? [steak5] : []) } as unknown as HTMLElement, { lang: 'sv', open: DINOS, scene: pair, visit: true, painted: new Set(), art: (id) => id, showMine() {}, charms: () => 0, tips: ['place', 'feed'], sayName() {}, tell: (id, key) => { lines.push(`${id} ${key}`); return true; }, say() {}, save() {}, print() {}, roar(id) { eaters.push(id); }, chime() {}, hush() {} });
  for (let i = 0; i < 2; i++) for (const [type, clientX] of [['pointerdown', -30], ['pointermove', 110], ['pointerup', 110]] as const) steak5.dispatchEvent(Object.assign(new Event(type), { clientX, clientY: 140, pointerId: 1 }));
  film(() => { ctx.mock.timers.tick(3000); return eaters.length === 2; }); // the roar waits for the sentence
  assert.deepEqual(eaters, ['tyrannosaurus-rex', 'tyrannosaurus-rex']);
  assert.deepEqual(lines, ['tyrannosaurus-rex eats-meat', 'tyrannosaurus-rex eats-meat']);
  own5['.stage']!.isConnected = false;
  left();

  // A sea animal held up in the sky and let go: back in the water with a splash, wherever the finger was.
  const own6 = Object.fromEntries(Object.keys(parts).map((k) => [k, k === '.shelf' ? shelf() : element()]));
  const diver = { ...home, id: 'mosasaurus' };
  const heard: string[] = [];
  renderScene({ innerHTML: '', querySelector: (s: string) => own6[s], querySelectorAll: () => [] } as unknown as HTMLElement, { lang: 'sv', open: DINOS, scene: { bg: 'jurassic', items: [diver] }, painted: new Set(), art: (id) => id, showMine() {}, charms: () => 0, tips: ['place', 'feed'], sayName() {}, tell: () => false, say() {}, save() {}, print() {}, roar() {}, chime(kind) { heard.push(kind); }, hush() {} });
  for (const [x, y] of [[20, 10], [280, 190]] as const) {
    for (const [type, clientX, clientY] of [['pointerdown', diver.x * 300, diver.y * 200], ['pointermove', x, y], ['pointerup', x, y]] as const) items.at(-1)!.dispatchEvent(Object.assign(new Event(type), { clientX, clientY, pointerId: 1 }));
    ctx.mock.timers.tick(1000);
    const { swim: [from, line, to] } = LANDS.jurassic;
    assert.ok(diver.x > from && diver.x < to && Math.abs(diver.y - line) < 0.1, JSON.stringify(diver));
  }
  assert.deepEqual(heard, ['splash', 'splash']);
  own6['.stage']!.isConnected = false;
  left();
});

test('fitAcross: a new animal lands whole on an upright phone, beside the food buttons', () => {
  const phone = { worldWidth: 900, worldHeight: 600, left: -270, top: 0 }; // shows the middle 360 px
  for (const size of [0.12, 0.2, 0.3, 0.6]) for (const x of [0.3, 0.5, 0.7]) {
    const now = fitAcross(phone, { x, size });
    const [left, right] = [-1, 1].map((side) => phone.left + (now.x + (side * now.size) / 2) * phone.worldWidth) as [number, number];
    assert.ok(left >= 65.9 && right <= 354.1, `${size} ${x}: ${left} to ${right}`);
  }
  assert.deepEqual(fitAcross({ worldWidth: 1200, worldHeight: 800, left: 0, top: -50 }, { x: 0.5, size: 0.3 }), { x: 0.5, size: 0.3 }, 'one that fits is left alone');
});
