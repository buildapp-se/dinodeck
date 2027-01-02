import assert from 'node:assert/strict';
import { test } from 'node:test';
import { attachDrag, keyMove } from './deck.ts';

// Just enough of a browser for the swipe code: an element that takes events, and a window to fly out of.
Object.assign(globalThis, { window: { innerWidth: 390 }, matchMedia: () => ({ matches: false }) });

function setup(part: (name: string) => unknown = () => null) {
  const seen: string[] = [];
  const card = Object.assign(new EventTarget(), {
    style: {} as Record<string, string>,
    dataset: {} as Record<string, string>,
    offsetWidth: 300,
    inert: false,
    classList: { toggle() {} },
    querySelector: part,
    closest: () => null,
    remove() {},
  });
  attachDrag(card as unknown as HTMLElement, { tap: () => seen.push('tap'), swipe: (dir) => seen.push(dir > 0 ? 'save' : 'skip') });
  /** `ms` is the event's own clock: the speed of a flick is counted from it. */
  const send = (type: string, init: Record<string, unknown>, ms = 0): void => {
    const e = new Event(type, { cancelable: true });
    for (const [k, v] of Object.entries({ pointerId: 1, button: 0, clientX: 0, clientY: 0, timeStamp: ms, ...init })) Object.defineProperty(e, k, { value: v });
    card.dispatchEvent(e);
  };
  return { seen, card, send };
}

test('a press that stays put is a tap, a small slow drag is nothing', () => {
  const { seen, card, send } = setup();
  send('pointerdown', { clientX: 100 });
  send('pointermove', { clientX: 104 }, 100);
  send('pointerup', { clientX: 104 }, 120);
  assert.deepEqual(seen, ['tap']);
  send('pointerdown', { clientX: 100 }, 1000);
  send('pointermove', { clientX: 160 }, 1500);
  send('pointerup', { clientX: 160 }, 1510);
  assert.deepEqual(seen, ['tap']);
  assert.equal(card.style.transform, '');
});

test('past 35 % of the card commits, right saves and left skips; a quick flick commits earlier', () => {
  for (const [dx, ms, want] of [[110, 1000, 'save'], [-110, 1000, 'skip'], [100, 1000, ''], [40, 40, 'save'], [-40, 40, 'skip']] as const) {
    const { seen, send } = setup();
    send('pointerdown', { clientX: 200 });
    send('pointermove', { clientX: 200 + dx }, ms);
    send('pointerup', { clientX: 200 + dx }, ms);
    assert.deepEqual(seen, want ? [want] : [], `${dx} px in ${ms} ms`);
  }
});

test('the heart grows while the card is dragged right and the next sign while it is dragged left; a card still to win has no heart', () => {
  const shown = (dx: number, locked = false): number[] => {
    const cue = () => { const p: Record<string, number> = {}; return { p, style: { setProperty: (_: string, v: string) => { p.v = Number(v); } } }; };
    const [save, skip] = [cue(), cue()];
    const { send } = setup((name) => (name === '.cue-skip' ? skip : locked ? null : save));
    send('pointerdown', { clientX: 200 });
    send('pointermove', { clientX: 200 + dx }, 1000);
    return [save.p.v ?? 0, skip.p.v ?? 0].map((n) => Math.round(n * 100) / 100);
  };
  assert.deepEqual([shown(42), shown(105), shown(200), shown(-42), shown(42, true)], [[0.4, 0], [1, 0], [1, 0], [0, 0.4], [0, 0.4]]);
});

test('two fingers nearly still on the card do not throw it away', () => {
  const { seen, send } = setup();
  send('pointerdown', { pointerId: 1, clientX: 80 });
  send('pointerdown', { pointerId: 2, clientX: 320 }, 10);
  send('pointermove', { pointerId: 1, clientX: 82 }, 26);
  send('pointermove', { pointerId: 2, clientX: 322 }, 42);
  send('pointermove', { pointerId: 1, clientX: 83 }, 58);
  send('pointerup', { pointerId: 1, clientX: 83 }, 60);
  assert.deepEqual(seen, []);
  // The palm stays, the finger that came last still swipes.
  send('pointerdown', { pointerId: 1, clientX: 80 }, 1000);
  send('pointerdown', { pointerId: 3, clientX: 200 }, 1010);
  send('pointercancel', { pointerId: 1 }, 1020);
  send('pointermove', { pointerId: 3, clientX: 340 }, 1500);
  send('pointerup', { pointerId: 3, clientX: 340 }, 1510);
  assert.deepEqual(seen, ['save']);
});

test('a key held down is one press, and a right click does nothing', () => {
  const { seen, send } = setup();
  send('keydown', { key: 'Enter', repeat: false });
  send('keydown', { key: 'Enter', repeat: true });
  send('keydown', { key: 'ArrowRight', repeat: true });
  send('pointerdown', { button: 2 });
  send('pointerup', { button: 2 });
  assert.deepEqual(seen, ['tap']);
  send('keydown', { key: 'ArrowRight', repeat: false });
  assert.deepEqual(seen, ['tap'], 'the arrows are answered in one place, main.ts');
});

test('the arrow keys do what the arrows on the screen do', () => {
  assert.deepEqual(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a'].map(keyMove), ['prev', 'next', 'save', null, null]);
});
