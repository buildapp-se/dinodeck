import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { renderBath } from './bathView.ts';
import { DINOS } from './catalog.ts';

test('without a canvas the animal is clean at once, the end panel survives hammering, and leaving turns the shower off', async (ctx) => {
  const g = globalThis as unknown as Record<string, unknown>;
  const names = ['document', 'matchMedia', 'ResizeObserver', 'requestAnimationFrame'];
  const before = names.map((n) => Object.getOwnPropertyDescriptor(g, n));
  let clock = 5000;
  mock.timers.enable({ apis: ['setTimeout'] });
  mock.method(performance, 'now', () => clock);
  ctx.after(() => { names.forEach((n, i) => { if (before[i]) Object.defineProperty(g, n, before[i]); else delete g[n]; }); mock.timers.reset(); mock.restoreAll(); });
  const set = (name: string, value: unknown) => Object.defineProperty(g, name, { configurable: true, writable: true, value });

  const parts = new Map<string, ReturnType<typeof element>>();
  const part = (s: string) => parts.get(s) ?? parts.set(s, element()).get(s)!;
  const element = () => Object.assign(new EventTarget(), {
    style: { setProperty() {} }, classList: { add() {}, remove() {}, contains: () => false }, isConnected: true, hidden: false, clientWidth: 369, clientHeight: 600, src: 'x', innerHTML: '',
    complete: true, naturalWidth: 900, naturalHeight: 500, getContext: () => null, decode: () => Promise.resolve(), querySelector: part, append() {}, remove() {}, focus() {},
  });
  let resized = (): void => {};
  let watching = true;
  set('document', { createElement: element });
  set('matchMedia', () => ({ matches: true }));
  set('ResizeObserver', class { constructor(f: () => void) { resized = f; } observe() {} disconnect() { watching = false; } });
  set('requestAnimationFrame', () => { throw new Error('no loop here'); });

  let roars = 0;
  let hushed = 0;
  renderBath({ innerHTML: '', querySelector: part } as unknown as HTMLElement, { lang: 'sv', dino: DINOS[0]!, back: '#/', scene: '#/scen', showArt() {}, roar() { roars++; }, chime() {}, hush() { hushed++; } });
  part('.bath .art img').dispatchEvent(new Event('load'));
  await Promise.resolve();
  mock.timers.tick(900);
  assert.equal(roars, 1);
  assert.match(part('p').innerHTML, /är ren!/);
  const stopped = (): boolean => { const e = new Event('click', { cancelable: true }); part('.run-end').dispatchEvent(e); return e.defaultPrevented; };
  clock += 300;
  assert.equal(stopped(), true, 'still hammering');
  clock += 1000;
  assert.equal(stopped(), false, 'a tap of its own');

  const quiet = hushed;
  part('.bath-stage').isConnected = false;
  resized();
  assert.equal(hushed, quiet + 1);
  assert.equal(watching, false);
});
