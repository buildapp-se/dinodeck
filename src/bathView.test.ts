import assert from 'node:assert/strict';
import { mock, test, type TestContext } from 'node:test';

import { bathFrame, renderBath } from './bathView.ts';
import { DINOS } from './catalog.ts';
import { NO_GAMES } from './state.ts';

/** Just enough of a page for the bath. `paper`: what a canvas draws with, null in a browser without one. */
function page(ctx: TestContext, paper: (canvas: object) => unknown) {
  const g = globalThis as unknown as Record<string, unknown>;
  const names = ['document', 'matchMedia', 'ResizeObserver', 'requestAnimationFrame'];
  const before = names.map((n) => Object.getOwnPropertyDescriptor(g, n));
  const at = { clock: 5000, roars: 0, hushed: 0, watching: true, resized: (): void => {} };
  mock.timers.enable({ apis: ['setTimeout'] });
  mock.method(performance, 'now', () => at.clock);
  ctx.after(() => { names.forEach((n, i) => { if (before[i]) Object.defineProperty(g, n, before[i]); else delete g[n]; }); mock.timers.reset(); mock.restoreAll(); });
  const set = (name: string, value: unknown) => Object.defineProperty(g, name, { configurable: true, writable: true, value });

  const parts = new Map<string, ReturnType<typeof element>>();
  const part = (s: string) => parts.get(s) ?? parts.set(s, element()).get(s)!;
  const element = () => Object.assign(new EventTarget(), {
    style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, children: [], className: '', width: 300, height: 150, isConnected: true, hidden: false, clientWidth: 369, clientHeight: 600, src: 'x', innerHTML: '',
    complete: true, naturalWidth: 900, naturalHeight: 500, offsetLeft: 0, offsetTop: 0, getContext(): unknown { return paper(this); }, getBoundingClientRect: () => ({ left: 0, top: 0 }), closest: () => null, setPointerCapture() {}, blur() {}, decode: () => Promise.resolve(), querySelector: part, append() {}, remove() {}, focus() {},
  });
  set('document', Object.assign(new EventTarget(), { createElement: element }));
  set('matchMedia', () => ({ matches: true }));
  set('ResizeObserver', class { constructor(f: () => void) { at.resized = f; } observe() {} disconnect() { at.watching = false; } });
  set('requestAnimationFrame', () => { throw new Error('no loop here'); });

  renderBath({ innerHTML: '', querySelector: part } as unknown as HTMLElement, { lang: 'sv', dino: DINOS[0]!, back: '#/', scene: '#/scen', showArt() {}, aloud() {}, quiet() {}, past: () => NO_GAMES, keep() {}, roar() { at.roars++; }, chime() {}, hush() { at.hushed++; }, say() {}, read: (text) => text });
  const load = async (): Promise<void> => { part('.bath .art img').dispatchEvent(new Event('load')); await new Promise((r) => setImmediate(r)); };
  return { at, part, load };
}

test('without a canvas the animal is clean at once, the end panel survives hammering, and leaving turns the shower off', async (ctx) => {
  const { at, part, load } = page(ctx, () => null);
  await load();
  mock.timers.tick(900);
  assert.equal(at.roars, 1);
  assert.doesNotMatch(part('p').innerHTML, /är ren!/, 'first the animal alone');
  mock.timers.tick(1200);
  assert.match(part('p').innerHTML, /är ren!/);
  assert.match(part('.clean-fact').innerHTML, /^(Avtryck i sten visar|Armarna var korta|Tänderna kunde bli)/);
  const stopped = (): boolean => { const e = new Event('click', { cancelable: true }); part('.run-end').dispatchEvent(e); return e.defaultPrevented; };
  at.clock += 300;
  assert.equal(stopped(), true, 'still hammering');
  at.clock += 500;
  assert.equal(stopped(), false, 'a tap of its own');

  const quiet = at.hushed;
  part('.bath-stage').isConnected = false;
  at.resized();
  assert.equal(at.hushed, quiet + 1);
  assert.equal(at.watching, false);
});

test('bathFrame: neither the button nor the end panel covers the animal, on any screen, whatever its shape', () => {
  for (const [w, h] of [[336, 470], [369, 690], [776, 1060], [1200, 590], [620, 290]] as const) for (const ratio of [0.43, 0.7, 1.06]) for (const panel of [0, 190]) {
    const f = bathFrame(w, h, ratio, panel);
    const name = `${w}x${h} ${ratio} ${panel}`;
    const feet = 0.92 * h - f.lift;
    assert.ok(feet - f.width * ratio >= 10 && f.width <= w - f.side, name);
    if (h >= 400) assert.ok(h - feet >= (panel ? panel + 12 : 68), `${name}: ${h - feet} under the feet`);
    else if (panel) assert.ok(f.side >= 270, name);
  }
});

test('a hand that stays when the other lifts goes on washing, and a painting that comes after the bath is no error', async (ctx) => {
  const { at, part, load } = page(ctx, (canvas) => new Proxy({ canvas } as Record<string, unknown>, {
    get: (own, k) => own[k as string] ?? ((...a: number[]) => {
      if (k === 'drawImage' && (a[0] as unknown as { width: number }).width === 0) throw new Error('drawImage from an empty canvas');
      const data = k === 'getImageData' || k === 'createImageData' ? new Uint8ClampedArray(a.at(-1)! * a.at(-2)! * 4).fill(255) : undefined;
      return { data, addColorStop() {} };
    }),
  }));
  const tool = part('.bath-tool');
  const classes = new Set<string>();
  Object.assign(tool.classList, { add: (c: string) => classes.add(c), remove: (c: string) => classes.delete(c), contains: (c: string) => classes.has(c) });
  await load();
  const finger = (type: string, pointerId: number, clientX: number, clientY: number) => part('.bath-stage').dispatchEvent(Object.assign(new Event(type), { pointerId, clientX, clientY, button: 0 }));
  finger('pointerdown', 1, 5, 5);
  finger('pointerdown', 2, 300, 5);
  finger('pointerup', 2, 300, 5);
  assert.ok(classes.has('pour'), 'one hand is still down');
  const wash = (): void => { for (let i = 0; i < 160 && !tool.hidden; i++) finger('pointermove', 1, i % 2 ? 0 : 369, (i * 13) % 610); };
  wash();
  assert.ok(classes.has('shower'), 'the mud is gone');
  assert.ok(tool.hidden, 'and the foam');
  finger('pointerup', 1, 0, 0);
  assert.ok(!classes.has('pour'));
  await load();
  mock.timers.tick(900);
  assert.equal(at.roars, 1);
});
