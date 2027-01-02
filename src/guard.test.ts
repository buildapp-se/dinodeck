import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { LOCK_MS, both, guardEnd } from './guard.ts';

test('guardEnd: locked for as long however the child taps, and a press from before never chooses', (ctx) => {
  const g = globalThis as unknown as { document?: EventTarget };
  let now = 0;
  mock.method(performance, 'now', () => now);
  mock.timers.enable({ apis: ['setTimeout'] });
  g.document = new EventTarget();
  ctx.after(() => { delete g.document; mock.timers.reset(); mock.restoreAll(); });
  const classes = new Set<string>();
  const end = Object.assign(new EventTarget(), { isConnected: true, classList: { add: (c: string) => classes.add(c), remove: (c: string) => classes.delete(c) } });
  const shows = guardEnd(end as unknown as HTMLElement);
  const send = (type: string, repeat = false): void => void g.document!.dispatchEvent(Object.assign(new Event(type), { repeat }));
  const click = (): boolean => { const e = new Event('click', { cancelable: true }); end.dispatchEvent(e); return !e.defaultPrevented; };

  for (const beat of [350, 500, 900]) for (const first of [10, 200, 340]) {
    shows();
    const shown = now;
    now += first;
    for (;;) {
      const began = now;
      send('pointerdown'); now += 60; send('pointerup');
      const through = click();
      assert.equal(through, began - shown >= LOCK_MS, `every ${beat} ms: pressed ${began - shown} ms after the panel`);
      if (through) break;
      now += beat - 60;
    }
    assert.ok(now - shown < LOCK_MS + beat + 60, `let in at the first tap after the lock, tapping every ${beat} ms`);
  }

  send('keydown');
  shows();
  assert.ok(classes.has('locked'), 'dimmed');
  for (let i = 0; i < 100; i++) { now += 30; send('keydown', true); assert.equal(click(), false, 'the key is held'); }
  mock.timers.tick(LOCK_MS);
  assert.ok(!classes.has('locked'));
  send('keyup');
  assert.equal(click(), false, 'the key is let go');
  now += 1000;
  assert.equal(click(), true, 'a screen reader clicks without a press');
});

test('both: waits for the second of two, and then once', () => {
  let n = 0;
  const one = both(() => { n++; });
  one();
  assert.equal(n, 0);
  one();
  one();
  assert.equal(n, 1);
});
