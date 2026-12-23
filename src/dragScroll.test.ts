import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dragScroll } from './dragScroll.ts';

function setup(scrollWidth = 900) {
  const strip = Object.assign(new EventTarget(), { scrollLeft: 100, scrollWidth, clientWidth: 400 });
  dragScroll(strip as unknown as HTMLElement);
  const send = (type: string, init: Record<string, unknown> = {}): Event => {
    const e = new Event(type, { cancelable: true });
    for (const [k, v] of Object.entries({ pointerType: 'mouse', clientX: 0, detail: 1, ...init })) Object.defineProperty(e, k, { value: v });
    strip.dispatchEvent(e);
    return e;
  };
  return { strip, send };
}

test('a mouse drag scrolls the strip and is not a click; a still press is', () => {
  const { strip, send } = setup();
  send('pointerdown', { clientX: 300 });
  send('pointermove', { clientX: 297 });
  assert.equal(strip.scrollLeft, 100, 'a hand that shakes is not dragging');
  send('pointermove', { clientX: 250 });
  assert.equal(strip.scrollLeft, 150);
  send('pointerup');
  assert.equal(send('click').defaultPrevented, true);
  assert.equal(send('click', { detail: 0 }).defaultPrevented, false, 'Enter on the keyboard still opens');
  send('pointermove', { clientX: 0 });
  assert.equal(strip.scrollLeft, 150, 'let go: the mouse no longer drags');
  send('pointerdown', { clientX: 300 });
  send('pointerup');
  assert.equal(send('click').defaultPrevented, false);
});

test('a finger scrolls natively and its tap is a click, also after a mouse drag', () => {
  const { strip, send } = setup();
  send('pointerdown', { clientX: 300 });
  send('pointermove', { clientX: 200 });
  send('pointerup');
  send('pointerdown', { pointerType: 'touch', clientX: 300 });
  send('pointermove', { pointerType: 'touch', clientX: 100 });
  assert.equal(strip.scrollLeft, 200);
  assert.equal(send('click', { pointerType: 'touch' }).defaultPrevented, false);
});

test('a strip that shows everything has nothing to drag: a shaky press is a click', () => {
  const { strip, send } = setup(400);
  send('pointerdown', { clientX: 300 });
  send('pointermove', { clientX: 280 });
  send('pointerup');
  assert.equal(strip.scrollLeft, 100);
  assert.equal(send('click').defaultPrevented, false);
});
