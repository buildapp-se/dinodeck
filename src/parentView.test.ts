import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { attachHold } from './parentView.ts';

const g = globalThis as unknown as Record<string, unknown>;

test('the hold is called off when the button loses focus, a full hold still opens', (ctx) => {
  const before = g.window;
  mock.timers.enable({ apis: ['setTimeout'] });
  g.window = { setTimeout };
  ctx.after(() => { g.window = before; mock.timers.reset(); });
  const button = Object.assign(new EventTarget(), { classList: { add() {}, remove() {} } });
  let held = 0;
  attachHold(button as unknown as HTMLElement, () => held++, () => {});
  const enter = (): boolean => button.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Enter', repeat: false }));
  enter();
  button.dispatchEvent(new Event('blur')); // Tab: the keyup now goes to another element
  mock.timers.tick(3000);
  assert.equal(held, 0);
  enter();
  mock.timers.tick(3000);
  assert.equal(held, 1);
});
