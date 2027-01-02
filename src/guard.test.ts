import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { guardEnd } from './guard.ts';

test('guardEnd: hammering and a held key never press the end screen, one press of its own does', (ctx) => {
  const g = globalThis as unknown as { document?: EventTarget };
  let now = 0;
  mock.method(performance, 'now', () => now);
  g.document = new EventTarget();
  ctx.after(() => { delete g.document; mock.restoreAll(); });
  const end = Object.assign(new EventTarget(), { isConnected: true });
  const shows = guardEnd(end as unknown as HTMLElement);
  const send = (type: string, repeat = false): void => void g.document!.dispatchEvent(Object.assign(new Event(type), { repeat }));
  const click = (): boolean => { const e = new Event('click', { cancelable: true }); end.dispatchEvent(e); return !e.defaultPrevented; };
  const press = (): boolean => { send('keydown'); now += 60; send('keyup'); return click(); };

  shows();
  for (const t = now + 6000; now < t; now += 250) assert.equal(press(), false, `still hammering at ${now}`);
  for (const t = now + 3000; now < t; now += 30) send('keydown', true); // the key is held
  send('keyup');
  assert.equal(click(), false, 'the key is let go');
  now += 700;
  assert.equal(press(), true, 'a press of its own');
  now += 700;
  assert.equal(click(), true, 'a screen reader clicks without a press');

  shows();
  now += 300;
  assert.equal(press(), false, 'too soon');
});
