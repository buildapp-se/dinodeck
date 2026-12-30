import assert from 'node:assert/strict';
import { test } from 'node:test';
import { landscape } from './landscapeView.ts';

test('with less motion a picture that is tapped again stays, it does not blink', (ctx) => {
  // How strongly the strongest thing in each picture is painted.
  let strong = 0;
  const paint = {
    globalAlpha: 1,
    fillRect() { strong = Math.max(strong, this.globalAlpha); }, drawImage() { strong = Math.max(strong, this.globalAlpha); }, stroke() { strong = Math.max(strong, this.globalAlpha); }, fill() {},
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
    ...Object.fromEntries(['setTransform', 'clearRect', 'beginPath', 'moveTo', 'lineTo', 'arc', 'ellipse', 'save', 'restore', 'translate', 'rotate', 'scale'].map((k) => [k, () => {}])),
  };
  const was = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => ({ setAttribute() {}, getContext: () => paint }) } });
  Object.defineProperty(globalThis, 'devicePixelRatio', { configurable: true, value: 1 });
  ctx.after(() => { if (was) Object.defineProperty(globalThis, 'document', was); else Reflect.deleteProperty(globalThis, 'document'); Reflect.deleteProperty(globalThis, 'devicePixelRatio'); });

  const frame = { worldWidth: 600, worldHeight: 400, left: 0, top: 0 };
  for (const [bg, spot, at] of [['jurassic', 'peak', { x: 0.63, y: 0.25 }], ['triassic', 'peak', { x: 0.3, y: 0.24 }], ['jurassic', 'sky', { x: 0.4, y: 0.2 }]] as const) {
    const land = landscape(() => true);
    const step = (): boolean => { strong = 0; return land.step(bg, frame, 16, true); };
    land.tap(bg, spot, at);
    for (let i = 0; i < 30; i++) step();
    const full = strong;
    assert.ok(full > 0.3, `${bg} ${spot}: ${full}`);
    for (let tap = 0; tap < 10; tap++) {
      land.tap(bg, spot, { ...at, x: at.x + 0.01 * tap });
      for (let i = 0; i < 20; i++) { step(); assert.ok(strong > full * 0.8, `${bg} ${spot}: tap ${tap} fell to ${strong} of ${full}`); }
    }
    let ms = 0;
    while (step()) assert.ok((ms += 16) < 2500, 'it goes away');
  }
});
