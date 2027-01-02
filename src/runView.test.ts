import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { DINOS } from './catalog.ts';
import { GOAL } from './run.ts';
import { renderRun } from './runView.ts';

test('a press held down counts once, and a child who hammers on does not press the end screen away', (ctx) => {
  const g = globalThis as unknown as Record<string, unknown>;
  const names = ['document', 'matchMedia', 'ResizeObserver', 'requestAnimationFrame', 'HTMLImageElement'];
  const before = names.map((n) => Object.getOwnPropertyDescriptor(g, n));
  let clock = 5000;
  mock.timers.enable({ apis: ['setTimeout'] });
  mock.method(performance, 'now', () => clock);
  ctx.after(() => { names.forEach((n, i) => { if (before[i]) Object.defineProperty(g, n, before[i]); else delete g[n]; }); mock.timers.reset(); mock.restoreAll(); });
  const set = (name: string, value: unknown) => Object.defineProperty(g, name, { configurable: true, writable: true, value });

  const parts = new Map<string, ReturnType<typeof element>>();
  const part = (s: string) => parts.get(s) ?? parts.set(s, element()).get(s)!;
  const element = () => Object.assign(new EventTarget(), {
    style: { setProperty() {} }, classList: { add() {}, toggle() {} }, children: [], insertAdjacentHTML() {}, lastElementChild: { style: {} }, isConnected: true, hidden: false, clientWidth: 369, clientHeight: 600, src: '',
    querySelector: part, querySelectorAll: () => [], append() {}, remove() {}, focus() {},
  });
  const page = Object.assign(new EventTarget(), { createElement: element });
  set('document', page);
  set('matchMedia', () => ({ matches: true })); // without motion each press is one bite: easy to count
  set('ResizeObserver', class { observe() {} disconnect() {} });
  set('requestAnimationFrame', () => 0);
  set('HTMLImageElement', class {});

  let bites = 0;
  renderRun({ innerHTML: '', querySelector: part, querySelectorAll: () => [] } as unknown as HTMLElement, { lang: 'sv', dino: DINOS[0]!, back: '#/', scene: '#/scen', showArt() {}, roar() {}, chime() { bites++; }, say() {}, others: [], art: () => '' });
  const tap = part('.run-tap');
  const press = (held: number): void => {
    tap.dispatchEvent(Object.assign(new Event('pointerdown'), { button: 0 }));
    clock += held;
    for (const type of ['pointerup', 'click']) tap.dispatchEvent(new Event(type));
    clock += 100;
  };
  press(900);
  assert.equal(bites, 1);
  clock += 1000;
  tap.dispatchEvent(new Event('click')); // a screen reader's double tap
  assert.equal(bites, 2);

  while (bites < GOAL) press(50);
  mock.timers.tick(900);
  assert.equal(tap.hidden, true);
  const stopped = (): boolean => { const e = new Event('click', { cancelable: true }); part('.run-end').dispatchEvent(e); return e.defaultPrevented; };
  clock += 300;
  assert.equal(stopped(), true, 'still hammering');
  clock += 1000;
  assert.equal(stopped(), true, 'still too soon');
  for (let i = 0; i < 5; i++) { clock += 400; assert.equal(stopped(), true, 'never stopped hammering'); }
  clock += 700;
  assert.equal(stopped(), false, 'a tap of its own');
});
